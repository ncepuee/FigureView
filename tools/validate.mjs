import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { unzipSync } from 'fflate';

const text = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(text(file));
const manifest = json('manifest.json');
const { id, version, minAppVersion } = manifest;
assert.equal(id, 'fig-view');
assert.equal(manifest.author, 'ncepuee');
assert.equal(manifest.isDesktopOnly, true);
assert.match(version, /^\d+\.\d+\.\d+$/);
assert.equal(json('versions.json')[version], minAppVersion);
for (const pkg of [json('package.json'), json('package-lock.json'), json('package-lock.json').packages['']]) {
  assert.equal(pkg.name, id);
  assert.equal(pkg.version, version);
}
for (const [key, pkg] of Object.entries(json('package-lock.json').packages)) {
  if (!key) continue;
  assert.match(pkg.resolved, /^https:\/\/registry\.npmjs\.org\//, key);
  assert.ok(pkg.integrity, key);
}
if (process.env.GITHUB_REF_TYPE === 'tag') assert.equal(process.env.GITHUB_REF_NAME, version);
assert.match(text('LICENSE'), /MIT License/);
const bundle = text('main.js');
assert.ok(bundle.includes('class') && bundle.includes('fig-view') && !bundle.includes('sourceMappingURL='));
assert.ok(!bundle.includes('node_modules/'), 'Runtime dependencies must be reviewed before shipping.');
const release = 'dist/release';
const archive = `${id}-${version}.zip`;
const picture = `FigureView-logo-${version}.png`;
const sums = `SHA256SUMS-${version}.txt`;
const files = ['main.js', 'manifest.json', 'styles.css', 'LICENSE'];
const assets = [...files, archive, picture];
const readAsset = file => readFileSync(join(release, file));
assert.deepEqual(readdirSync(release).sort(), [...assets, sums].sort(), 'Unexpected release files. Package in a clean directory.');
assert.deepEqual(readAsset(picture), readFileSync('assets/figureview-logo.png'));
assert.deepEqual(readAsset(archive), readFileSync(join('dist', archive)));
const parts = unzipSync(readAsset(archive));
assert.deepEqual(Object.keys(parts).sort(), files.map(f => id + '/' + f).sort());
for (const file of files) {
  const bytes = readFileSync(file);
  assert.deepEqual(readAsset(file), bytes);
  assert.deepEqual(readFileSync(join('dist', id, file)), bytes);
  assert.deepEqual(Buffer.from(parts[id + '/' + file]), bytes);
}
assert.equal(readAsset(sums).toString(), assets.map(name =>
  createHash('sha256').update(readAsset(name)).digest('hex') + '  ' + name + '\n').join(''));
for (const folder of ['.', 'doc', 'assets']) {
  for (const name of readdirSync(folder).filter(n => n.endsWith('.md'))) {
    const page = join(folder, name);
    const source = text(page);
    for (const [, link] of source.matchAll(/(?:\]\(|(?:href|src)=")([^" )\n]+)/g)) {
      if (/^(?:https?:|#|mailto:)/.test(link)) continue;
      const target = resolve(dirname(page), link.split('#')[0]);
      assert.ok(!relative('.', target).startsWith('..') && existsSync(target), page + ' links to ' + link);
    }
  }
}
for (const page of ['README.md', 'README_CN.md']) {
  assert.ok(text(page).includes(`/releases/download/${version}/${archive}`), page + ' download link');
  assert.ok(text(page).includes('/releases/tag/' + version), page + ' tag link');
}
console.log(`Verified ${id} ${version}, manifest, release assets, ZIP content, checksums and documentation links.`);
