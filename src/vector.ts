import { attribute as get, decimal as num, elements, child, diagramXml, type OpenFigure, type Page } from './container';
import { limit } from './notation';

type Box = { x: number; y: number; w: number; h: number };
type Point = [number, number];
type Glyph = Box & {
  kind?: string; fill?: string; stroke?: string; weight?: number; label?: string; ink?: string;
  size?: number; angle?: number; path?: Point[]; image?: string; arrow?: boolean;
};

const escapeText = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const color = (value: string | undefined, fallback: string) =>
  value && /^(?:none|#[\da-f]{3}(?:[\da-f]{3})?)$/i.test(value) ? value : fallback;

function label(g: Glyph) {
  const font = limit(g.size || 14, 5, 144);
  const words = (g.label ?? '').trim().slice(0, 5000);
  if (!words) return '';
  const lines = words.split(/\r?\n/).slice(0, 50);
  const linesSvg = lines.map((s, i) => {
    const y = g.y + g.h / 2 + (i - (lines.length - 1) / 2) * 1.18 * font;
    return `<text x="${g.x + g.w / 2}" y="${y}" dominant-baseline="central">${escapeText(s)}</text>`;
  });
  return `<g text-anchor="middle" fill="${color(g.ink, '#202632')}" font-family="Arial,sans-serif" font-size="${font}">${linesSvg.join('')}</g>`;
}

function symbol(g: Glyph): string {
  const { x, y, w, h } = g;
  const cx = x + w / 2, cy = y + h / 2;
  const line = color(g.stroke, '#596578');
  const paint = `stroke="${line}" stroke-width="${limit(g.weight ?? 1.3, 0, 64)}" fill="${color(g.fill, '#f6f8fb')}"`;
  const rect = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  let part: string;
  if (g.path) {
    const end = g.arrow ? ' marker-end="url(#arrow)"' : '';
    part = `<polyline ${paint} points="${g.path.map(pair => pair.join(',')).join(' ')}"${end}/>`;
  } else if (g.image) {
    part = `<image ${rect} href="${g.image}" preserveAspectRatio="xMidYMid meet"/>`;
  } else if (g.kind === 'ellipse') {
    part = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" ${paint}/>`;
  } else if (g.kind === 'diamond') {
    part = `<polygon points="${cx},${y} ${x+w},${cy} ${cx},${y+h} ${x},${cy}" ${paint}/>`;
  } else {
    const radius = g.kind === 'round' ? Math.min(w,h) * 0.12 : 0;
    part = `<rect ${rect} rx="${radius}" ${paint}/>`;
  }
  return `<g transform="rotate(${g.angle ?? 0} ${cx} ${cy})">${part}${label(g)}</g>`;
}

function center(box: Box): Point { return [box.x + box.w / 2, box.y + box.h / 2]; }

function intersect(b: Box, p: Point): Point {
  const [x, y] = center(b);
  const u = p[0] - x, v = p[1] - y;
  const ratio = 0.5 / Math.max(Math.abs(u) / (b.w || 1), Math.abs(v) / (b.h || 1), 0.5);
  return [x + u * ratio, y + v * ratio];
}

function plain(text: string) {
  return text.replace(/<br\s*\/?>|<\/div>/gi, '\n').replace(/<[^>]{0,4096}>/g, '')
    .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').replaceAll('&nbsp;', ' ').trim();
}

function drawio(page: Page): Glyph[] {
  const cells = elements(diagramXml(page), 'mxCell');
  if (cells.length > 15000) throw new Error('Large drawing.');
  const blocks = new Map<string, Glyph>();
  const wires: Glyph[] = [];
  for (const cell of cells) {
    if (get(cell, 'vertex') !== '1') continue;
    const geo = child(cell, 'mxGeometry');
    const style = get(cell, 'style').split(';');
    const value = (key: string) => style.find(item => item.startsWith(key + '='))?.slice(key.length + 1);
    const parent = blocks.get(get(cell, 'parent'));
    const loose = style.includes('text') || style.includes('group');
    const kind = style.includes('ellipse') ? 'ellipse' : style.includes('rhombus') ? 'diamond' :
      value('rounded') === '1' ? 'round' : 'box';
    const id = get(cell, 'id') || cell.parentElement?.getAttribute('id') || String(blocks.size);
    const title = get(cell, 'value') || cell.parentElement?.getAttribute('label') || '';
    blocks.set(id, {
      x: num(geo, 'x') + (parent?.x ?? 0), y: num(geo, 'y') + (parent?.y ?? 0),
      w: Math.max(0, num(geo, 'width')), h: Math.max(0, num(geo, 'height')), kind,
      fill: value('fillColor') || (loose ? 'none' : '#ffffff'),
      stroke: value('strokeColor') || (loose ? 'none' : '#313845'),
      size: Number(value('fontSize')) || 12, ink: value('fontColor'), label: plain(title),
      angle: Number(value('rotation')) || 0, weight: Number(value('strokeWidth')) || 1
    });
  }
  for (const cell of cells) {
    if (get(cell, 'edge') !== '1') continue;
    const a = blocks.get(get(cell, 'source')), b = blocks.get(get(cell, 'target'));
    const points = elements(cell, 'mxPoint');
    const endpoint = (key: string): Point | undefined => {
      const pt = points.find(p => get(p, 'as') === key);
      return pt ? [num(pt, 'x'), num(pt, 'y')] : undefined;
    };
    const start = a ? center(a) : endpoint('sourcePoint'), end = b ? center(b) : endpoint('targetPoint');
    if (!start || !end) continue;
    const turns = points.filter(p => !get(p, 'as')).map((p): Point => [num(p, 'x'), num(p, 'y')]);
    const path = [a ? intersect(a, turns[0] ?? end) : start, ...turns, b ? intersect(b, turns.at(-1) ?? start) : end];
    wires.push({ x: (start[0]+end[0])/2, y: (start[1]+end[1])/2, w: 0, h: 0,
      label: plain(get(cell, 'value')), path, fill: 'none', arrow: !get(cell, 'style').includes('endArrow=none') });
  }
  return [...wires, ...blocks.values()];
}

function visio(root: Element): Glyph[] {
  const output: Glyph[] = [];
  const objects = elements(root, 'Shape');
  if (objects.length > 12000) throw new Error('Large drawing.');
  for (const shape of objects) {
    const cells = new Map(Array.from(shape.children).filter(c => c.localName === 'Cell')
      .map(c => [get(c, 'N'), c]));
    const units = (key: string, fallback = 0) => num(cells.get(key), 'V', fallback / 96) * 96;
    const value = (key: string) => get(cells.get(key), 'V');
    const w = Math.abs(units('Width')), h = Math.abs(units('Height'));
    const x = units('PinX') - units('LocPinX', w / 2), y = -units('PinY') + units('LocPinY',h / 2) - h;
    const label = child(shape, 'Text')?.textContent ?? '';
    if (cells.has('BeginX')) {
      output.push({ x, y, w, h, path: [[units('BeginX'), -units('BeginY')], [units('EndX'), -units('EndY')]],
        stroke: value('LineColor'), arrow: Number(value('EndArrow')) > 0, fill: 'none', label });
      continue;
    }
    if (!w && !h) continue;
    const box: Glyph = { x, y, w, h, label, size: 13,
      fill: value('FillPattern') === '0' ? 'none' : value('FillForegnd'),
      stroke: value('LinePattern') === '0' ? 'none' : value('LineColor'),
      weight: units('LineWeight', 1.2), angle: -num(cells.get('Angle'), 'V') * 180 / Math.PI };
    const geometry = Array.from(shape.children).find(n => n.localName === 'Section' && get(n,'N') === 'Geometry');
    if (geometry) {
      const rows = elements(geometry, 'Row');
      if (rows.some(r => get(r, 'T') === 'Ellipse')) box.kind = 'ellipse';
      else if (rows.length > 1 && rows.every(r => /^(?:MoveTo|LineTo|RelMoveTo|RelLineTo)$/.test(get(r, 'T')))) {
        box.path = rows.map(row => {
          const relative = get(row, 'T').startsWith('Rel');
          const coord = (key: string) => num(Array.from(row.children).find(c => get(c, 'N') === key), 'V');
          return [x + coord('X') * (relative ? w : 96), y + h - coord('Y') * (relative ? h : 96)];
        });
      }
    }
    output.push(box);
  }
  return output;
}

function slides(source: OpenFigure, page: Page, root: Element): Glyph[] {
  const archive = source.archive!;
  const references = archive.related(page.part);
  const glyphs: Glyph[] = [];
  const objects = Array.from(root.getElementsByTagName('*')).filter(n => ['sp', 'pic', 'cxnSp', 'graphicFrame'].includes(n.localName));
  if (objects.length > 6000) throw new Error('Large slide.');
  let imageBytes = 0;
  for (const shape of objects) {
    const props = child(shape, 'spPr');
    const transform = child(props, 'xfrm') ?? child(shape, 'xfrm');
    const org = child(transform, 'off'), extent = child(transform, 'ext');
    const text = elements(shape,'p').map(p => elements(p, 't').map(t => t.textContent).join('')).join('\n');
    const type = get(child(props,'prstGeom'), 'prst');
    const tone = (p: Element | undefined, fallback: string) => {
      const rgb = get(child(child(p, 'solidFill'),'srgbClr'), 'val');
      return child(p, 'noFill') ? 'none' : rgb ? '#' + rgb : fallback;
    };
    const mixed = type && !['rect', 'line'].includes(type);
    const g: Glyph = {
      x: num(org, 'x') / 9525, y: org ? num(org, 'y') / 9525 : 30 + 55 * glyphs.length,
      w: num(extent, 'cx', source.dimensions![0]) / 9525, h: num(extent, 'cy', 457200) / 9525,
      angle: num(transform, 'rot') / 60000, label: text, kind: type === 'roundRect' ? 'round' : type,
      size: num(elements(shape,'rPr')[0], 'sz', 1800) / 75,
      ink: tone(elements(shape,'rPr')[0], '#1b2541'),
      fill: tone(props, mixed ? '#e2ebff' : 'none'), stroke: tone(child(props,'ln'), mixed ? '#6b86bc' : 'none')
    };
    if (shape.localName === 'cxnSp' || type === 'line') {
      g.path = [[g.x,g.y],[g.x+g.w,g.y+g.h]];
      g.stroke = tone(child(props, 'ln'), '#4c607d');
    }
    const target = references.get(get(elements(shape,'blip')[0], 'r:embed'));
    if (target && /^ppt\/media\/[^/]+\.(?:png|jpg|jpeg)$/i.test(target)) {
      const data = archive.read(target);
      imageBytes += data.length;
      if (imageBytes < 16 * 1024 * 1024) g.image = 'data:image/' +
        (target.toLowerCase().endsWith('png') ? 'png' : 'jpeg') + ';base64,' + data.toString('base64');
    }
    glyphs.push(g);
  }
  return glyphs;
}

export function localPreview(source: OpenFigure, index: number): Buffer {
  const page = source.pages[index]!;
  source.archive?.beginPage();
  const items = source.format === 'drawio' ? drawio(page) : source.format === 'pptx'
    ? slides(source, page, source.archive!.root(page.part)) : visio(source.archive!.root(page.part));
  if (!items.length) throw new Error('No supported shapes.');
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  const extend = (x: number, y: number) => {
    left = Math.min(x, left); right = Math.max(x, right);
    top = Math.min(y, top); bottom = Math.max(y, bottom);
  };
  for (const item of items) {
    extend(item.x, item.y); extend(item.x + item.w, item.y + item.h);
    for (const [x,y] of item.path ?? []) extend(x,y);
  }
  const pad = 18;
  const bounds = source.dimensions ? [0, 0, source.dimensions[0]/9525, source.dimensions[1]/9525] :
    [left-pad, top-pad, right-left+2*pad, bottom-top+2*pad];
  if (bounds.some(n => !Number.isFinite(n) || Math.abs(n) > 1e8)) throw new Error('Invalid bounds.');
  const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="${limit(1800*bounds[3]!/Math.max(1,bounds[2]!), 40, 7200)}" viewBox="${bounds.join(' ')}"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#596578"/></marker></defs>${items.map(symbol).join('')}</svg>`;
  return Buffer.from(frame);
}
