import { describe, expect, it, vi } from 'vitest';
import { resolve, join } from 'node:path';
import { realpath } from 'node:fs/promises';
import { resolveOriginal } from '../src/fileSafety';
import { preferences } from '../src/preferences';

vi.mock('node:fs/promises', () => {
  const fs = { realpath: vi.fn() };
  return { ...fs, default: fs };
});

describe('Explicit Office consent', () => {
  it.each([undefined, null, {}, {office:true}, {nativeOffice:true}, {allowOfficePreviews:'true'},
    {allowOfficePreviews:1}, {allowOfficePreviews:false, office:true}])('keeps Office off for old or malformed data %#', value => {
    expect(preferences(value).allowOfficePreviews).toBe(false);
  });
  it('retains intentional consent and unrelated preferences', () => {
    const p = preferences({allowOfficePreviews:true, follow:false, diagrams:false, locale:'zh'});
    expect(p).toMatchObject({allowOfficePreviews:true, follow:false, diagrams:false, locale:'zh'});
    expect(preferences(p)).toEqual(p);
  });
});

describe('Preview and editor file boundary', () => {
  const root = resolve('vault');
  const candidate = join(root,'Demo.pptx');
  it('accepts a path with a stable extension inside the real vault', async () => {
    vi.mocked(realpath).mockResolvedValueOnce(root).mockResolvedValueOnce(join(root,'talks','demo.PPTX'));
    await expect(resolveOriginal(root,candidate,'Demo.pptx')).resolves.toBe(join(root,'talks','demo.PPTX'));
  });
  it.each([resolve('vault-backup','test.pptx'), join(root,'test.exe'), join(root,'test.vsdx'),root])
    ('rejects a link to the wrong target %#', async target => {
      vi.mocked(realpath).mockResolvedValueOnce(root).mockResolvedValueOnce(target);
      await expect(resolveOriginal(root,candidate,'Demo.pptx')).rejects.toThrow();
    });
  it('checks traversal before asking the filesystem to resolve a path', async () => {
    vi.mocked(realpath).mockClear();
    await expect(resolveOriginal(root,candidate,'../Demo.pptx')).rejects.toThrow();
    expect(realpath).not.toHaveBeenCalled();
  });
});
