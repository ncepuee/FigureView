export const language = 'fig-view';
export const formats = ['pptx', 'vsdx', 'drawio'] as const;
export type Format = typeof formats[number];
export type Mode = 'auto' | 'builtin' | 'native';
export interface Figure {
  file: string;
  index: number;
  named: string;
  height: number;
  magnification: number;
  dx: number;
  dy: number;
  mode: Mode;
}

export function formatOf(path: string): Format | undefined {
  const lower = path.toLowerCase();
  return formats.find(f => lower.endsWith('.' + f));
}

export function withinVault(value: string): boolean {
  return Boolean(value && !/^[\\/]|\||[:\p{Cc}]|(?:^|[\\/])\.\.(?:[\\/]|$)/u.test(value));
}

export function limit(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

function numeric(text: string | undefined, fallback: number, lo: number, hi: number): number {
  return text?.trim() && Number.isFinite(Number(text)) ? limit(Math.round(Number(text)), lo, hi) : fallback;
}

export function parseFigure(body: string): Figure {
  const pairs = new Map<string, string>();
  for (const piece of body.split(/[\r\n|]/)) {
    const at = piece.indexOf('=');
    if (at > 0) pairs.set(piece.slice(0, at).trim().toLowerCase(), piece.slice(at + 1).trim());
  }
  const [x, y] = (pairs.get('offset') ?? '').split(',');
  const renderer = pairs.get('render')?.toLowerCase();
  return {
    file: (pairs.get('file') ?? '').replaceAll('\\', '/'),
    index: numeric(pairs.get('page-index'), 1, 1, 100000) - 1,
    named: pairs.get('page') ?? '',
    height: numeric(pairs.get('height'), 400, 150, 1800),
    magnification: numeric(pairs.get('zoom'), 100, 10, 1000) / 100,
    dx: numeric(x, 0, -50000, 50000),
    dy: numeric(y, 0, -50000, 50000),
    mode: renderer === 'builtin' ? 'builtin' :
      ['native', 'visio', 'powerpoint'].includes(renderer ?? '') ? 'native' : 'auto',
  };
}

export function encodeFigure(view: Figure): string {
  if (!withinVault(view.file) || !formatOf(view.file)) throw new Error('Invalid figure path');
  const cells = ['file=' + view.file, 'page-index=' + (view.index + 1)];
  if (view.named && !/[|\r\n]/.test(view.named)) cells.push('page=' + view.named);
  cells.push('height=' + Math.round(view.height));
  if (view.magnification !== 1) cells.push('zoom=' + Math.round(100 * view.magnification));
  if (view.dx || view.dy) cells.push('offset=' + Math.round(view.dx) + ',' + Math.round(view.dy));
  if (view.mode !== 'auto') cells.push('render=' + view.mode);
  return cells.join('|');
}

export function snippet(view: Figure): string {
  return '```' + language + '\n' + encodeFigure(view) + '\n```';
}

export function selectPage(labels: string[], view: Figure): number {
  const hit = view.named ? labels.indexOf(view.named) : -1;
  return hit >= 0 ? hit : limit(view.index, 0, Math.max(0, labels.length - 1));
}

interface Region { line: number; first: number; last: number; prefix: string; body: string }

// Keep string offsets so an edit only replaces the contents of a matched fence.
function regions(text: string): Region[] {
  const matches: Region[] = [];
  let open: { char: string; length: number; line: number; start: number; prefix: string; ours: boolean } | undefined;
  let offset = 0;
  const lines = text.split('\n');
  for (const [number, raw] of lines.entries()) {
    const line = raw.replace(/\r$/, '');
    const start = offset;
    offset += raw.length + 1;
    if (!open) {
      const head = /^((?:[ \t]*>[ \t]?)*[ \t]*)(`{3,}|~{3,})[ \t]*(.*?)\s*$/.exec(line);
      if (head) {
        const fence = head[2]!;
        open = { char: fence.charAt(0), length: fence.length, line: number, start: offset,
          prefix: head[1]!, ours: head[3] === language };
      }
      continue;
    }
    const marker = line.replace(/^[ \t>]+/, '').trimEnd();
    if (marker.length < open.length || marker !== open.char.repeat(marker.length)) continue;
    if (open.ours) {
      const prefix = open.prefix;
      const body = lines.slice(open.line + 1, number).map(s => s.startsWith(prefix) ? s.slice(prefix.length) : s).join('\n');
      matches.push({ line: open.line, first: open.start, last: start, prefix, body });
    }
    open = undefined;
  }
  return matches;
}

export function replaceFigure(text: string, line: number | undefined, previous: string, view: Figure): string {
  const tidy = (value: string) => value.replaceAll('\r', '').trim();
  const matching = regions(text).filter(r => tidy(r.body) === tidy(previous));
  const chosen = line === undefined ? (matching.length === 1 ? matching[0] : undefined) : matching.find(r => r.line === line);
  if (!chosen) return text;
  const eol = text.slice(0, chosen.first).endsWith('\r\n') ? '\r\n' : '\n';
  return text.slice(0, chosen.first) + chosen.prefix + encodeFigure(view) + eol + text.slice(chosen.last);
}

const fileField = /(^[ \t>]*|\|[ \t]*)(file[ \t]*=[ \t]*)([^|\r\n]*?)(?=[ \t]*(?:\||\r?$))/gim;

export function referencedFiles(text: string): Set<string> {
  const files = new Set<string>();
  if (text.includes(language)) {
    for (const block of regions(text)) {
      for (const match of block.body.matchAll(fileField)) {
        const path = match[3]!.replaceAll('\\', '/');
        if (withinVault(path) && formatOf(path)) files.add(path);
      }
    }
  }
  return files;
}

export function followMove(text: string, before: string, after: string): string {
  if (!withinVault(after) || !text.includes(language)) return text;
  let output = text;
  for (const region of regions(text).reverse()) {
    const old = text.slice(region.first, region.last);
    const changed = old.replace(fileField,
      (whole: string, lead: string, key: string, value: string) => {
        const path = value.replaceAll('\\', '/');
        if (!withinVault(path) || !formatOf(path) || (path !== before && !path.startsWith(before + '/'))) return whole;
        return lead + key + after + path.slice(before.length);
      });
    output = output.slice(0, region.first) + changed + output.slice(region.last);
  }
  return output;
}
