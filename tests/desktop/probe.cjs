// This test-only plugin is copied into a temporary vault. It never ships in the ZIP.
const { Plugin, apiVersion } = require('obsidian');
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
      assert.equal(edit.title,'Open in default app');
      assert.equal(find(name).querySelector('.fv-office'),null);
      checks.push('Decoded embedded preview and edit control for ' + name);
    }
    find(drawing).querySelector('button[title="Show block"]').click();
    const area=await until('selected snippet',()=>document.querySelector('textarea.fv-snippet'));
    assert.ok(area.readOnly && area.value.includes('file=Plan.vsdx'));
    assert.equal(area.selectionEnd-area.selectionStart,area.value.length);
    area.closest('.modal').querySelector('.fv-dismiss').click();
    await until('dismissed block',()=>!area.isConnected);
    checks.push('Displayed the selected code block for manual copying');
    find(drawing).querySelector('button[title="Change file"]').click();
    const pathBox=await until('input',()=>document.querySelector('input.fv-path'));
    pathBox.value='../Bad.pptx';
    pathBox.form.requestSubmit();
    assert.ok(pathBox.isConnected);
    pathBox.form.querySelector('.fv-dismiss').click();
    await until('cancelled path',()=>!pathBox.isConnected);
    checks.push('Rejected an invalid path in the targeted attachment dialog');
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
    assert.equal((await vault.read(other)).trim(),'file=Flow.drawio');
    assert.ok((await vault.read(unopened)).includes('file=Flow.drawio'));
    await this.app.fileManager.renameFile(file,'Final flow.drawio');
    await until('continued tracking',async () => (await vault.read(note)).includes('file=Final flow.drawio'));
    assert.ok((await vault.read(unopened)).includes('file=Flow.drawio'));
    checks.push('Updated only viewed figure notes across repeated moves');
    const imageRoot='FigureView Previews';
    await vault.createFolder(imageRoot);
    const canvas=document.createElement('canvas');
    canvas.width=17; canvas.height=11;
    canvas.getContext('2d').fillRect(0,0,17,11);
    const png=await (await fetch(canvas.toDataURL('image/png'))).arrayBuffer();
    for (const name of [slide,drawing]) {
      const tab = workspace.getLeaf('tab');
      await tab.openFile(vault.getAbstractFileByPath(name));
      assert.equal(tab.view.getViewType(), 'fig-view-document');
      await until('tab ' + name, () => ready(tab.view.containerEl.querySelector('.fv-tab')));
      checks.push('Opened dedicated file tab for ' + name);
      const source = vault.getAbstractFileByPath(name);
      const hash=require('node:crypto').createHash('sha256').update(new Uint8Array(await vault.readBinary(source))).digest('hex');
      const folder=imageRoot+'/'+hash;
      await vault.createFolder(folder);
      const fileName=name===slide?'p-1.png':'v-0.png';
      const native=()=>{const el=tab.view.containerEl.querySelector('.fv-tab');return el.querySelector('img').naturalWidth===17&&el.querySelector('.fv-status').textContent==='Native preview';};
      await vault.createBinary(folder+'/'+fileName,png);
      await until('new vault image for '+name,native);
      checks.push('Loaded a matching exported page for '+name);
      const update = readFileSync(join(dirname(vault.adapter.getBasePath()), name));
      const label = name === slide ? 'Revised slide' : 'Revised drawing';
      await vault.modifyBinary(source, new Uint8Array(update).buffer);
      await until('reloaded file ' + name, () => has(tab.view.containerEl.querySelector('.fv-tab'),label));
      checks.push('Rendered saved changes in ' + name);
    }
  }
};
