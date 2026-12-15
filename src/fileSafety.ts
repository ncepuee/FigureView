import { isAbsolute, relative } from 'node:path';
import { formatOf, withinVault } from './notation';

// Edit the stem only. Keep the directory and the original extension on every OS.
export function renameTarget(path: string, input: string): string | undefined {
  if (!withinVault(path) || !formatOf(path)) return;
  const prefix = path.slice(0, path.lastIndexOf('/') + 1);
  const ext = path.slice(path.lastIndexOf('.'));
  const name = input.trim();
  const stem = name.toLowerCase().endsWith(ext.toLowerCase()) ? name.slice(0, -ext.length) : name;
  if (!stem || stem.startsWith('.') || stem.startsWith('~$') || /[. ]$/.test(stem) ||
    /[\\/:*?"<>|#^[\]\p{Cc}\u2028\u2029]/u.test(stem) ||
    /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem) ||
    Buffer.byteLength(stem + ext) > 255) return;
  return prefix + stem + ext;
}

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
