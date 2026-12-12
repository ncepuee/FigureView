// @vitest-environment node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import { runOfficeScript } from '../src/office';
import { nativePreview } from '../src/nativeOffice';

vi.mock('../src/office', () => ({ runOfficeScript: vi.fn() }));
const run = vi.mocked(runOfficeScript);
const png = Buffer.from('89504e470d0a1a0a0000000d4948445200000c8000000708', 'hex');
async function exportSlide(_script: string, env: Record<string, string>) {
	writeFileSync(env.FIG_VIEW_OUTPUT!, png);
	return '{"width":1280,"height":720,"count":3}';
}

describe('native Office bridge', () => {
	it('shares identical requests and invalidates by page and bytes', async () => {
		run.mockReset().mockImplementation(exportSlide);
		const data = new Uint8Array([1, 2, 3]);
		const [slide, same] = await Promise.all([nativePreview(data, 'pptx', '2'), nativePreview(data.slice(), 'pptx', '2')]);
		expect(run).toHaveBeenCalledTimes(1);
		expect(slide).toBe(same);
		expect(slide).toMatchObject({ width: 1280, height: 720, slideCount: 3 });
		const [script, env] = run.mock.calls[0]!;
		expect(script).toContain('Presentations.Open');
		expect(script).not.toContain('.Quit(');
		expect(env.FIG_VIEW_PAGE).toBe('2');
		expect(existsSync(dirname(env.FIG_VIEW_INPUT!))).toBe(false);
		await nativePreview(data, 'pptx', '1');
		await nativePreview(new Uint8Array([1, 2, 4]), 'pptx', '2');
		expect(run).toHaveBeenCalledTimes(3);
	});

	it('accepts Visio page ID zero and scales 300 DPI to screen units', async () => {
		run.mockReset().mockImplementation(async (script, env) => {
			expect(script).toContain('ItemFromID');
			expect(env.FIG_VIEW_PAGE).toBe('0');
			expect([...readFileSync(env.FIG_VIEW_INPUT!)]).toEqual([9, 8]);
			return exportSlide(script, env);
		});
		const page = await nativePreview(new Uint8Array([9, 8]), 'vsdx', '0');
		expect(page.width).toBe(3200 * 96 / 300);
	});

	it('rejects invalid indices before starting Office', async () => {
		run.mockReset();
		for (const invalid of ['0', '-1', '1.5', 'A', '4&foo', '2147483648']) {
			await expect(nativePreview(new Uint8Array(), 'pptx', invalid)).rejects.toThrow('Invalid Office page');
		}
		expect(run).not.toHaveBeenCalled();
	});

	it('clears failures, cleans up the temporary copy and accepts a retry', async () => {
		run.mockReset().mockImplementationOnce(async (_script, env) => {
			writeFileSync(env.FIG_VIEW_OUTPUT!, Buffer.from('bad PNG'));
			return '';
		}).mockImplementation(exportSlide);
		const data = new Uint8Array([7]);
		await expect(nativePreview(data, 'pptx', '2')).rejects.toThrow('valid PNG');
		expect(existsSync(dirname(run.mock.calls[0]![1].FIG_VIEW_INPUT!))).toBe(false);
		await expect(nativePreview(data, 'pptx', '2')).resolves.toMatchObject({ slideCount: 3 });
	});
});
