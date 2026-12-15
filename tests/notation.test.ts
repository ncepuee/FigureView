import { describe, expect, it } from 'vitest';
import { appendSubfigure, captionLimit, editCaption, editGroup, encodeFigure, encodeGroup, followMove, formatOf,
  hasMultipleFiles, parseFigure, parseGroup, referencedFiles, replaceFigure, selectPage, snippet, withinVault } from '../src/notation';

const fence = (data: string) => ['```fig-view', data, '```'].join('\n');
const body = 'file=Figures/A.vsdx|height=250';
const next = parseFigure(body + '|page-index=3|zoom=125');

describe('Grouped figures', () => {
  const a = 'file=图纸/A.vsdx|page=主电路|caption=拓扑';
  const b = 'file=图纸/B.pptx|page-index=2|zoom=150|other=保留|caption=控制器';
  const group = [a, b, 'columns=3', 'group-caption=图 1 控制示意图'].join('\n');
  const extra = parseFigure('file=图纸/C.drawio|caption=连线');
  it('distinguishes multiple files from legacy multiline settings and decodes separate page controls', () => {
    expect(hasMultipleFiles(body + '\npage-index=3\ncaption=测试')).toBe(false);
    expect(parseGroup(body + '\nheight=123')).toBeUndefined();
    expect(hasMultipleFiles(group)).toBe(true);
    expect(parseGroup(group)).toEqual({ figures: [parseFigure(a), parseFigure(b)], columns: 3, caption: '图 1 控制示意图' });
    expect(parseGroup([a, a].join('\n'))).toEqual({ figures: [parseFigure(a), parseFigure(a)], columns: 2, caption: '' });
  });
  it.each([['0', 1], ['-2', 1], ['15', 4], ['oops', 2]])('bounds column input %s', (value, columns) => {
    expect(parseGroup(group.replace('columns=3', 'columns=' + value))?.columns).toBe(columns);
  });
  it('round-trips shared and per-panel captions without generated labels or field injection', () => {
    const spec = { figures: [parseFigure(a), { ...extra, caption: 'A |file=oops.vsdx \\ %7c' }],
      columns: 4, caption: '图 3 |file=unknown.vsdx $1 %25 Δx=90%' };
    const encoded = encodeGroup(spec);
    expect(encoded).not.toContain('(a)');
    expect(parseGroup(encoded)).toEqual(spec);
    expect([...referencedFiles(fence(encoded))]).toEqual(['图纸/A.vsdx', '图纸/C.drawio']);
    expect(followMove(fence(encoded), 'oops.vsdx', 'wrong.pptx')).toBe(fence(encoded));
    expect(followMove(fence(encoded), '图纸', '新图')).toBe(fence(encoded.replaceAll('file=图纸/', 'file=新图/')));
  });
  it('changes one panel only with quoted CRLF, metadata and field spacing intact', () => {
    const source = [a, '  ' + b.replace('caption=', 'CAPTION = '), 'custom=42', 'group-caption=图1'].join('\n');
    const note = 'Head\r\n> ~~~fig-view\r\n> ' + source.replaceAll('\n', '\r\n> ') + '\r\n> ~~~\r\nTail';
    expect(editGroup(note, 1, source, { index: 1, caption: '控制|方案' })).toBe(note.replace('控制器', '控制%7C方案'));
    expect(editGroup(note, 1, source, { index: 0, caption: '' })).toBe(note.replace('|caption=拓扑', ''));
    expect(editGroup(note, 1, source, { caption: '图2' })).toBe(note.replace('图1', '图2'));
    expect(editGroup(note, 1, source, { caption: '' })).toBe(note.replace('> group-caption=图1\r\n', ''));
    const edited = { ...parseFigure(b), magnification: 1, index: 2, caption: undefined };
    expect(editGroup(note, 1, source, { index: 1, view: edited }))
      .toBe(note.replace('page-index=2|zoom=150', 'page-index=3'));
  });
  it('adds missing caption fields, keeping the group caption on its own final line', () => {
    const source = [body, body, 'columns=1'].join('\n');
    expect(editGroup(fence(source), 0, source, { caption: '图 5' })).toBe(fence(source + '\ngroup-caption=图 5'));
    expect(editGroup(fence(source), 0, source, { index: 1, caption: '同源另一页' }))
      .toBe(fence([body, body + '|caption=同源另一页', 'columns=1'].join('\n')));
  });
  it('turns a legacy multi-line figure into a group and promotes its caption', () => {
    const source = [body, 'future=保留', 'caption=额定值 5%25 %7C 主图'].join('\n');
    const note = '> ~~~fig-view\r\n> ' + source.replaceAll('\n', '\r\n> ') + '\r\n> ~~~';
    const edited = appendSubfigure(note, 0, source, extra);
    expect(edited).toBe(['> ~~~fig-view', '> ' + body + '|future=保留', '> ' + encodeFigure(extra),
      '> group-caption=额定值 5%25 %7C 主图', '> ~~~'].join('\r\n'));
    expect(appendSubfigure(fence(group), 0, group, extra)).toBe(fence(group.replace(b, b + '\n' + encodeFigure(extra))));
  });
  it('refuses an ambiguous, stale or out-of-range edit rather than modifying another panel', () => {
    const note = fence(group) + '\n' + fence(group);
    expect(editGroup(note, undefined, group, { caption: 'X' })).toBe(note);
    expect(appendSubfigure(note, undefined, group, extra)).toBe(note);
    expect(editGroup(note, 0, group + 'other', { caption: 'X' })).toBe(note);
    expect(editGroup(note, 0, group, { index: 2, caption: 'X' })).toBe(note);
    expect(editGroup(note, 0, group, { index: -1, view: extra })).toBe(note);
    expect(editGroup(note, 0, group, { index: 1, view: { ...extra, file: '../oops.vsdx' } })).toBe(note);
    expect(editGroup(note, 0, group, { index: 0, caption: 'a\n~~~\ntext' })).toBe(note);
    expect(editGroup(note, 0, group, { caption: '中'.repeat(301) })).toBe(note);
    expect(appendSubfigure(note, 0, group, { ...extra, file: '../bad.pptx' })).toBe(note);
    expect(replaceFigure(note, 0, group, next)).toBe(note);
    expect(editCaption(note, 0, group, 'single')).toBe(note);
  });
  it('enforces 2–26 rows and rejects ambiguous syntax without falling through to an editable single figure', () => {
    const max = Array(26).fill(a).join('\n');
    expect(parseGroup(max)?.figures.length).toBe(26);
    expect(appendSubfigure(fence(max), 0, max, extra)).toBe(fence(max));
    for (const value of [max + '\n' + a, group + '\ncolumns=2', group + '\ngroup-caption=x', a + '|' + b,
      a + '|caption=duplicate\n' + b, a + '\nfile=../b.pptx', a + '\nfile=wrong.exe']) {
      expect(hasMultipleFiles(value)).toBe(true);
      expect(parseGroup(value)).toBeUndefined();
      expect(editGroup(fence(value), 0, value, { caption: 'X' })).toBe(fence(value));
    }
    expect(() => encodeGroup({ figures: [extra], columns: 2, caption: '' })).toThrow();
    expect(() => encodeGroup({ figures: [extra, extra], columns: 2, caption: 'a\nb' })).toThrow();
  });
});

describe('Per-embed captions', () => {
  it('round-trips Chinese notation and literal escapes without injecting extra fields', () => {
    const caption = '图 2  目录\\示意 |file=B.pptx|zoom=900| x=20% %7C %25 %2F %0A';
    const view = { ...next, caption };
    const encoded = encodeFigure(view);
    expect(encoded).toContain('caption=图 2  目录\\示意 %7Cfile=B.pptx%7Czoom=900%7C x=20%25');
    expect(parseFigure(encoded)).toEqual(view);
    expect([...referencedFiles(snippet(view))]).toEqual([next.file]);
    expect(followMove(snippet(view), 'B.pptx', 'C.pptx')).toBe(snippet(view));
    expect(followMove(snippet(view), next.file, 'D.vsdx')).toBe(snippet({ ...view, file: 'D.vsdx' }));
  });
  it('preserves hand-written Chinese, mathematical expressions and unencoded percent signs', () => {
    expect(parseFigure(body + '\ncaption = 幅值 ΔP = 20% $1\\text{MW}').caption).toBe('幅值 ΔP = 20% $1\\text{MW}');
    expect(encodeFigure(parseFigure(body))).not.toContain('caption=');
  });
  it('keeps each occurrence independent even when the file is identical', () => {
    const note = fence(body) + '\n' + fence(body);
    const edited = editCaption(note, 3, body, '第二处');
    expect(edited).toBe(fence(body) + '\n' + fence(body + '|caption=第二处'));
    expect(editCaption(edited, 0, body, '第一处')).toBe(fence(body + '|caption=第一处') + '\n' + fence(body + '|caption=第二处'));
    expect(editCaption(edited, 3, body, 'stale')).toBe(edited);
    expect(editCaption(note, undefined, body, 'ambiguous')).toBe(note);
    expect(editCaption(fence(body), 1, body, 'wrong line')).toBe(fence(body));
  });
  it('changes the value alone in a quoted, multi-line CRLF block with unknown fields', () => {
    const old = '  File = Figures\\A.vsdx|unknown=1  \n  CAPTION =  旧题注  |render=native';
    const front = 'Intro\r\n> > ~~~fig-view\r\n> > ';
    const note = front + old.replace('\n', '\r\n> > ') + '\r\n> > ~~~\r\nEnd';
    expect(editCaption(note, 1, old, '图 3 | 新题注 $& $1')).toBe(note.replace('旧题注', () => '图 3 %7C 新题注 $& $1'));
    expect(editCaption(note, 1, old, '')).toBe(note.replace('CAPTION =  旧题注  |', ''));
  });
  it('inserts after the first nonblank line without normalizing the rest of the block', () => {
    const old = '\n' + body + ' \nzoom=150|future=something\n';
    expect(editCaption(fence(old), undefined, old, '  图 1  ')).toBe(fence(old.replace(body, body + '|caption=图 1')));
    expect(editCaption(fence(old), undefined, old, '  ')).toBe(fence(old));
  });
  it.each(['caption=1|' + body, body + '|caption=1', body + '\ncaption=1', 'caption=1\n' + body])(
    'removes only the requested field from %j', old => {
      expect(editCaption(fence(old), 0, old, '')).toBe(fence(body));
    });
  it('refuses a duplicate caption or a stale source', () => {
    const duplicate = 'caption=1\ncaption=2\n' + body;
    expect(editCaption(fence(duplicate), 0, duplicate, '')).toBe(fence(duplicate));
    expect(editCaption(fence(body + '|zoom=140'), 0, body, 'Figure')).toBe(fence(body + '|zoom=140'));
  });
  it('accepts 300 Unicode code points and prevents multiline captions or new code fences', () => {
    const full = '🔆'.repeat(captionLimit);
    expect(parseFigure(encodeFigure({ ...next, caption: full })).caption).toBe(full);
    for (const caption of [full + 'a', 'a\rfile=x.pptx', 'a\n~~~\ntext', 'a\u2028b', 'a\0b']) {
      expect(editCaption(fence(body), 0, body, caption)).toBe(fence(body));
      expect(() => encodeFigure({ ...next, caption })).toThrow();
    }
  });
});

describe('Figure blocks', () => {
  it('preserves Unicode names, spaces and equals signs', () => {
    const state = parseFigure('file=电路\\A & B=3.VSDX\npage=控制\npage-index=4|offset=-50,42|zoom=150|render=visio');
    expect(formatOf(state.file)).toBe('vsdx');
    expect(state).toMatchObject({ file: '电路/A & B=3.VSDX', mode: 'native', magnification: 1.5, dx: -50 });
    expect(parseFigure(encodeFigure(state))).toEqual(state);
    expect(snippet(state)).toBe(fence(encodeFigure(state)));
  });
  it('selects by name before clamping the numeric position', () => {
    expect(selectPage(['A', 'B'], { ...next, named: 'A' })).toBe(0);
    expect(selectPage(['A', 'B'], { ...next, named: 'X' })).toBe(1);
    expect(selectPage([], next)).toBe(0);
  });
  it('limits wrong or out-of-range inputs', () => {
    expect(parseFigure('height=-4|page-index=NaN|offset=50001,?|zoom=20000|render=test')).toMatchObject({
      height: 150, index: 0, dx: 50000, dy: 0, magnification: 10, mode: 'auto'
    });
    expect(parseFigure('render=builtin')).toHaveProperty('mode', 'builtin');
  });
  it.each(['', '../A.vsdx', 'x\\..\\a.pptx', 'C:\\drive.pptx', '/root.pptx', '\\\\server\\a.pptx',
    'https://example.org/1.drawio', 'b\nx.vsdx', 'a|b.pptx', 'a\0b.vsdx'])('rejects unsafe path %j', file => {
    expect(withinVault(file)).toBe(false);
    expect(() => encodeFigure({ ...next, file })).toThrow();
  });
  it('only accepts supported file extensions', () => {
    expect(formatOf('a.vsdx.lnk')).toBeUndefined();
    expect(() => snippet({ ...next, file: 'a.pptm' })).toThrow();
  });
  it('pins a uniquely located section, preserving surrounding CRLF and quote markers', () => {
    const text = 'Head\r\n> ~~~fig-view\r\n> ' + body + '\r\n> ~~~\r\nTail';
    expect(replaceFigure(text, 1, body + '\n', next)).toBe(text.replace(body, encodeFigure(next)));
    expect(replaceFigure(text, 8, body, next)).toBe(text);
  });
  it('will not overwrite an ambiguous or changed selection', () => {
    const note = fence(body) + '\n' + fence(body);
    expect(replaceFigure(note, undefined, body, next)).toBe(note);
    expect(replaceFigure(note, 3, body + 'x', next)).toBe(note);
    expect(replaceFigure(note, 3, body, next)).toBe(fence(body) + '\n' + snippet(next));
  });
  it('can set the source in an empty block', () => {
    expect(replaceFigure(fence(''), 0, '', next)).toBe(snippet(next));
  });
  it('only updates actual file values and exact path segments', () => {
    const data = ['text ' + body, fence('file=Figures2/A.vsdx'), fence('page=Figures/A.vsdx'),
      '````md', fence(body), '````', fence(' FILE = Figures\\A.vsdx  \nheight=234'), fence(body), '```fig-view\n' + body].join('\n');
    const change = followMove(data, 'Figures', 'A $1 新');
    expect(change.split('A $1 新/A.vsdx')).toHaveLength(3);
    expect(followMove(change, 'A $1 新', 'Figures')).toBe(data.replace('Figures\\A', 'Figures/A'));
    expect(followMove(data, 'Figures', '../new')).toBe(data);
  });
  it('preserves other figures, prose, and spacing on a file rename', () => {
    const before = 'file=A.vsdx\r\n' + fence('zoom=120| file = A.vsdx |height=300') + '\n' + fence('file=A.vsdx.pptx');
    expect(followMove(before, 'A.vsdx', 'B.vsdx')).toBe(before.replace('= A.vsdx ', '= B.vsdx '));
  });
});
