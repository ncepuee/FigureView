// Use a brand-new profile and synthetic data. Never attach to an existing Obsidian vault.
import { randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as pause } from 'node:timers/promises';
import { ClassicLevel } from 'classic-level';
import { strToU8, unzipSync, zipSync } from 'fflate';

const bin = process.argv[2];
if (!bin || !existsSync(bin)) throw Error('Provide an Obsidian executable for the test.');
const root = realpathSync(mkdtempSync(join(tmpdir(), 'figureview-test-')));
const profile = join(root, 'profile');
const vault = join(root, 'Test vault');
const settings = join(vault, '.obsidian');
const plugins = join(settings, 'plugins');
const probe = join(plugins, 'figureview-test');
const id = randomBytes(8).toString('hex');
const save = (path, value) => writeFileSync(path, JSON.stringify(value));
for (const path of [profile, probe, join(plugins, 'fig-view')]) mkdirSync(path, {recursive:true});
const version = JSON.parse(readFileSync('manifest.json','utf8')).version;
const zip = unzipSync(readFileSync(`dist/fig-view-${version}.zip`));
for (const name of ['main.js', 'manifest.json', 'styles.css', 'LICENSE']) {
  const key = 'fig-view/' + name;
  writeFileSync(join(plugins,key), zip[key]);
}
save(join(probe,'manifest.json'), {
  id: 'figureview-test', name:'FigureView QA', version:'1.0.0', minAppVersion:'1.8.7',
  isDesktopOnly:true, author:'ncepuee', description:'Exercise the test vault.'
});
copyFileSync('tests/desktop/probe.cjs',join(probe,'main.js'));
save(join(settings,'community-plugins.json'), ['fig-view','figureview-test']);
save(join(settings,'app.json'), { defaultViewMode:'preview', showUnsupportedFiles:true });
save(join(plugins,'fig-view','data.json'), { locale:'en', office:true, allowOfficePreviews:true });
save(join(profile,'obsidian.json'), {updateDisabled:true, vaults:{[id]:{path:vault,ts:Date.now(),open:true}}});

// Test profile preferences are isolated to the random ID above.
const db = new ClassicLevel(join(profile,'Local Storage','leveldb'));
const pref = (key, value) => db.put('_app://obsidian.md\x00\x01' + key, '\x01' + value);
await pref('most-recently-installed-version', '1.15.1');
await pref('enable-plugin-' + id, 'true');
await db.close();

function createSample(name, contents) {
  const parts = Object.fromEntries(Object.entries(contents).map(([k,v]) => [k, strToU8(v)]));
  writeFileSync(join(vault, name), zipSync(parts));
  const revised = Object.fromEntries(Object.entries(contents).map(([k,v]) => [k, strToU8(
    v.replace('Slide 1','Revised slide').replace('Page 1','Revised drawing'))]));
  writeFileSync(join(root, name), zipSync(revised));
}
const pageNames = ['A', 'B'];
const links = '<Relationships><Relationship Id="A" Target="one.xml"/><Relationship Id="B" Target="two.xml"/></Relationships>';
const slide = text => `<sld><sp><p><t>${text}</t></p></sp></sld>`;
const shape = text => `<PageContents><Shape><Cell N="Width" V="3"/><Cell N="Height" V="1"/><Text>${text}</Text></Shape></PageContents>`;
createSample('Demo & 组会.pptx', {
  'ppt/presentation.xml': `<presentation xmlns:r="urn:rel"><sldIdLst>${pageNames.map(n=>'<sldId r:id="'+n+'"/>').join('')}</sldIdLst></presentation>`,
  'ppt/_rels/presentation.xml.rels': links,
  'ppt/one.xml': slide('Slide 1'), 'ppt/two.xml': slide('Slide 2')
});
createSample('Plan.vsdx', {
  'visio/pages/pages.xml': '<Pages xmlns:r="urn:rel"><Page Name="Top" ID="0"><Rel r:id="A"/></Page><Page Name="Detail" ID="7"><Rel r:id="B"/></Page></Pages>',
  'visio/pages/_rels/pages.xml.rels': links,
  'visio/pages/one.xml': shape('Page 1'), 'visio/pages/two.xml': shape('Page 2')
});
writeFileSync(join(vault,'Flow.drawio'), '<mxGraphModel><mxCell id="cell" vertex="1" value="Before"><mxGeometry width="120" height="48"/></mxCell></mxGraphModel>');
writeFileSync(join(vault,'Check.md'), ['Demo & 组会.pptx','Plan.vsdx','Flow.drawio'].map(name =>
  '```fig-view\nfile=' + name + '|height=170\n```').join('\n\n'));
writeFileSync(join(vault, 'Unopened.md'), '~~~fig-view\nfile=Flow.drawio\n~~~\n');
writeFileSync(join(vault, 'Unrelated.md'), 'file=Flow.drawio\n');
const report = join(root,'report.json');
const app = spawn(bin, ['--user-data-dir='+profile,'--disable-gpu'], {
  stdio:['ignore','ignore','pipe'], windowsHide:true
});
let messages = '';
app.stderr.on('data', chunk => { messages = (messages + chunk).slice(-1200); });
try {
  for (let i=0; i<180; i++) {
    if (existsSync(report)) {
      const result = JSON.parse(readFileSync(report,'utf8'));
      console.log(JSON.stringify(result,null,2));
      if (!result.complete || result.platform !== process.platform || (process.env.GITHUB_ACTIONS && result.version !== '1.15.1')) {
        throw Error('Obsidian did not complete the integration test.');
      }
      break;
    }
    if (app.exitCode !== null || i === 179) {
      throw Error(`${basename(bin)} stopped or timed out. ${messages}`);
    }
    await pause(500);
  }
} finally {
  await pause(1500);
  if (app.exitCode === null) app.kill();
}
