import { createHash } from 'node:crypto';
import type { OpenFigure } from './container';
import { exportPage } from './windows';
import { localPreview } from './vector';

type Render = (file: OpenFigure, index: number) => Promise<Buffer>;
interface Result { image: Buffer; kind: 'native' | 'local' | 'fallback' }
const native: Render = (file, index) => {
  if (file.format === 'drawio') throw new Error('No Office renderer.');
  const page = file.pages[index]!;
  return exportPage(file.data, file.format, page.ordinal, page.officeId);
};

/** COM export jobs are serialized. Multiple panes awaiting one snapshot share a single job. */
export class RenderSession {
  private chain = Promise.resolve();
  private jobs = new Map<string, Promise<Buffer>>();
  private snapshots = new Map<string, Buffer>();
  private names = new WeakMap<OpenFigure, string>();
  private usage = 0;
  private closed = false;

  constructor(private readonly office: Render = native, private readonly capacity = 64 * 1024 * 1024) {}

  private cached(file: OpenFigure, index: number): Promise<Buffer> {
    let id = this.names.get(file);
    if (!id) {
      id = createHash('sha256').update(file.data).digest('hex');
      this.names.set(file, id);
    }
    const key = [file.format, id, index].join('/');
    const image = this.snapshots.get(key);
    if (image) {
      this.snapshots.delete(key);
      this.snapshots.set(key, image);
      return Promise.resolve(image);
    }
    const current = this.jobs.get(key);
    if (current) return current;
    const request = this.chain.then(async () => {
      if (this.closed) throw new Error('Session ended.');
      const bytes = await this.office(file, index);
      if (!this.closed && bytes.length <= this.capacity) {
        this.snapshots.set(key, bytes);
        this.usage += bytes.length;
        for (const [old, data] of this.snapshots) {
          if (this.usage <= this.capacity) break;
          this.usage -= data.length;
          this.snapshots.delete(old);
        }
      }
      return bytes;
    }).finally(() => this.jobs.delete(key));
    this.jobs.set(key, request);
    this.chain = request.then(() => undefined, () => undefined);
    return request;
  }

  async draw(file: OpenFigure, index: number, useOffice: boolean): Promise<Result> {
    if (this.closed) throw new Error('Session ended.');
    const attempt = useOffice && file.format !== 'drawio';
    if (attempt) {
      try {
        return { image: await this.cached(file, index), kind: 'native' };
      } catch {
        if (this.closed) throw new Error('Session ended.');
      }
    }
    return { image: localPreview(file, index), kind: attempt ? 'fallback' : 'local' };
  }

  dispose() {
    this.closed = true;
    this.snapshots.clear();
    this.usage = 0;
  }
}
