import { execFile, spawn } from 'node:child_process';
import { mkdtemp, writeFile, readFile, unlink, rmdir, stat } from 'node:fs/promises';
import { join, win32 } from 'node:path';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import script from './automation.ps1';
import type { Format } from './notation';

const run = promisify(execFile);
const executable = () => win32.join(process.env.SystemRoot || 'C:\\Windows',
  'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');

async function invoke(input: string, output?: string, ordinal = 1, id?: string) {
  if (process.platform !== 'win32') throw new Error('Office preview requires Windows.');
  const result = await run(executable(), ['-NoLogo', '-NonInteractive', '-NoProfile', '-Command', script], {
    windowsHide: true,
    timeout: output ? 45000 : 8000,
    maxBuffer: 128 * 1024,
    env: { ...process.env, FVIEW_DOCUMENT: input, FVIEW_IMAGE: output ?? '',
      FVIEW_ACTION: output ? 'preview' : 'locate', FVIEW_VISIO_ID: id ?? '', FVIEW_NUMBER: String(ordinal) }
  });
  return result.stdout.trim().replace(/^\uFEFF/, '');
}

export async function editOriginal(path: string) {
  const ext = win32.extname(path).toLowerCase();
  if (!['.vsdx', '.pptx'].includes(ext) || !win32.isAbsolute(path)) throw new Error('Unsupported file.');
  const program = await invoke(path);
  const app = ext === '.vsdx' ? 'visio.exe' : 'powerpnt.exe';
  if (!win32.isAbsolute(program) || win32.basename(program).toLowerCase() !== app) throw new Error('Unknown program.');
  await new Promise<void>((accept, reject) => {
    const child = spawn(program, [path], { detached: true, stdio: 'ignore', shell: false });
    child.once('error', reject);
    child.once('spawn', () => { child.unref(); accept(); });
  });
}

export function checkImage(data: Buffer): void {
  if (data.length < 33 || data.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
    data.toString('ascii', 12, 16) !== 'IHDR') throw new Error('Invalid PNG.');
  const w = data.readUInt32BE(16), h = data.readUInt32BE(20);
  if (!w || !h || w > 16384 || h > 16384 || w * h > 48000000) throw new Error('Image exceeds display limits.');
}

export async function exportPage(source: Uint8Array, format: Exclude<Format, 'drawio'>, page: number, visioId?: string) {
  const folder = await mkdtemp(join(tmpdir(), 'FigureView-'));
  const file = join(folder, 'snapshot.' + format);
  const image = join(folder, 'result.png');
  try {
    await writeFile(file, source, { flag: 'wx' });
    await invoke(file, image, page + 1, visioId);
    if ((await stat(image)).size > 48 * 1024 * 1024) throw new Error('Image exceeds file limit.');
    const bytes = await readFile(image);
    checkImage(bytes);
    return bytes;
  } finally {
    await Promise.allSettled([unlink(image), unlink(file)]);
    await rmdir(folder).catch(() => undefined);
  }
}
