import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { zipSync } from 'fflate';

const { id, version } = JSON.parse(readFileSync('manifest.json', 'utf8'));
if (id !== 'fig-view' || !/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid release identity.');
const install = `dist/${id}`;
const release = 'dist/release';
mkdirSync(install, { recursive: true });
mkdirSync(release, { recursive: true });
const zipEntries = {};
const hashes = [];
function record(name, bytes) {
  hashes.push(createHash('sha256').update(bytes).digest('hex') + '  ' + name);
}
for (const name of ['main.js', 'manifest.json', 'styles.css', 'LICENSE']) {
  const bytes = readFileSync(name);
  writeFileSync(`${install}/${name}`, bytes);
  zipEntries[id + '/' + name] = bytes;
  if (name !== 'LICENSE') {
    writeFileSync(`${release}/${name}`, bytes);
    record(name, bytes);
  }
}
const archive = zipSync(zipEntries, { level: 9, mtime: new Date(2026, 0, 1) });
const zip = `${id}-${version}.zip`;
writeFileSync('dist/' + zip, archive);
record(zip, archive);
writeFileSync(`dist/SHA256SUMS-${version}.txt`, hashes.join('\n') + '\n');
console.log(`Created dist/${zip}, checksums and three Obsidian assets in ${release}.`);
