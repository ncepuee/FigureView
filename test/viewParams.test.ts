import { describe, expect, it } from 'vitest';
import { buildSwitchFileParams, migrateLegacyParams, parseViewParams, useNativeOffice } from '../src/viewParams';

describe('Office previews', () => {
	it.each(['a.vsdx', 'a.PPTX', 'a.vsdx|render=visio', 'a.pptx|render=ppt', 'a.pptx|render=powerpoint', 'a.vsdx|render=native'])('prefers native on Windows for %s', value => {
		const options = parseViewParams('file=' + value);
		expect(useNativeOffice(options, true)).toBe(true);
		expect(useNativeOffice(options, false)).toBe(false);
		expect(useNativeOffice(options, true, false)).toBe(false);
	});

	it.each(['a.drawio', 'a.xml', 'a.pptx|render=visio', 'a.vsdx|render=powerpoint', 'a.vsdx|render=builtin', 'a.pptx|render=builtin'])('uses built-in for %s', value => {
		expect(useNativeOffice(parseViewParams('file=' + value), true)).toBe(false);
	});

	it('retains compatible rendering preferences when switching files', () => {
		expect(buildSwitchFileParams('other.VSDX', 400, 'visio')).toBe('file=other.VSDX|render=visio|height=400');
		expect(buildSwitchFileParams('other.drawio', 400, 'visio')).toBe('file=other.drawio|height=400');
		expect(buildSwitchFileParams('other.pptx', 0, 'visio')).toBe('file=other.pptx');
		expect(buildSwitchFileParams('other.pptx', 0, 'builtin')).toBe('file=other.pptx|render=builtin');
	});
});

describe('migrateLegacyParams', () => {
	it('returns null for the current key=value format', () => {
		expect(migrateLegacyParams('file=diagram.drawio|zoom=80')).toBeNull();
	});

	it('returns null for an unrelated bare string with no file extension', () => {
		expect(migrateLegacyParams('just some text|80%')).toBeNull();
	});

	it('converts a full legacy string with all five fields', () => {
		const migrated = migrateLegacyParams('diagram.drawio|440px|Overview|54%|(418, 15)');
		expect(migrated).toBe('file=diagram.drawio|height=440|page=Overview|zoom=54|offset=418,15');
	});

	it('converts a legacy string with only file and zoom', () => {
		expect(migrateLegacyParams('diagram.drawio|80%')).toBe('file=diagram.drawio|zoom=80');
	});

	it('converts a legacy .vsdx reference (format predates Visio support but should still round-trip)', () => {
		expect(migrateLegacyParams('chart.vsdx|page-2')).toBe('file=chart.vsdx|page-index=2');
	});

	it('recognizes a .pptx file token', () => {
		expect(migrateLegacyParams('deck.pptx|440px')).toBe('file=deck.pptx|height=440');
	});

	it('the migrated string parses correctly via parseViewParams', () => {
		const migrated = migrateLegacyParams('diagram.drawio|440px|Overview|54%|(418, 15)');
		expect(migrated).not.toBeNull();
		const opts = parseViewParams(migrated!);
		expect(opts.filename).toBe('diagram.drawio');
		expect(opts.height).toBe(440);
		expect(opts.pageName).toBe('Overview');
		expect(opts.zoom).toBe(54);
		expect(opts.offsetX).toBe(418);
		expect(opts.offsetY).toBe(15);
		expect(opts.offsetSpecified).toBe(true);
	});
});

describe('buildSwitchFileParams', () => {
	it('keeps only the file and the container height', () => {
		expect(buildSwitchFileParams('a/b.drawio', 520)).toBe('file=a/b.drawio|height=520');
	});

	it('omits height when the block never set one', () => {
		expect(buildSwitchFileParams('a/b.vsdx', 0)).toBe('file=a/b.vsdx');
	});
});
