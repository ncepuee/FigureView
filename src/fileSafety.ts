import { isAbsolute, relative } from 'node:path';
import { formatOf, withinVault } from './notation';

// Only accept paths supplied by the desktop vault adapter for an existing TFile.
// This checks lexical containment. The vault controls how filesystem links are resolved.
export function editorPath(vault: string, candidate: string, path: string) {
  const expected = formatOf(path);
  const rel = relative(vault, candidate);
  if (!expected || !withinVault(path) || !isAbsolute(vault) || !isAbsolute(candidate) ||
    !rel || isAbsolute(rel) || rel.replaceAll('\\', '/') !== path || formatOf(candidate) !== expected ||
    path.split('/').some(s => !s || s === '.' || s.startsWith('~$') || /[. ]$/.test(s))) {
    throw new Error('Invalid vault file.');
  }
  return candidate;
}
