import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { zipSync } from 'fflate';

const { id, version } = JSON.parse(readFileSync('manifest.json', 'utf8'));
if (id !== 'fig-view' || !/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid release identity.');
const install = `dist/${id}`;
const release = 'dist/release';
mkdirSync(install, { recursive: true });
mkdirSync(release, { recursive: true });
const files = ['main.js', 'manifest.json', 'styles.css', 'LICENSE'];
const zipEntries = {};
const hashes = [];
function publish(name, data) {
  writeFileSync(`${release}/${name}`, data);
  hashes.push(createHash('sha256').update(data).digest('hex') + '  ' + name);
}
for (const name of files) {
  const bytes = readFileSync(name);
  writeFileSync(`${install}/${name}`, bytes);
  zipEntries[id + '/' + name] = bytes;
  publish(name, bytes);
}
const archive = zipSync(zipEntries, { level: 9, mtime: new Date(2026, 0, 1) });
const zip = `${id}-${version}.zip`;
writeFileSync('dist/' + zip, archive);
publish(zip, archive);
publish(`FigureView-logo-${version}.png`, readFileSync('assets/figureview-logo.png'));
writeFileSync(`${release}/SHA256SUMS-${version}.txt`, hashes.join('\n') + '\n');
console.log(`Created dist/${zip} and the GitHub assets in ${release}.`);
