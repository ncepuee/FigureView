import { describe, it, expect, vi } from 'vitest';
import { ReferenceIndex } from '../src/references';
import { followMove, referencedFiles } from '../src/notation';

const block = (file: string) => '```fig-view\nfile=' + file + '|page-index=2\n```';

describe('Incremental reference tracking', () => {
  it('only indexes file fields that a rename can update', () => {
    const data = ['file=Other.vsdx', block('图/内\\A.pptx'), block('图/内/A.pptx'), block('../unsafe.pptx'),
      block('readme.md'), block('Book.vsdx'), '````md', block('example.drawio'), '````',
      '> ~~~fig-view', '> Zoom=150 | File = Flow.drawio ', '> ~~~'].join('\r\n');
    expect([...referencedFiles(data)]).toEqual(['图/内/A.pptx','Book.vsdx','Flow.drawio']);
    expect(followMove(data, '图', 'New')).toContain('file=New/内/A.pptx');
  });
  it('queries the first batch only once and refreshes only changed notes', () => {
    const idx = new ReferenceIndex<number>();
    const load = vi.fn(() => Array.from({length: 1000}, (_,i) => i));
    idx.start(load);
    for (const note of idx.pending()) idx.update(note, block('F/' + note + '.vsdx'));
    expect(idx.targets('F/51.vsdx')).toEqual([51]);
    idx.invalidate(5);
    idx.invalidate(5);
    idx.start(load);
    expect(load).toHaveBeenCalledOnce();
    expect(idx.pending()).toEqual([5]);
    idx.update(5, 'The embed was removed.');
    expect(idx.targets('F/5.vsdx')).toEqual([]);
    expect(idx.targets('F')).toHaveLength(999);
  });
  it('tracks exact file and folder boundaries, including duplicate references', () => {
    const idx = new ReferenceIndex<string>();
    idx.update('one', [block('D/sub/A.vsdx'),block('D/sub/B.pptx')].join('\n'));
    idx.update('two', block('D/sub/A.vsdx'));
    idx.update('three', block('D/sub2/A.vsdx'));
    expect(idx.targets('D/sub')).toEqual(['one','two']);
    expect(idx.targets('D/sub2')).toEqual(['three']);
    expect(idx.targets('D/s')).toHaveLength(0);
    expect(idx.targets('D/sub/A.vsdx')).toEqual(['one','two']);
  });
  it('drops stale paths after two rapid moves, a note rename and a deletion', () => {
    const note = {path: 'initial.md'};
    const idx = new ReferenceIndex<typeof note>();
    let text = block('data/file.pptx');
    idx.update(note,text);
    note.path = 'renamed.md';
    for (const [from,to] of [['data','slides'],['slides/file.pptx','slides/deck.pptx']]) {
      expect(idx.targets(from)).toEqual([note]);
      text = followMove(text,from,to);
      idx.update(note,text);
      expect(idx.targets(from)).toEqual([]);
    }
    expect(idx.targets('slides/deck.pptx')).toEqual([note]);
    idx.invalidate(note);
    idx.forget(note);
    expect(idx.pending()).toEqual([]);
    expect(idx.targets('slides')).toHaveLength(0);
  });
  it('includes unsaved metadata changes before the first tracked move', () => {
    const idx = new ReferenceIndex<number>();
    idx.invalidate(2);
    idx.start(()=>[1]);
    expect(idx.pending()).toEqual([2,1]);
  });
});
