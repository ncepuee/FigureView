import { createHash } from 'node:crypto';
import type { OpenFigure } from './container';
import { localPreview } from './vector';

type Render = (file: OpenFigure, index: number) => Promise<Buffer>;
interface Result { image: Buffer; kind: 'native' | 'local' | 'fallback' }
type Needed = () => boolean;
interface Job { result: Promise<Buffer>; viewers: Map<Needed, OpenFigure> }
class StaleRequest extends Error {}
const digests = new WeakMap<OpenFigure, string>();
export const previewRoot = 'FigureView Previews/';
export const maxImage = 48 * 1024 * 1024;

export function sourceDigest(file: OpenFigure): string {
  let hash = digests.get(file);
  if (!hash) {
    hash = createHash('sha256').update(file.data).digest('hex');
    digests.set(file, hash);
  }
  return hash;
}

// Legacy page images use the slide position. The memory helper uses Office IDs.
export function previewPath(file: OpenFigure, index: number): string {
  const page = file.pages[index];
  if (!page || file.format === 'drawio') throw new Error('Unknown page.');
  const hash = sourceDigest(file);
  const id = file.format === 'pptx' ? 'p-' + (page.ordinal + 1) :
    page.officeId && /^\d{1,10}$/.test(page.officeId) ? 'v-' + Number(page.officeId) : 'page-' + (page.ordinal + 1);
  return previewRoot + hash + '/' + id + '.png';
}

export function checkImage(data: Buffer): void {
  if (data.length > maxImage || data.length < 33 || data.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
    data.toString('ascii', 12, 16) !== 'IHDR') throw new Error('Invalid PNG.');
  const w = data.readUInt32BE(16), h = data.readUInt32BE(20);
  if (!w || !h || w > 16384 || h > 16384 || w * h > 48000000) throw new Error('Image exceeds display limits.');
}

// Multiple panes share the same vault read. Discard outdated results on a file event.
export class RenderSession {
  private chain = Promise.resolve();
  private jobs = new Map<string, Job>();
  private snapshots = new Map<string, Buffer>();
  private usage = 0;
  private closed = false;

  constructor(private readonly readImage: Render, private readonly capacity = 64 * 1024 * 1024) {}

  private cached(file: OpenFigure, index: number, needed: Needed): Promise<Buffer> {
    const key = previewPath(file, index);
    const image = this.snapshots.get(key);
    if (image) {
      this.snapshots.delete(key);
      this.snapshots.set(key, image);
      return Promise.resolve(image);
    }
    const current = this.jobs.get(key);
    if (current) {
      current.viewers.set(needed, file);
      return current.result;
    }
    const viewers = new Map([[needed, file]]);
    const request: Promise<Buffer> = this.chain.then(async () => {
      const valid = () => !this.closed && this.jobs.get(key)?.result === request;
      // Another pane may still need the same page after the first pane closed.
      const active = [...viewers].find(([visible]) => visible());
      if (!valid() || !active) throw new StaleRequest('Preview no longer needed.');
      const bytes = await this.readImage(active[1], index);
      if (!valid()) throw new StaleRequest('Preview invalidated.');
      if (bytes.length <= this.capacity) {
        this.snapshots.set(key, bytes);
        this.usage += bytes.length;
        for (const [old, data] of this.snapshots) {
          if (this.usage <= this.capacity) break;
          this.usage -= data.length;
          this.snapshots.delete(old);
        }
      }
      return bytes;
    }).finally(() => {
      viewers.clear();
      if (this.jobs.get(key)?.result === request) this.jobs.delete(key);
    });
    this.jobs.set(key, { result: request, viewers });
    this.chain = request.then(() => undefined, () => undefined);
    return request;
  }

  invalidate(path: string) {
    const previous = this.snapshots.get(path);
    if (previous) this.usage -= previous.length;
    this.snapshots.delete(path);
    this.jobs.delete(path);
  }

  async draw(file: OpenFigure, index: number, useOffice: boolean, requested = true, needed: Needed = () => true): Promise<Result> {
    if (this.closed) throw new Error('Session ended.');
    const attempt = useOffice && file.format !== 'drawio';
    if (attempt) {
      try {
        return { image: await this.cached(file, index, needed), kind: 'native' };
      } catch (error) {
        if (this.closed) throw new Error('Session ended.');
        if (error instanceof StaleRequest || !needed()) throw new StaleRequest('Preview cancelled.');
      }
    }
    return { image: localPreview(file, index), kind: attempt && requested ? 'fallback' : 'local' };
  }

  clearSnapshots() {
    const count = this.snapshots.size;
    const bytes = this.usage;
    this.snapshots.clear();
    this.usage = 0;
    return { count, bytes };
  }

  clear() {
    this.jobs.clear();
    this.clearSnapshots();
  }

  dispose() {
    this.closed = true;
    this.clear();
  }
}
