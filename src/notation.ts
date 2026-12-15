export const language = 'fig-view';
export const captionLimit = 300;
export const formats = ['pptx', 'vsdx', 'drawio'] as const;
export type Format = typeof formats[number];
export type Mode = 'auto' | 'builtin' | 'native';
export interface Figure {
  file: string;
  caption?: string;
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

function validCaption(text: string): boolean {
  return typeof text === 'string' && text.length <= 2 * captionLimit &&
    !/[\p{Cc}\u2028\u2029]/u.test(text) && [...text].length <= captionLimit;
}

// Escape only the field separator and the escape marker, keeping ordinary Unicode legible.
function encodeCaption(text: string) {
  if (!validCaption(text)) throw new Error('Invalid caption.');
  return text.trim().replaceAll('%', '%25').replaceAll('|', '%7C');
}

function decodeCaption(value: string) {
  return value.replace(/%7c/gi, '|').replaceAll('%25', '%');
}

export function parseFigure(body: string): Figure {
  const pairs = new Map<string, string>();
  for (const piece of body.split(/[\r\n|]/)) {
    const at = piece.indexOf('=');
    if (at > 0) pairs.set(piece.slice(0, at).trim().toLowerCase(), piece.slice(at + 1).trim());
  }
  const [x, y] = (pairs.get('offset') ?? '').split(',');
  const renderer = pairs.get('render')?.toLowerCase();
  const caption = decodeCaption(pairs.get('caption') ?? '');
  return {
    file: (pairs.get('file') ?? '').replaceAll('\\', '/'),
    ...(caption && validCaption(caption) ? { caption } : {}),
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
  if (view.caption?.trim()) cells.push('caption=' + encodeCaption(view.caption));
  return cells.join('|');
}

export interface FigureGroup {
  figures: Figure[];
  caption: string;
  columns: number;
}

const maxFigures = 26;
const viewFields = ['file', 'page-index', 'page', 'height', 'zoom', 'offset', 'render'];

function fieldKey(field: string) {
  const at = field.indexOf('=');
  return at < 0 ? '' : field.slice(0, at).trim().toLowerCase();
}

function fieldValue(field: string) {
  return field.slice(field.indexOf('=') + 1).trim();
}

export function hasMultipleFiles(body: string): boolean {
  return (body.match(/(?:^|\|)[ \t]*file[ \t]*=/gim)?.length ?? 0) > 1;
}

function validPanel(view: Figure) {
  return withinVault(view.file) && !!formatOf(view.file) && !/[\u2028\u2029]/u.test(view.file) &&
    !/[|\p{Cc}\u2028\u2029]/u.test(view.named) && ['auto', 'builtin', 'native'].includes(view.mode) &&
    validCaption(view.caption ?? '');
}

// A group has one complete figure per line. The two group fields live on their own lines.
function groupLayout(body: string) {
  const figures: Figure[] = [];
  const positions: number[] = [];
  let caption = '', columns = 2, captionAt = -1, columnsAt = -1;
  for (const [i, row] of body.split('\n').entries()) {
    const fields = row.split('|');
    const keys = fields.map(fieldKey);
    if (keys.includes('group-caption')) {
      if (captionAt >= 0 || fields.length !== 1) return;
      caption = decodeCaption(fieldValue(row));
      if (!validCaption(caption)) return;
      captionAt = i;
    } else if (keys.includes('columns')) {
      if (columnsAt >= 0 || fields.length !== 1) return;
      columns = numeric(fieldValue(row), 2, 1, 4);
      columnsAt = i;
    } else if (keys.includes('file')) {
      if (figures.length === maxFigures) return;
      const known = keys.filter(key => key === 'caption' || viewFields.includes(key));
      if (new Set(known).size !== known.length) return;
      const figure = parseFigure(row);
      if (!validPanel(figure)) return;
      const field = fields[keys.indexOf('caption')];
      if (field && !validCaption(decodeCaption(fieldValue(field)))) return;
      figures.push(figure);
      positions.push(i);
    } else if (keys.some(key => key === 'caption' || viewFields.includes(key))) {
      return;
    }
  }
  if (figures.length >= 2) return { group: { figures, caption, columns }, positions, captionAt };
}

export function parseGroup(body: string): FigureGroup | undefined {
  return hasMultipleFiles(body) ? groupLayout(body)?.group : undefined;
}

export function encodeGroup(group: FigureGroup): string {
  if (group.figures.length < 2 || group.figures.length > maxFigures) throw new Error('Invalid figure count.');
  if (!group.figures.every(validPanel)) throw new Error('Invalid subfigure.');
  const rows = group.figures.map(encodeFigure);
  const columns = numeric(String(group.columns), 2, 1, 4);
  if (columns !== 2) rows.push('columns=' + columns);
  if (group.caption) rows.push('group-caption=' + encodeCaption(group.caption));
  return rows.join('\n');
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

function locateFigure(text: string, line: number | undefined, previous: string) {
  const tidy = (value: string) => value.replaceAll('\r', '').trim();
  const matching = regions(text).filter(r => tidy(r.body) === tidy(previous));
  return line === undefined ? (matching.length === 1 ? matching[0] : undefined) : matching.find(r => r.line === line);
}

export function replaceFigure(text: string, line: number | undefined, previous: string, view: Figure): string {
  const chosen = locateFigure(text, line, previous);
  if (!chosen || hasMultipleFiles(chosen.body)) return text;
  const eol = text.slice(0, chosen.first).endsWith('\r\n') ? '\r\n' : '\n';
  return text.slice(0, chosen.first) + chosen.prefix + encodeFigure(view) + eol + text.slice(chosen.last);
}

// Replace only the value of an existing field, retaining unknown settings and spacing.
function setField(body: string, key: string, value?: string) {
  const fields = body.split('|');
  const at = fields.findIndex(field => fieldKey(field) === key);
  if (at < 0) {
    if (value) fields.push(key + '=' + value);
  } else if (value) {
    const field = fields[at]!;
    const start = field.match(/^[^=]*=[ \t]*/)![0];
    fields[at] = start + value + field.slice(start.length).match(/[ \t]*$/)![0];
  } else {
    fields.splice(at, 1);
  }
  return fields.join('|');
}

// Use the matched physical line for its quote markers, indentation and line ending.
function updateRow(text: string, chosen: Region, at: number, value?: string, after: string[] = []): string {
  const rows = text.slice(chosen.first, chosen.last).split('\n');
  const row = rows[at]!;
  const original = chosen.body.split('\n')[at]!.trim();
  const start = row.indexOf(original, row.startsWith(chosen.prefix) ? chosen.prefix.length : 0);
  if (!original || start < 0) return text;
  const lead = row.slice(0, start);
  const ending = row.endsWith('\r') ? '\r' : '';
  const replacement = value === undefined ? row : lead + value + row.slice(start + original.length);
  rows.splice(at, 1, ...(value === '' ? [] : [replacement]), ...after.map(s => lead + s + ending));
  return text.slice(0, chosen.first) + rows.join('\n') + text.slice(chosen.last);
}

export function editCaption(text: string, line: number | undefined, previous: string, caption: string): string {
  const chosen = locateFigure(text, line, previous);
  if (!chosen || hasMultipleFiles(chosen.body) || !validCaption(caption)) return text;
  const rows = chosen.body.split('\n');
  const keys = (row: string) => row.split('|').map(fieldKey);
  if (rows.flatMap(keys).filter(key => key === 'caption').length > 1) return text;
  let at = rows.findIndex(row => keys(row).includes('caption'));
  if (at < 0) at = rows.findIndex(row => row.trim());
  if (at < 0) return text;
  return updateRow(text, chosen, at, setField(rows[at]!.trim(), 'caption', encodeCaption(caption)));
}

type GroupChange = { index: number; view: Figure } | { index: number; caption: string } | { caption: string };

export function editGroup(text: string, line: number | undefined, previous: string, change: GroupChange): string {
  const chosen = locateFigure(text, line, previous);
  if (!chosen) return text;
  const layout = groupLayout(chosen.body);
  if (!layout || ('caption' in change && (!validCaption(change.caption) || 'view' in change))) return text;
  const { group, positions, captionAt } = layout;
  const rows = chosen.body.split('\n');
  if (!('index' in change)) {
    const value = encodeCaption(change.caption);
    if (captionAt < 0) {
      let last = rows.length - 1;
      while (last > 0 && !rows[last]!.trim()) last--;
      return value ? updateRow(text, chosen, last, undefined, ['group-caption=' + value]) : text;
    }
    return updateRow(text, chosen, captionAt, setField(rows[captionAt]!.trim(), 'group-caption', value));
  }
  const at = positions[change.index];
  if (!Number.isInteger(change.index) || at === undefined) return text;
  let row = rows[at]!.trim();
  if ('caption' in change) {
    row = setField(row, 'caption', encodeCaption(change.caption));
  } else {
    if (!validPanel(change.view)) return text;
    const values = (view: Figure) => new Map(encodeFigure({ ...view, caption: undefined }).split('|')
      .map(field => [fieldKey(field), fieldValue(field)]));
    const before = values(group.figures[change.index]!);
    const after = values(change.view);
    for (const key of viewFields) {
      if (before.get(key) !== after.get(key)) row = setField(row, key, after.get(key));
    }
  }
  return updateRow(text, chosen, at, row);
}

export function appendSubfigure(text: string, line: number | undefined, previous: string, newFigure: Figure): string {
  const chosen = locateFigure(text, line, previous);
  if (!chosen || !validPanel(newFigure)) return text;
  const added = encodeFigure(newFigure);
  if (hasMultipleFiles(chosen.body)) {
    const layout = groupLayout(chosen.body);
    if (!layout || layout.positions.length >= maxFigures) return text;
    return updateRow(text, chosen, layout.positions.at(-1)!, undefined, [added]);
  }
  // Legacy single figures can spread settings over several lines. Consolidate them
  // without dropping extensions, and lift the old caption to the whole group.
  const rows = chosen.body.split('\n');
  const first = rows.findIndex(row => row.trim());
  if (first < 0) return text;
  const joined = rows.map(row => row.trim()).filter(Boolean).join('|');
  const old = groupLayout(joined + '\n' + added);
  if (!old) return text;
  const figure = old.group.figures[0]!;
  const parts = [setField(joined, 'caption'), added];
  if (figure.caption) parts.push('group-caption=' + encodeCaption(figure.caption));
  const eol = text.slice(0, chosen.first).endsWith('\r\n') ? '\r\n' : '\n';
  const prefix = chosen.prefix + rows[first]!.match(/^[ \t]*/)![0];
  return text.slice(0, chosen.first) + parts.map(row => prefix + row + eol).join('') + text.slice(chosen.last);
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
