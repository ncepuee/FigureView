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
// Keep the separately distributed Windows exporter out of the plugin bundle.
for (const api of [/(?:require|import)\(["'](?:node:)?(?:fs(?:\/promises)?|child_process)["']\)/,
  /\.(?:getFiles|getMarkdownFiles|getAllLoadedFiles)\s*\(/, /\.clipboard\b/i,
  /powershell\.exe|ComObject|FigureView-Export\.ps1/i]) {
  assert.doesNotMatch(bundle, api, 'Plugin must stay independent of the exporter and avoid broad access.');
}
const release = 'dist/release';
const archive = `${id}-${version}.zip`;
const files = ['main.js', 'manifest.json', 'styles.css'];
const readAsset = file => readFileSync(file === archive ? join('dist', file) : join(release, file));
assert.deepEqual(readdirSync(release).sort(), [...files].sort(), 'Release must contain exactly the three plugin files.');
const parts = unzipSync(readAsset(archive));
const manual = [...files, 'LICENSE'];
assert.deepEqual(Object.keys(parts).sort(), manual.map(f => id + '/' + f).sort());
for (const file of manual) {
  const bytes = readFileSync(file);
  if (file !== 'LICENSE') assert.deepEqual(readAsset(file), bytes);
  assert.deepEqual(readFileSync(join('dist', id, file)), bytes);
  assert.deepEqual(Buffer.from(parts[id + '/' + file]), bytes);
}
assert.equal(text('dist/SHA256SUMS-' + version + '.txt'), [...files, archive].map(name =>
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
const repo = 'https://github.com/ncepuee/FigureView';
for (const page of ['README.md', 'README_CN.md']) {
  // A planned URL in a code sample is not an installation link.
  const readme = text(page).replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '');
  const links = Array.from(readme.matchAll(/(?:\]\(|href=")(https:\/\/[^"\s)]+)/g), match => match[1]);
  for (const file of files) {
    assert.ok(links.includes(repo + '/releases/download/' + version + '/' + file), page + ' missing download for ' + file);
  }
  assert.ok(links.includes(repo + '/releases/tag/' + version), page + ' release link');
  assert.ok(readme.includes('src="https://img.shields.io/badge/Release-v' + version + '-'), page + ' release badge');
  assert.ok(readme.includes('Agent used@' + version + '"') && readme.includes('Agent_used%40' + version + '-'), page + ' agent badge');
  assert.ok(readme.includes('https://img.shields.io/github/stars/ncepuee/FigureView?'), page + ' stars badge');
  for (const link of links.filter(link => link.startsWith(repo + '/releases/download/'))) {
    assert.ok(link.startsWith(repo + '/releases/download/' + version + '/'), page + ' stale download link');
  }
}
assert.ok(text('CHANGELOG.md').includes(repo + '/releases/tag/' + version + ')'), 'Missing release in changelog');
console.log(`Verified ${id} ${version}, manifest, release assets, ZIP content, checksums and documentation links.`);
