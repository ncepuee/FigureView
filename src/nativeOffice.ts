import { createHash } from 'crypto';
import { mkdtemp, writeFile, readFile, unlink, rmdir } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { runOfficeScript, type OfficeKind } from './office';
import { dpi, visioScript } from './nativeVisioPreview';

export interface NativePreview {
	url: string;
	width: number;
	height: number;
	slideCount: number;
}

// PowerPoint can hand us the user's running instance. Only close the hidden
// temporary presentation. Never quit PowerPoint or touch any active window.
const slideScript = String.raw`
$app = New-Object -ComObject PowerPoint.Application
$deck = $null
try {
    $previous = $app.AutomationSecurity
    try {
        $app.AutomationSecurity = 3
        # ReadOnly = true, Untitled = false, WithWindow = false
        $deck = $app.Presentations.Open($env:FIG_VIEW_INPUT, -1, 0, 0)
    } finally {
        $app.AutomationSecurity = $previous
    }
    $count = [int]$deck.Slides.Count
    if ($count -lt 1) { throw 'No slides in presentation.' }
    $number = [Math]::Min([int]$env:FIG_VIEW_PAGE, $count)
    $w = [double]$deck.PageSetup.SlideWidth
    $h = [double]$deck.PageSetup.SlideHeight
    $scale = 3200.0 / [Math]::Max($w, $h)
    $deck.Slides.Item($number).Export($env:FIG_VIEW_OUTPUT, 'PNG', [int]($w*$scale), [int]($h*$scale))
    @{ count=$count; width=($w*96/72); height=($h*96/72) } | ConvertTo-Json -Compress
} finally {
    if ($null -ne $deck) { $deck.Close() }
}
`;

const previews = new Map<string, Promise<NativePreview>>();
const hashes = new WeakMap<Uint8Array, string>();
let queue: Promise<unknown> = Promise.resolve();

/** The immutable bytes are shared across pages. Visio uses a page ID, PowerPoint a 1-based ordinal. */
export async function nativePreview(bytes: Uint8Array, kind: OfficeKind, page: string): Promise<NativePreview> {
	if (!/^\d+$/.test(page) || Number(page) > 2147483647 || (kind === 'pptx' && Number(page) === 0)) {
		throw new Error('Invalid Office page.');
	}
	let hash = hashes.get(bytes);
	if (!hash) {
		hash = createHash('sha256').update(bytes).digest('hex');
		hashes.set(bytes, hash);
	}
	const key = [kind, hash, page].join(':');
	const existing = previews.get(key);
	if (existing) {
		previews.delete(key);
		previews.set(key, existing);
		return existing;
	}
	// Serialize calls because both Office apps have application-wide settings.
	const result = queue.then(() => exportPage(bytes, kind, page));
	queue = result.catch(() => {
		if (previews.get(key) === result) previews.delete(key);
	});
	previews.set(key, result);
	if (previews.size > 12) {
		const oldest = previews.keys().next();
		if (!oldest.done) previews.delete(oldest.value);
	}
	return result;
}

async function exportPage(bytes: Uint8Array, kind: OfficeKind, page: string): Promise<NativePreview> {
	const directory = await mkdtemp(join(tmpdir(), 'fig-view-'));
	const input = join(directory, 'source.' + kind);
	const output = join(directory, 'preview.png');
	try {
		await writeFile(input, bytes);
		const result = await runOfficeScript(kind === 'vsdx' ? visioScript : slideScript, {
			FIG_VIEW_INPUT: input, FIG_VIEW_OUTPUT: output, FIG_VIEW_PAGE: page,
		});
		const png = await readFile(output);
		if (png.length < 24 || png.readBigUInt64BE() !== 0x89504e470d0a1a0an || png.toString('ascii', 12, 16) !== 'IHDR') {
			throw new Error('Office did not return a valid PNG.');
		}
		const px = png.readUInt32BE(16);
		const py = png.readUInt32BE(20);
		const meta = kind === 'pptx'
			? JSON.parse(result) as { width: number; height: number; count: number }
			: { width: px * 96 / dpi, height: py * 96 / dpi, count: 1 };
		if (!px || !py || !(meta.width > 0 && meta.height > 0) || !Number.isInteger(meta.count) || meta.count < 1) {
			throw new Error('Office returned an empty page.');
		}
		return { url: 'data:image/png;base64,' + png.toString('base64'), width: meta.width, height: meta.height, slideCount: meta.count };
	} finally {
		await Promise.allSettled([unlink(input), unlink(output)]);
		await rmdir(directory).catch(() => {});
	}
}
