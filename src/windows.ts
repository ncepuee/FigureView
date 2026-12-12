import { execFile, spawn } from 'node:child_process';
import { mkdtemp, writeFile, readFile, unlink, rmdir, stat } from 'node:fs/promises';
import { join, win32 } from 'node:path';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import script from './automation.ps1';
import type { Format } from './notation';

const run = promisify(execFile);
const executable = () => win32.join(process.env.SystemRoot || 'C:\\Windows',
  'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');

// PowerShell needs the user's Windows profile, not application credentials from the parent environment.
function officeEnvironment() {
  const env: NodeJS.ProcessEnv = {};
  const allowed = new Set(['systemroot', 'windir', 'systemdrive', 'comspec', 'temp', 'tmp',
    'programfiles', 'programfiles(x86)', 'programw6432', 'programdata', 'appdata', 'localappdata',
    'commonprogramfiles', 'commonprogramfiles(x86)', 'commonprogramw6432', 'public',
    'userprofile', 'username', 'userdomain', 'homedrive', 'homepath', 'processor_architecture']);
  for (const [key, value] of Object.entries(process.env)) {
    if (allowed.has(key.toLowerCase())) env[key] = value;
  }
  const system = win32.join(process.env.SystemRoot || 'C:\\Windows', 'System32');
  env.Path = [system, win32.join(system, 'WindowsPowerShell', 'v1.0')].join(';');
  return env;
}

async function invoke(input: string, output?: string, ordinal = 1, id?: string) {
  if (process.platform !== 'win32') throw new Error('Office preview requires Windows.');
  const result = await run(executable(), ['-NoLogo', '-NonInteractive', '-NoProfile', '-Command', script], {
    windowsHide: true,
    timeout: output ? 45000 : 8000,
    maxBuffer: 128 * 1024,
    shell: false,
    env: { ...officeEnvironment(), FVIEW_DOCUMENT: input, FVIEW_IMAGE: output ?? '',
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
    const child = spawn(program, [path], { detached: true, stdio: 'ignore', shell: false, env: officeEnvironment() });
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

// File locks can outlive the export process. Only retry files from this specific export.
async function cleanExport(folder: string, file: string, image: string) {
  for (const ms of [0, 100, 300, 900, 1800]) {
    if (ms) await delay(ms);
    await Promise.allSettled([unlink(image), unlink(file)]);
    try {
      await rmdir(folder);
      return;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
    }
  }
  console.warn('FigureView could not remove temporary Office preview files.');
}

export async function exportPage(source: Uint8Array, format: Exclude<Format, 'drawio'>, page: number, visioId?: string) {
  if (!['vsdx', 'pptx'].includes(format) || !Number.isInteger(page) || page < 0 || page >= 5000) {
    throw new Error('Invalid Office request.');
  }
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
    await cleanExport(folder, file, image);
  }
}
