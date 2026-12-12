import { FileSystemAdapter, Notice, Platform, type App, type TFile } from 'obsidian';
import { execFile, spawn } from 'child_process';
import { promisify } from 'util';
import { win32 } from 'path';
import { t } from './i18n';

export type OfficeKind = 'vsdx' | 'pptx';
const editors = { vsdx: 'VISIO.EXE', pptx: 'POWERPNT.EXE' } as const;

export function officeKind(filename: string): OfficeKind | null {
	const ext = /\.(vsdx|pptx)$/i.exec(filename)?.[1]?.toLowerCase();
	return ext === 'vsdx' || ext === 'pptx' ? ext : null;
}

/** Only static scripts go here. All file paths and page numbers travel as data. */
export async function runOfficeScript(script: string, env: Record<string, string>): Promise<string> {
	if (!Platform.isDesktop || !Platform.isWin) throw new Error('Windows desktop required.');
	const powershell = win32.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
	const { stdout } = await promisify(execFile)(powershell, [
		'-NoLogo', '-NoProfile', '-NonInteractive', '-STA', '-EncodedCommand',
		Buffer.from("$ErrorActionPreference = 'Stop'\n$ProgressPreference = 'SilentlyContinue'\n" + script, 'utf16le').toString('base64'),
	], { env: { ...process.env, ...env }, windowsHide: true, timeout: 45_000 });
	return stdout.trim();
}

const findEditor = String.raw`
$name = $env:FIG_VIEW_EDITOR
$keys = @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\',
          'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\App Paths\')
foreach ($key in $keys) {
    $entry = Get-Item -LiteralPath ($key + $name) -ErrorAction SilentlyContinue
    if ($entry) {
        $exe = ([string]$entry.GetValue('')).Trim('"')
        if (Test-Path -LiteralPath $exe -PathType Leaf) {
            [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($exe))
            return
        }
    }
}
throw "Office desktop app not found: $name"
`;

/** Select the requested Microsoft editor independently of the default file association. */
export async function launchOfficeEditor(path: string, kind: OfficeKind): Promise<void> {
	if (!win32.isAbsolute(path) || officeKind(path) !== kind) throw new Error('Invalid Office document path.');
	const name = editors[kind];
	const encoded = await runOfficeScript(findEditor, { FIG_VIEW_EDITOR: name });
	const exe = Buffer.from(encoded, 'base64').toString('utf8');
	if (!win32.isAbsolute(exe) || win32.basename(exe).toUpperCase() !== name) throw new Error('Invalid Office app path.');
	await new Promise<void>((resolve, reject) => {
		const child = spawn(exe, [path], { shell: false, detached: true, stdio: 'ignore' });
		child.once('error', reject);
		child.once('spawn', () => { child.unref(); resolve(); });
	});
}

export async function editInOffice(app: App, file: TFile): Promise<void> {
	const kind = officeKind(file.path);
	if (!kind) return;
	try {
		const adapter = app.vault.adapter;
		if (!(adapter instanceof FileSystemAdapter) || app.vault.getFileByPath(file.path) !== file) {
			throw new Error('The original file is no longer in this vault.');
		}
		const path = adapter.getFullPath(file.path);
		const relative = win32.relative(adapter.getBasePath(), path);
		if (win32.isAbsolute(relative) || relative.startsWith('..\\')) throw new Error('Invalid vault path.');
		await launchOfficeEditor(path, kind);
	} catch (err) {
		console.error('Figure View: cannot start Office', err);
		new Notice(t('officeOpenFailed', { editor: kind === 'vsdx' ? 'Visio' : 'PowerPoint' }));
	}
}
