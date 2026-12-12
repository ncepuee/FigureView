import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { unzipSync } from 'fflate';

async function json(file) {
	return JSON.parse(await readFile(file, 'utf8'));
}
const { id, version, minAppVersion } = await json('manifest.json');
const pkg = await json('package.json');
const lock = await json('package-lock.json');
const tag = 'v' + version;
assert.match(version, /^\d+\.\d+\.\d+$/);
assert.equal(id, 'fig-view');
for (const record of [pkg, lock, lock.packages['']]) {
	assert.equal(record.name, id);
	assert.equal(record.version, version);
}
assert.equal((await json('versions.json'))[version], minAppVersion);
if (process.env.GITHUB_REF_TYPE === 'tag') assert.equal(process.env.GITHUB_REF_NAME, tag);
assert.ok((await readFile('CHANGELOG.md', 'utf8')).includes('## [' + version + ']'));
const archive = id + '-' + version + '.zip';
const repo = pkg.repository.url.replace(/\.git$/, '');
const prefix = id + '/';
const names = ['main.js', 'manifest.json', 'styles.css', 'LICENSE', 'THIRD-PARTY-NOTICES.txt'];
const zip = await readFile('dist/' + archive);
const entries = unzipSync(zip);
assert.deepEqual(Object.keys(entries).sort(), names.map(name => prefix + name).sort());
const outputs = new Map([[archive, zip]]);
for (const name of names) {
	const bytes = await readFile('dist/' + prefix + name);
	assert.ok(bytes.length > 0 && bytes.equals(entries[prefix + name]), name);
	if (name !== 'THIRD-PARTY-NOTICES.txt') assert.ok(bytes.equals(await readFile(name)), name);
	outputs.set(name, bytes);
}
assert.ok(outputs.get('main.js').length < 8 * 1024 * 1024, 'Unexpected bundle size');
assert.ok(!outputs.get('main.js').includes('sourceMappingURL=data:'));
for (const [filename, languageLink] of [
	['README.md', '<a href="README_CN.md">简体中文</a>'],
	['README_CN.md', '<a href="README.md">English</a>'],
]) {
	const text = await readFile(filename, 'utf8');
	for (const token of [languageLink, 'assets/figureview-logo.svg', 'Agent_label%40' + version,
		'github/stars/' + repo.split('github.com/')[1] + '?', '/badge/Release-' + tag + '-',
		'Obsidian_Desktop-' + minAppVersion + '%2B', '/actions/workflows/ci.yml/badge.svg',
		repo + '/releases/download/' + tag + '/' + archive, '/badge/License-' + pkg.license + '-']) {
		assert.ok(text.includes(token), filename + ' is missing ' + token);
	}
}
outputs.set('FigureView-logo-' + tag + '.png', await readFile('assets/figureview-logo.png'));
const sums = [];
await mkdir('dist/release', { recursive: true });
for (const [name, data] of outputs) {
	await writeFile('dist/release/' + name, data);
	sums.push(createHash('sha256').update(data).digest('hex') + '  ' + name);
}
await writeFile('dist/release/SHA256SUMS-' + tag + '.txt', sums.join('\n') + '\n');
process.stdout.write('Verified ' + tag + ', both READMEs, the installation ZIP and ' + sums.length + ' checksums.\n');
