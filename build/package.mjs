import { mkdir, readFile, writeFile } from 'node:fs/promises';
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
for (const name of ['manifest.json', 'main.js', 'styles.css', 'LICENSE']) {
	const data = await readFile(name);
	files[id + '/' + name] = data;
	await writeFile(join(dir, name), data);
}
const archive = join('dist', id + '-' + version + '.zip');
await writeFile(archive, zipSync(files, { level: 9 }));
process.stdout.write(archive + '\n');
