// This test-only plugin is copied into a temporary vault. It never ships in the ZIP.
const { Plugin, apiVersion, Platform } = require('obsidian');
const { join, dirname, basename } = require('node:path');
const { writeFileSync, readFileSync, renameSync } = require('node:fs');
const assert = require('node:assert/strict');
const wait = ms => new Promise(done => setTimeout(done, ms));
async function until(description, fn) {
  for (let i=0; i<100; i++) {
    const result = await fn();
    if (result) return result;
    await wait(120);
  }
  throw Error('Timed out waiting for ' + description);
}

module.exports = class DesktopCheck extends Plugin {
  onload() {
    const root = dirname(this.app.vault.adapter.getBasePath());
    if (!basename(root).startsWith('figureview-test-')) return;
    const report = { version:apiVersion, platform:process.platform, arch:process.arch, checks:[] };
    this.app.workspace.onLayoutReady(async () => {
      try {
        await this.exercise(report.checks);
        report.complete = true;
      } catch (e) {
        report.failure = String(e.stack || e).slice(0,900);
      }
      writeFileSync(join(root,'report.tmp'),JSON.stringify(report));
      renameSync(join(root,'report.tmp'),join(root,'report.json'));
      window.close();
    });
  }

  async exercise(checks) {
    const { workspace, vault } = this.app;
    const note = vault.getAbstractFileByPath('Check.md');
    const leaf = workspace.getLeaf(false);
    await leaf.openFile(note,{ state:{mode:'preview'} });
    const contents = () => leaf.view.containerEl.querySelectorAll('.fv-block');
    const find = name => Array.from(contents()).find(el => el.querySelector('.fv-title')?.textContent === name);
    const ready = el => el?.querySelector('img')?.naturalWidth > 0 && el.querySelector('.fv-status').textContent === 'Built-in preview';
    const has = async (el, word) => {
      if (!ready(el)) return false;
      const url = el.querySelector('img').src;
      assert.match(url,/^blob:/);
      return (await (await fetch(url)).text()).includes(word);
    };
    const slide = 'Demo & 组会.pptx';
    const drawing = 'Plan.vsdx';
    for (const [name,label] of [[slide,'Slide 1'],[drawing,'Page 1'],['Flow.drawio','Before']]) {
      await until('the embedded preview for ' + name, () => has(find(name), label));
      const edit = find(name).querySelector('.fv-edit');
      assert.equal(edit.disabled,false);
      if (!Platform.isWin || name === 'Flow.drawio') assert.equal(edit.title,'Open in default app');
      else assert.ok(edit.title.includes(name === slide ? 'PowerPoint' : 'Visio'));
      checks.push('Decoded embedded preview and edit control for ' + name);
    }
    if (Platform.isWin) {
      for (const [selector, expected] of [['.fv-edit','Open once'],['.fv-office','Enable for this vault']]) {
        find(slide).querySelector(selector).click();
        const consent = await until('Office prompt',()=>document.querySelector('.fv-consent'));
        assert.equal(consent.querySelector('.mod-cta').textContent,expected);
        consent.querySelector('button:not(.mod-cta)').click();
        await until('dismissed consent',()=>!document.querySelector('.fv-consent'));
        assert.ok(ready(find(slide)));
      }
      checks.push('Kept automatic Office off after migration and cancelled both prompts');
    }
    for (const [name,label] of [[slide,'Slide 2'],[drawing,'Page 2']]) {
      const block = find(name);
      const pages = block.querySelector('select');
      assert.equal(pages.options.length,2);
      pages.selectedIndex = 1;
      pages.dispatchEvent(new Event('change'));
      await until('a different page in ' + name, () => has(block,label));
      checks.push('Changed page in ' + name);
    }
    const flow = find('Flow.drawio');
    flow.querySelector('.fv-controls button:last-child').click();
    assert.equal(flow.querySelector('.fv-percent').textContent,'125%');
    flow.querySelector('button[title="Save current view in note"]').click();
    await until('pinned zoom', async () => (await vault.read(note)).includes('zoom=125'));
    checks.push('Pinned zoom in Markdown');
    const file = vault.getAbstractFileByPath('Flow.drawio');
    await vault.modify(file,(await vault.read(file)).replace('Before','After'));
    await until('a fresh image after saving', () => has(find('Flow.drawio'),'After'));
    checks.push('Updated the rendered image after a save');
    await this.app.fileManager.renameFile(file, 'New flow.drawio');
    await until('updated link',async () => (await vault.read(note)).includes('file=New flow.drawio'));
    checks.push('Tracked an attachment rename');
    const unopened = vault.getAbstractFileByPath('Unopened.md');
    const other = vault.getAbstractFileByPath('Unrelated.md');
    await until('unopened reference',async () => (await vault.read(unopened)).includes('file=New flow.drawio'));
    assert.equal((await vault.read(other)).trim(),'file=Flow.drawio');
    await vault.modify(other, '~~~fig-view\nfile=New flow.drawio\n~~~\n');
    await vault.modify(unopened,'Plain text file=New flow.drawio');
    await this.app.fileManager.renameFile(file,'Final flow.drawio');
    await until('changed references', async () => (await vault.read(other)).includes('file=Final flow.drawio'));
    assert.equal(await vault.read(unopened),'Plain text file=New flow.drawio');
    checks.push('Updated changed and unopened references without rewriting prose');
    for (const name of [slide,drawing]) {
      const tab = workspace.getLeaf('tab');
      await tab.openFile(vault.getAbstractFileByPath(name));
      assert.equal(tab.view.getViewType(), 'fig-view-document');
      await until('tab ' + name, () => ready(tab.view.containerEl.querySelector('.fv-tab')));
      checks.push('Opened dedicated file tab for ' + name);
      const source = vault.getAbstractFileByPath(name);
      const update = readFileSync(join(dirname(vault.adapter.getBasePath()), name));
      const label = name === slide ? 'Revised slide' : 'Revised drawing';
      await vault.modifyBinary(source, new Uint8Array(update).buffer);
      await until('reloaded file ' + name, () => has(tab.view.containerEl.querySelector('.fv-tab'),label));
      checks.push('Rendered saved changes in ' + name);
    }
  }
};
