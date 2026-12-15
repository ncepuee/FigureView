import { describe, expect, it } from 'vitest';
import { resolve, join } from 'node:path';
import { editorPath, renameTarget } from '../src/fileSafety';
import { preferences } from '../src/preferences';

describe('Renaming an original', () => {
  it.each(['', '  ', '../A', 'x\\y', 'bad|name', 'NUL', 'com1.fig', 'a.', '.hidden', '~$open', 'file#heading', 'note[1]', 'a:b', 'x\nx', '图'.repeat(86)])('rejects an unsafe stem %#', name => {
    expect(renameTarget('Figures/One.VSDX', name)).toBeUndefined();
  });
  it('preserves the exact folder and extension', () => {
    expect(renameTarget('中文/One.PPTX', '图 2.1.pptx')).toBe('中文/图 2.1.PPTX');
    expect(renameTarget('One.vsdx', 'New title')).toBe('New title.vsdx');
    expect(renameTarget('note.md', 'new')).toBeUndefined();
  });
});

describe('Local vault page settings', () => {
  it.each([undefined, null, {}, {office:true}, {nativeOffice:true}, {allowOfficePreviews:true},
    {allowOfficePreviews:1}, {allowOfficePreviews:false, office:true}])('drops legacy automation settings %#', value => {
    const next = preferences(value);
    expect(next.usePageImages).toBe(true);
    expect(Object.keys(next).sort()).toEqual(['diagrams','flowcharts','follow','locale','slides','usePageImages']);
  });
  it('retains an explicit preference for built-in rendering and the note settings', () => {
    const p = preferences({usePageImages:false, follow:false, diagrams:false, locale:'zh'});
    expect(p).toMatchObject({usePageImages:false, follow:false, diagrams:false, locale:'zh'});
    expect(preferences(p)).toEqual(p);
  });
});

describe('Editor target from a vault file', () => {
  const root = resolve('vault');
  const candidate = join(root,'Demo.pptx');
  it('accepts the corresponding vault file', () => {
    expect(editorPath(root,candidate,'Demo.pptx')).toBe(candidate);
    const local = join(root,'图纸','图 & 表.VSDX');
    expect(editorPath(root,local,'图纸/图 & 表.VSDX')).toBe(local);
  });
  it.each([resolve('vault-backup','test.pptx'), join(root,'test.exe'), join(root,'test.vsdx'),root,
    join(root,'other.pptx'), 'relative.pptx'])('rejects a mismatched target %#', target => {
    expect(() => editorPath(root,target,'Demo.pptx')).toThrow();
  });
  it.each(['../Demo.pptx','Temp/../Demo.pptx','~$Demo.pptx','/Demo.pptx','a./Demo.pptx','bad:stream.pptx','temp.exe'])
    ('rejects ambiguous or unsupported paths %#', value => expect(() => editorPath(root,join(root,value),value)).toThrow());
});
