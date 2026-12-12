import { describe, expect, it } from 'vitest';
import { formatCodeBlock, rewriteBlockParams } from '../src/codeBlockText';
import { updateFileRefs } from '../src/blockRefs';

const file = 'file=fig/a.vsdx';
const renamed = 'file=fig/b.vsdx';
const moves = new Map([['fig/a.vsdx', 'fig/b.vsdx']]);

describe('fig-view write-back', () => {
	it('keeps legacy notes unchanged unless compatibility is enabled', () => {
		const legacy = formatCodeBlock(file).replace('fig-view', 'rich-view');
		const mixed = legacy + '\n' + formatCodeBlock(file);
		expect(updateFileRefs(mixed, moves, () => false).content).toBe(legacy + '\n' + formatCodeBlock(renamed));
		expect(updateFileRefs(mixed, moves, () => false, true).count).toBe(2);
		expect(rewriteBlockParams(legacy, renamed, null, file)).toBe(legacy.replace(file, renamed));
	});

	it('preserves callouts, CRLF and longer fences on pin or resize', () => {
		const text = '> ~~~~fig-view\r\n> ' + file + '\r\n> ~~~~\r\n';
		expect(rewriteBlockParams(text, renamed, { lineStart: 0 }, file + '\n')).toBe(text.replace(file, renamed));
	});

	it('does not edit a fenced documentation example or similarly named language', () => {
		const text = '~~~~markdown\n' + formatCodeBlock(file) + '\n~~~~\n' + formatCodeBlock(file).replace('fig-view', 'fig-view-extra');
		expect(updateFileRefs(text, moves, () => false)).toEqual({ count: 0, content: text });
		expect(rewriteBlockParams(text, renamed, null, file)).toBe(text);
	});

	it('targets the known section and refuses an ambiguous stale selection', () => {
		const text = [formatCodeBlock(file), formatCodeBlock(file)].join('\n');
		expect(rewriteBlockParams(text, renamed, { lineStart: 3 }, file))
			.toBe([formatCodeBlock(file), formatCodeBlock(renamed)].join('\n'));
		expect(rewriteBlockParams(text, renamed, null, file)).toBe(text);
		expect(rewriteBlockParams(text, renamed, { lineStart: 0 }, 'file=old.vsdx')).toBe(text);
	});

	it('fills an empty block without rewriting adjacent paragraphs', () => {
		const text = 'Before\n```fig-view\n```\nAfter';
		expect(rewriteBlockParams(text, file, null, '')).toBe('Before\n' + formatCodeBlock(file) + '\nAfter');
	});
});
