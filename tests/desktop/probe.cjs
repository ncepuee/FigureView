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
        if (process.env.FIGUREVIEW_TEST_KEY) await this.office(report.checks);
        else await this.exercise(report.checks);
        report.complete = true;
      } catch (e) {
        report.failure = String(e.stack || e).slice(0,900);
      }
      writeFileSync(join(root,'report.tmp'),JSON.stringify(report));
      renameSync(join(root,'report.tmp'),join(root,'report.json'));
      window.close();
    });
  }

  async office(checks) {
    const { vault, workspace, commands } = this.app;
    const leaf = workspace.getLeaf(false);
    await leaf.openFile(vault.getAbstractFileByPath('Memory.md'), { state:{mode:'preview'} });
    const find = name => [...leaf.view.containerEl.querySelectorAll('.markdown-preview-view .fv-block')]
      .find(el => el.querySelector('.fv-title').textContent === name);
    const names = ['Native.vsdx','Native.pptx'];
    const builtIn = () => names.every(n => find(n)?.querySelector('.fv-status')?.textContent === 'Built-in preview');
    await until('initial built-in fallback',builtIn);
    checks.push('Before connection both previews use built-in rendering');
    commands.executeCommandById('fig-view:connect-office');
    const field = await until('pairing dialog',()=>document.querySelector('.fv-field'));
    field.value=process.env.FIGUREVIEW_TEST_KEY;
    delete process.env.FIGUREVIEW_TEST_KEY;
    field.form.requestSubmit();
    await until('session established',()=>!field.isConnected);
    const fingerprint = async (name,previous) => {
      const el = find(name), img=el.querySelector('img');
      if (el.querySelector('.fv-status').textContent !== 'Native preview' || !img.naturalWidth) return;
      assert.equal(el.querySelector('.fv-caption').textContent,'Sample');
      assert.match(img.src,/^blob:/);
      const bytes = await (await fetch(img.src)).arrayBuffer();
      const hash = require('node:crypto').createHash('sha256').update(new Uint8Array(bytes)).digest('hex');
      return hash !== previous && hash;
    };
    for (const name of names) {
      const first=await until('native '+name,()=>fingerprint(name));
      const pages=find(name).querySelector('.fv-pages');
      pages.selectedIndex=1;
      pages.dispatchEvent(new Event('change'));
      const second=await until('native second '+name,()=>fingerprint(name,first));
      checks.push('Native Office rendered two distinct pages of '+name);
      const revised=readFileSync(join(dirname(vault.adapter.getBasePath()),name));
      await vault.modifyBinary(vault.getAbstractFileByPath(name),new Uint8Array(revised).buffer);
      await until('native refresh '+name,async()=>await fingerprint(name,second)===first);
      checks.push('Saving changed content refreshes the selected page in '+name);
    }
    commands.executeCommandById('fig-view:disconnect-office');
    await until('built-in fallback on disconnect',builtIn);
    assert.equal(vault.getAbstractFileByPath('FigureView Previews'),null);
    checks.push('Fallback after disconnect and no FigureView Previews folder');
  }

  async exercise(checks) {
    const { workspace, vault } = this.app;
    const note = vault.getAbstractFileByPath('Check.md');
    const leaf = workspace.getLeaf(false);
    await leaf.openFile(note,{ state:{mode:'preview'} });
    // The hidden editor can retain stale widgets while reading view is active.
    const contents = () => leaf.view.containerEl.querySelectorAll('.markdown-preview-view .fv-block');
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
    // Verify the click and full path without launching a file manager in CI.
    const owner = this.app.plugins.plugins['fig-view'];
    const checkFolder = (widget, name, editable = true) => {
      const folder = widget.querySelector('.fv-heading > :first-child');
      assert.ok(folder.matches('button.fv-reveal') && folder.querySelector('svg'));
      assert.equal(folder.disabled,false);
      assert.equal(folder.title,'Show original in folder · ' + name);
      assert.equal(folder.getAttribute('aria-label'),folder.title);
      const tree = folder.nextElementSibling;
      assert.ok(tree.matches('button.fv-locate') && tree.querySelector('svg'));
      assert.equal(tree.disabled,false);
      assert.equal(tree.title,'Reveal original in the file explorer · ' + name);
      const swap = widget.querySelector('.fv-swap');
      assert.equal(!!swap,editable);
      if (editable) {
        assert.ok(swap.querySelector('svg'));
        assert.equal(swap.title,'Change file');
      }
      const actual = owner.reveal;
      const calls = [];
      try {
        owner.reveal = file => calls.push(owner.originalPath(file));
        folder.click();
      } finally { owner.reveal = actual; }
      assert.deepEqual(calls,[join(vault.adapter.getBasePath(),name)]);
      assert.equal(document.querySelector('input.fv-path'), null);
    };
    for (const [name,label] of [[slide,'Slide 1'],[drawing,'Page 1'],['Flow.drawio','Before']]) {
      await until('the embedded preview for ' + name, () => has(find(name), label));
      checkFolder(find(name),name);
      const edit = find(name).querySelector('.fv-edit');
      assert.equal(edit.disabled,false);
      assert.equal(edit.title,'Open in default app');
      assert.equal(find(name).querySelector('.fv-office'),null);
      checks.push('Decoded embedded preview and edit control for ' + name);
    }
    checks.push('Folder selects the original path independently of change-file and edit actions');
    const treeShows = name => {
      const leaf = workspace.getLeavesOfType('file-explorer')[0];
      return leaf?.view.containerEl.querySelector('.nav-file-title[data-path="' + CSS.escape(name) + '"].has-focus');
    };
    const originalNote = await vault.read(note);
    find(slide).querySelector('.fv-locate').click();
    await until('PowerPoint highlighted in Files',()=>treeShows(slide));
    assert.equal(workspace.getActiveFile(),note);
    assert.equal(await vault.read(note),originalNote);
    checks.push('Highlighted a PPTX in Files without leaving or changing the active note');
    find(drawing).querySelector('button[title="Expand preview"]').click();
    const zoom = await until('large preview',()=>document.querySelector('.fv-modal .fv-locate:not(:disabled)'));
    zoom.click();
    await until('Visio highlighted and large preview dismissed',()=>!zoom.isConnected && treeShows(drawing));
    assert.equal(workspace.getActiveFile(),note);
    checks.push('Located a Visio file from the expanded preview and returned to the note');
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
    const field = async (button, value) => {
      button.click();
      const input = await until('edit field', () => document.querySelector('.fv-field'));
      input.value = value;
      input.form.requestSubmit();
      return input;
    };
    await until('ready for caption', () => ready(find(drawing)));
    const caption = '图 2 | 控制器 <em>纯文本</em>';
    await field(find(drawing).querySelector('.fv-caption-edit'), caption);
    await until('caption text', () => find(drawing)?.querySelector('.fv-caption')?.textContent === caption);
    assert.equal(find(drawing).querySelector('.fv-caption em'), null);
    assert.equal(find(slide).querySelector('.fv-caption'), null);
    assert.ok((await vault.read(note)).includes('caption=图 2 %7C'));
    checks.push('Saved a per-embed caption as plain text');
    find(drawing).querySelector('.fv-caption').click();
    const single = await until('single caption editor', () => document.querySelector('.fv-field'));
    for (const description of ['幅值。','相位。']) {
      single.form.querySelector('.fv-insert-marker').click();
      single.value += description;
      single.dispatchEvent(new Event('input'));
    }
    const combined = caption + ' (a) 幅值。 (b) 相位。';
    assert.equal(single.form.querySelector('.fv-caption-preview').textContent,combined);
    single.form.requestSubmit();
    await until('caption with both labels', () => !single.isConnected &&
      find(drawing)?.querySelector('.fv-caption')?.textContent === combined);
    assert.equal(leaf.view.containerEl.querySelector('.markdown-preview-view .fv-group'), null);
    checks.push('Appended (a) and (b) within one caption without duplicating a drawing');
    await field(find(drawing).querySelector('.fv-caption'), '');
    await until('cleared caption', async () => !(await vault.read(note)).includes('caption=') &&
      ready(find(drawing)) && !find(drawing).querySelector('.fv-caption'));
    checks.push('Removed the caption without changing the figure');
    const collision = await vault.createBinary('Taken.vsdx',await vault.readBinary(vault.getAbstractFileByPath(drawing)));
    const blocked = await field(find(drawing).querySelector('.fv-title'), 'Taken');
    await until('name collision', () => blocked.form.querySelector('[role="alert"]').textContent);
    assert.equal(vault.getAbstractFileByPath('Taken.vsdx'),collision);
    assert.ok(vault.getAbstractFileByPath(drawing));
    blocked.form.querySelector('.fv-dismiss').click();
    await until('dismissed rename', () => !blocked.isConnected);
    checks.push('Rejected a name collision');
    for (const [from, to] of [[drawing,'图稿 2.vsdx'],['图稿 2.vsdx',drawing]]) {
      await until('before rename ' + from, () => ready(find(from)));
      await field(find(from).querySelector('.fv-title'), to.slice(0,-5));
      await until('renamed figure ' + to, async () => !!vault.getAbstractFileByPath(to) &&
        (await vault.read(note)).includes('file='+to) && ready(find(to)));
      checkFolder(find(to),to);
    }
    checks.push('Renamed an original from its title and followed the embed in both directions');
    const original = await vault.read(note);
    const total = '图 4 频率响应';
    const groupedNote = await vault.create('Subfigures.md', [
      '~~~fig-view', 'file=' + drawing + '|height=170|caption=' + total, '~~~', ''
    ].join('\n'));
    await leaf.openFile(groupedNote,{ state:{mode:'preview'} });
    const group = () => leaf.view.containerEl.querySelector('.markdown-preview-view .fv-group');
    const groupTitle = () => group()?.querySelector('.fv-group-caption');
    const captions = selector => Array.from(group()?.querySelectorAll(selector) ?? [], el => el.textContent.trim());
    await until('initial caption before grouping', () => ready(find(drawing)) &&
      find(drawing).querySelector('.fv-caption')?.textContent === total);
    find(drawing).querySelector('.fv-add-subfigure').click();
    const secondFile = await until('choose second file', () => document.querySelector('input.fv-path:not(.fv-field)'));
    secondFile.value = slide;
    secondFile.form.requestSubmit();
    await until('two grouped previews', () => !secondFile.isConnected && groupTitle()?.textContent === total + '。' &&
      ready(find(drawing)) && ready(find(slide)));
    checkFolder(find(drawing),drawing);
    checkFolder(find(slide),slide);
    assert.deepEqual(captions('.fv-caption'), ['(a)', '(b)']);
    const groupLines = async () => (await vault.read(groupedNote)).split(/\r?\n/);
    const initialLines = await groupLines();
    assert.equal(initialLines.filter(row => row === 'group-caption=' + total).length, 1);
    assert.ok(initialLines.includes('file=' + drawing + '|height=170'));
    checks.push('Added a second file and promoted the original caption to the group');

    for (const [name, value, label] of [[drawing, '幅值', '(a) 幅值。'], [slide, '相位', '(b) 相位。']]) {
      const input = await field(find(name).querySelector('.fv-caption'), value);
      await until('subcaption ' + value, () => !input.isConnected && captions('.fv-sub-caption').includes(label));
    }
    assert.deepEqual(captions('.fv-caption'), ['(a)', '(b)']);
    assert.deepEqual(captions('.fv-sub-caption'), ['(a) 幅值。', '(b) 相位。']);
    assert.equal(groupTitle().textContent, total + '。');
    assert.equal(group().querySelector('.fv-caption-text').textContent, total + '。 (a) 幅值。 (b) 相位。');
    assert.ok(group().querySelector('.fv-group-grid').compareDocumentPosition(groupTitle()) & Node.DOCUMENT_POSITION_FOLLOWING);
    const subLines = (await groupLines()).filter(row => row.startsWith('file='));
    assert.equal(subLines.length, 2);
    assert.ok(subLines[0].split('|').includes('caption=幅值'));
    assert.ok(subLines[1].split('|').includes('caption=相位'));
    checks.push('Rendered labels and punctuation separately from the stored subcaptions');

    const revisedTotal = '图 5 开环响应';
    const totalInput = await field(groupTitle(), revisedTotal);
    await until('updated group caption', () => !totalInput.isConnected && groupTitle()?.textContent === revisedTotal + '。');
    const detail = group().querySelectorAll('.fv-sub-caption')[1];
    detail.click();
    const subInput = await until('edit subcaption from footer', () => document.querySelector('.fv-field'));
    assert.equal(subInput.value, '相位');
    subInput.value = '相角';
    subInput.form.requestSubmit();
    await until('updated second subcaption', () => !subInput.isConnected && captions('.fv-sub-caption')[1] === '(b) 相角。');
    assert.equal(groupTitle().textContent, revisedTotal + '。');
    assert.equal(group().querySelector('.fv-caption-text').textContent, revisedTotal + '。 (a) 幅值。 (b) 相角。');
    assert.deepEqual(captions('.fv-caption'), ['(a)', '(b)']);
    assert.deepEqual(captions('.fv-sub-caption'), ['(a) 幅值。', '(b) 相角。']);
    const revisedLines = await groupLines();
    assert.deepEqual(revisedLines.filter(row => row.startsWith('group-caption=')), ['group-caption=' + revisedTotal]);
    assert.deepEqual(revisedLines.filter(row => row.startsWith('file=')), [subLines[0], subLines[1].replace('caption=相位', 'caption=相角')]);
    assert.equal(await vault.read(note), original);
    checks.push('Edited the group caption and one footer subcaption independently');
    const missingNote = await vault.create('Missing.md','~~~fig-view\nfile=Missing.vsdx\n~~~\n');
    await leaf.openFile(missingNote,{state:{mode:'preview'}});
    const missing = await until('missing file controls',()=>find('Missing.vsdx'));
    assert.equal(missing.querySelector('.fv-reveal').disabled,true);
    assert.equal(missing.querySelector('.fv-locate').disabled,true);
    assert.equal(missing.querySelector('.fv-swap').disabled,false);
    checks.push('Missing original disables reveal and keeps change-file available');
    assert.equal(vault.getAbstractFileByPath('FigureView Previews'),null);
    checks.push('No preview directory created during normal use');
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
      checkFolder(tab.view.containerEl.querySelector('.fv-tab'),name,false);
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
