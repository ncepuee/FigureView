import { realpath } from 'node:fs/promises';
import { isAbsolute, relative } from 'node:path';
import { formatOf, withinVault } from './notation';

export async function resolveOriginal(vault: string, candidate: string, path: string) {
  const expected = formatOf(path);
  if (!expected || !withinVault(path)) throw new Error('Unsupported file.');
  const [base, target] = await Promise.all([realpath(vault), realpath(candidate)]);
  const rel = relative(base, target);
  if (!rel || isAbsolute(rel) || /^\.\.(?:[\\/]|$)/.test(rel) || formatOf(target) !== expected) {
    throw new Error('Invalid target.');
  }
  return target;
}
