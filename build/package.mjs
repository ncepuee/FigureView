import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { zipSync } from 'fflate';

const { id, version } = JSON.parse(await readFile('manifest.json', 'utf8'));
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
if (id !== 'fig-view' || pkg.name !== id || pkg.version !== version) {
	throw new Error('Package and manifest must agree on fig-view and its version.');
}
const dir = join('dist', id);
await mkdir(dir, { recursive: true });
const files = {};
const notices = [
	'FigureView third-party software notices',
	'The runtime dependency inventory below includes transitive dependencies. Some may be removed during bundling.',
	'The draw.io shape geometry is adapted from https://github.com/jgraph/drawio (Apache-2.0).',
];
const { packages } = JSON.parse(await readFile('package-lock.json', 'utf8'));
const seen = new Set();
for (const [folder, dep] of Object.entries(packages)) {
	if (!folder || dep.dev) continue;
	const name = folder.split('node_modules/').pop();
	const key = name + '@' + dep.version;
	if (seen.has(key)) continue;
	seen.add(key);
	notices.push('=== ' + key + ' (' + dep.license + ') ===', dep.resolved);
	if (name === 'mtx-decompressor') {
		notices.push('Source: https://github.com/ChristopherVR/mtx-decompressor/tree/v' + dep.version);
	}
	const entries = (await readdir(folder)).sort();
	const terms = entries.filter(s => /^(license(?:\..*)?|notice|copyrightnotice\.txt|third_party_notices(?:\.md)?)$/i.test(s));
	if (entries.includes('licenses')) {
		for (const file of (await readdir(join(folder, 'licenses'))).sort()) terms.push(join('licenses', file));
	}
	if (name === 'isarray' && !terms.length) {
		const license = (await readFile(join(folder, 'README.md'), 'utf8')).split('## License')[1];
		if (license) terms.push('README.md');
	}
	if (!terms.length) throw new Error('Missing third-party terms for ' + key);
	for (const file of terms) {
		const text = await readFile(join(folder, file), 'utf8');
		notices.push((file === 'README.md' ? text.split('## License')[1] : text).trim());
	}
}
const noticeFile = 'THIRD-PARTY-NOTICES.txt';
const notice = (notices.join('\n\n') + '\n').replace(/\r\n/g, '\n');
files[id + '/' + noticeFile] = new TextEncoder().encode(notice);
await writeFile(join(dir, noticeFile), notice);
for (const name of ['manifest.json', 'main.js', 'styles.css', 'LICENSE']) {
	const data = await readFile(name);
	files[id + '/' + name] = data;
	await writeFile(join(dir, name), data);
}
const archive = join('dist', id + '-' + version + '.zip');
// Fixed local calendar fields give ZIP entries the same DOS timestamp on each runner.
await writeFile(archive, zipSync(files, { level: 9, mtime: new Date(2000, 0, 1) }));
process.stdout.write(archive + '\n');
