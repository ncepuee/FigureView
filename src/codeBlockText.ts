/** A `fig-view` fenced block holding `params`, ready to paste into a note. */
export function formatCodeBlock(params: string): string {
	const longestRun = Math.max(0, ...(params.match(/`+/g) ?? []).map(run => run.length));
	const fence = '`'.repeat(Math.max(3, longestRun + 1));
	return `${fence}fig-view\n${params}\n${fence}`;
}

/** Ignore examples inside longer Markdown fences. Keep callout prefixes and line endings intact. */
export function* figureBlocks(lines: string[], legacy: boolean) {
	for (let start = 0; start < lines.length; start++) {
		const match = /^([ \t>]*)(`{3,}|~{3,})\s*([^\s]*)/.exec(lines[start]!);
		if (!match) continue;
		const [, indent, fence, language] = match;
		const closing = new RegExp('^[ \\t>]*' + fence![0] + '{' + fence!.length + ',}\\s*$');
		let end = start + 1;
		while (end < lines.length && !closing.test(lines[end]!)) end++;
		if (end < lines.length && (language === 'fig-view' || (legacy && language === 'rich-view'))) {
			yield { start, end, indent: indent! };
		}
		start = end;
	}
}

/** Never overwrite unrelated lines if the editor moved the section while a picker was open. */
export function rewriteBlockParams(
	content: string, newParams: string, section: { lineStart: number } | null, originalSource: string,
): string {
	const lines = content.split('\n');
	const clean = (text: string) => text.replace(/\r/g, '').trim();
	const matches = [...figureBlocks(lines, true)].filter(({ start, end, indent }) => {
		const body = lines.slice(start + 1, end).map(line => line.startsWith(indent) ? line.slice(indent.length) : line);
		return clean(body.join('\n')) === clean(originalSource);
	});
	const block = matches.find(item => item.start === section?.lineStart) ?? (matches.length === 1 ? matches[0] : null);
	if (!block) return content;
	const { start, end, indent } = block;
	const cr = lines[start]!.endsWith('\r') ? '\r' : '';
	lines.splice(start + 1, end - start - 1, indent + newParams + cr);
	return lines.join('\n');
}

const DEFAULT_BLOCK_HEIGHT = 400;
const MIN_BLOCK_HEIGHT = 120;

/**
 * The `height=` to write into a copied block. Zoom and offset are measured against the viewport on screen, so the
 * block must be as tall as that viewport, whether or not the original block set a height (a file tab fills the
 * tab; a block without `height=` is 400). A fullscreen view is as tall as the screen, which would not fit a note,
 * so it falls back to the height the block was configured with.
 */
export function blockHeight(view: { measured: number; fullscreen: boolean; configured: number }): number {
	const fallback = view.configured > 0 ? view.configured : DEFAULT_BLOCK_HEIGHT;
	if (view.fullscreen || !Number.isFinite(view.measured) || view.measured <= 0) return fallback;
	return Math.max(MIN_BLOCK_HEIGHT, Math.round(view.measured));
}
