import { inflateRawSync } from 'node:zlib';
import { posix } from 'node:path';
import type { Format } from './notation';

const MiB = 1024 * 1024;
export const fileLimit = 128 * MiB;
const partLimit = 24 * MiB;
const decode = new TextDecoder();

export function xml(text: string): Element {
  if (!text || text.length > partLimit || /<!DOCTYPE|<!ENTITY/i.test(text)) throw new Error('Unsupported XML.');
  const parsed = new DOMParser().parseFromString(text, 'application/xml');
  if (parsed.getElementsByTagNameNS('*', 'parsererror').length) throw new Error('Malformed XML.');
  return parsed.documentElement;
}

export function elements(root: Element | undefined, tag: string): Element[] {
  return root ? Array.from(root.getElementsByTagNameNS('*', tag)) : [];
}

export function child(root: Element | undefined, name: string): Element | undefined {
  return root && Array.from(root.children).find(n => n.localName === name);
}

export function attribute(root: Element | undefined, name: string): string {
  return root?.getAttribute(name) ?? '';
}

export function decimal(root: Element | undefined, key: string, fallback = 0): number {
  const raw = attribute(root, key);
  return raw.trim() && Number.isFinite(Number(raw)) ? Number(raw) : fallback;
}

interface Member { bytes: number; position: number; packed: number; codec: number; }

// Only read requested OPC parts. Nothing from the ZIP is extracted to disk.
export class Parts {
  private index = new Map<string, Member>();
  private allowance = 0;
  constructor(private readonly source: Buffer) {
    if (source.length > fileLimit) throw new Error('File too large.');
    let at = source.length - 22;
    const end = Math.max(0, at - 65535);
    while (at >= end && (source.readUInt32LE(at) !== 0x06054b50 ||
      at + 22 + source.readUInt16LE(at + 20) !== source.length)) at--;
    if (at < end || source.readUInt32LE(at + 4)) throw new Error('Invalid ZIP.');
    const entries = source.readUInt16LE(at + 10);
    let offset = source.readUInt32LE(at + 16);
    if (entries > 30000 || offset + source.readUInt32LE(at + 12) > at) throw new Error('Unsupported archive.');
    for (let i = 0; i < entries; i++) {
      if (offset + 46 > at || source.readUInt32LE(offset) !== 0x02014b50) throw new Error('Broken directory.');
      const nameLen = source.readUInt16LE(offset + 28);
      const flags = source.readUInt16LE(offset + 8);
      const next = offset + 46 + nameLen + source.readUInt16LE(offset + 30) + source.readUInt16LE(offset + 32);
      if (flags & 1 || next > at || nameLen > 2048) throw new Error('Unsupported entry.');
      const name = source.toString('utf8', offset + 46, offset + 46 + nameLen);
      if (this.index.has(name)) throw new Error('Duplicate part.');
      this.index.set(name, { position: source.readUInt32LE(offset + 42),
        packed: source.readUInt32LE(offset + 20), bytes: source.readUInt32LE(offset + 24),
        codec: source.readUInt16LE(offset + 10) });
      offset = next;
    }
  }

  has(path: string) { return this.index.has(path); }
  beginPage() { this.allowance = 64 * MiB; }

  read(name: string): Buffer {
    const item = this.index.get(name);
    if (!item || item.bytes > partLimit || item.bytes > this.allowance) throw new Error('Missing or oversized part.');
    const { position, codec, packed, bytes } = item;
    const data = this.source;
    if (position + 30 > data.length || data.readUInt32LE(position) !== 0x04034b50 ||
      data.readUInt16LE(position + 8) !== codec || ![0, 8].includes(codec)) throw new Error('Invalid ZIP member.');
    const start = position + 30 + data.readUInt16LE(position + 26) + data.readUInt16LE(position + 28);
    if (start + packed > data.length) throw new Error('Truncated ZIP.');
    this.allowance -= bytes;
    const compressed = data.subarray(start, start + packed);
    const clear = codec === 8 ? inflateRawSync(compressed, { maxOutputLength: Math.max(1, bytes) }) : compressed;
    if (clear.length !== bytes) throw new Error('Part size mismatch.');
    return clear;
  }

  root(path: string): Element { return xml(decode.decode(this.read(path))); }

  related(path: string): Map<string, string> {
    const folder = posix.dirname(path);
    const name = posix.join(folder, '_rels', posix.basename(path) + '.rels');
    const links = new Map<string, string>();
    if (!this.has(name)) return links;
    for (const link of elements(this.root(name), 'Relationship')) {
      const dest = attribute(link, 'Target');
      if (attribute(link, 'TargetMode') === 'External' || !dest || /[:\\\\]/.test(dest)) continue;
      const key = posix.normalize(dest.startsWith('/') ? dest.slice(1) : posix.join(folder, dest));
      if (!key.startsWith('../') && this.has(key)) links.set(attribute(link, 'Id'), key);
    }
    return links;
  }
}

export interface Page {
  label: string;
  part: string;
  officeId?: string;
  inline?: Element;
  ordinal: number;
}
export interface OpenFigure {
  format: Format;
  data: Buffer;
  pages: Page[];
  archive?: Parts;
  dimensions?: [number, number];
}

export function inspectFile(format: Format, data: Buffer): OpenFigure {
  if (!data.length || data.length > fileLimit) throw new Error('File size exceeds limits.');
  const meta: OpenFigure = { format, data, pages: [] };
  if (format === 'drawio') {
    const drawing = xml(decode.decode(data));
    if (!['mxGraphModel', 'mxfile'].includes(drawing.localName)) throw new Error('Unknown drawing.');
    const tabs = drawing.localName === 'mxGraphModel' ? [drawing] : elements(drawing, 'diagram');
    if (tabs.length > 5000) throw new Error('Unsupported page count.');
    meta.pages = tabs.map((inline, ordinal) => ({ inline, ordinal, label: attribute(inline, 'name') || String(ordinal + 1), part: '' }));
  } else {
    const book = meta.archive = new Parts(data);
    book.beginPage();
    const slides = format === 'pptx';
    const folder = slides ? 'ppt/presentation.xml' : 'visio/pages/pages.xml';
    const catalog = book.root(folder);
    const parts = book.related(folder);
    if (slides) {
      const dimensions = child(catalog, 'sldSz');
      meta.dimensions = [decimal(dimensions, 'cx', 12192000), decimal(dimensions, 'cy', 6858000)];
    }
    const list = slides ? elements(child(catalog, 'sldIdLst'), 'sldId') : elements(catalog, 'Page');
    if (list.length > 5000) throw new Error('Unsupported page count.');
    const hasForeground = !slides && list.some(p => attribute(p, 'Background') !== '1');
    list.forEach((entry, ordinal) => {
      const id = attribute(slides ? entry : child(entry, 'Rel'), 'r:id');
      const part = parts.get(id);
      if (!part) throw new Error('Page reference is missing.');
      if (hasForeground && attribute(entry, 'Background') === '1') return;
      const label = slides ? String(ordinal + 1) : attribute(entry, 'Name') || attribute(entry, 'NameU') || String(ordinal + 1);
      meta.pages.push({ label, part, ordinal, officeId: attribute(entry, slides ? 'id' : 'ID') || undefined });
    });
  }
  if (meta.pages.length < 1 || meta.pages.length > 5000) throw new Error('Unsupported page count.');
  return meta;
}

export function diagramXml(page: Page): Element {
  const node = page.inline;
  if (!node) throw new Error('No drawing data.');
  if (node.localName === 'mxGraphModel') return node;
  const raw = child(node, 'mxGraphModel');
  if (raw) return raw;
  const source = node.textContent?.trim() ?? '';
  if (source.startsWith('<')) return xml(source);
  const packed = Buffer.from(source, 'base64');
  const payload = inflateRawSync(packed, { maxOutputLength: partLimit });
  return xml(decodeURIComponent(decode.decode(payload)));
}
