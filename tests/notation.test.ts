import { describe, expect, it } from 'vitest';
import { encodeFigure, followMove, formatOf, parseFigure, replaceFigure, selectPage, snippet, withinVault } from '../src/notation';

const fence = (data: string) => ['```fig-view', data, '```'].join('\n');
const body = 'file=Figures/A.vsdx|height=250';
const next = parseFigure(body + '|page-index=3|zoom=125');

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
