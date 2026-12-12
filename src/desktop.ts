import {
  addIcon, removeIcon, FileSystemAdapter, FileView, Modal, Notice,
  Plugin, PluginSettingTab, Setting, TFile, TFolder, type WorkspaceLeaf, type SettingDefinitionControl, requireApiVersion
} from 'obsidian';
import { shell } from 'electron';
import { editorPath } from './fileSafety';
import { BlockDialog, PathDialog } from './dialogs';
import { ReferenceIndex } from './references';
import { followMove, formatOf, formats, language, parseFigure, replaceFigure, snippet, withinVault, type Figure } from './notation';
import { chinese, labels } from './options';
import { preferences, type Preferences } from './preferences';
import { RenderSession, checkImage, maxImage, previewPath, previewRoot } from './session';
import { Surface } from './surface';
import icon from '../assets/figureview-icon.svg';

const viewKey = 'fig-view-document';
const iconKey = 'fig-view-mark';

class DocumentTab extends FileView {
  private display?: Surface;
  constructor(leaf: WorkspaceLeaf, private readonly owner: FigureView) {
    super(leaf);
    this.navigation = true;
  }
  getViewType() { return viewKey; }
  getIcon() { return this.file?.extension === 'pptx' ? 'presentation' : iconKey; }
  getDisplayText() { return this.file?.name ?? 'Figure View'; }
  async onLoadFile(file: TFile) {
    this.clear();
    this.display = this.addChild(new Surface(this.contentEl, this.owner, parseFigure('file=' + file.path), file.path, 'tab'));
  }
  async onUnloadFile() { this.clear(); }
  private clear() {
    if (this.display) this.removeChild(this.display);
    this.display = undefined;
  }
}

class Focus extends Modal {
  private panel?: Surface;
  constructor(private readonly owner: FigureView, private readonly state: Figure, private readonly note: string) {
    super(owner.app);
  }
  onOpen() {
    this.modalEl.addClass('fv-dialog');
    this.panel = new Surface(this.contentEl, this.owner, this.state, this.note, 'modal');
    this.panel.load();
  }
  onClose() {
    this.panel?.unload();
    this.owner.expanded.delete(this);
    this.contentEl.empty();
  }
}

class OptionsTab extends PluginSettingTab {
  constructor(private readonly owner: FigureView) { super(owner.app, owner); }
  getSettingDefinitions(): SettingDefinitionControl<keyof Preferences>[] {
    const zh = chinese(this.owner.settings);
    const items: SettingDefinitionControl<keyof Preferences>[] = [{
      name: zh ? '界面语言' : 'Language',
      control: { type: 'dropdown', key: 'locale', defaultValue: 'auto',
        options: { auto: zh ? '跟随系统' : 'Automatic', en: 'English', zh: '简体中文' } }
    }];
    const flag = (key: Exclude<keyof Preferences, 'locale'>, name: string, desc: string) => {
      items.push({ name, desc, control: { type: 'toggle', key, defaultValue: true } });
    };
    flag('usePageImages', zh ? '优先显示库内 Office 原生页图' : 'Prefer Office page images in the vault',
      zh ? '显示与当前附件匹配的 Visio 和 PowerPoint 导出图。需要单独运行 Windows 导出工具。' :
        'Use matching Visio and PowerPoint images created by the separate Windows exporter.');
    flag('follow', zh ? '跟踪已预览笔记中的附件路径' : 'Track paths in viewed notes',
      zh ? '移动附件时，只更新本次会话中已预览过图纸的笔记。' :
        'Update matching paths only in notes that displayed figures during this session.');
    const hint = zh ? '控制文件列表中的独立预览标签页，重载插件后生效。' : 'Open attachments in a preview tab. Reload the plugin to apply.';
    flag('diagrams', 'Visio (.vsdx)', hint);
    flag('slides', 'PowerPoint (.pptx)', hint);
    flag('flowcharts', 'Draw.io (.drawio)', hint);
    return items;
  }

  async setControlValue(key: string, value: unknown) {
    await this.owner.changeSetting(key, value);
    if (key === 'locale') {
      if (requireApiVersion('1.13.0')) this.update();
      else this.renderLegacy();
    }
  }

  // Only hosts older than 1.13 call this fallback.
  display() { this.renderLegacy(); }

  private renderLegacy() {
    this.containerEl.empty();
    for (const item of this.getSettingDefinitions()) {
      const field = new Setting(this.containerEl).setName(item.name);
      if (item.desc) field.setDesc(item.desc);
      const c = item.control;
      const value = this.owner.settings[c.key];
      if (c.type === 'dropdown') {
        field.addDropdown(d => d.addOptions(c.options).setValue(String(value))
          .onChange(v => this.setControlValue(c.key, v)));
      } else {
        field.addToggle(t => t.setValue(value === true).onChange(v => this.setControlValue(c.key, v)));
      }
    }
  }
}

export default class FigureView extends Plugin {
  settings = preferences(null);
  renders!: RenderSession;
  readonly surfaces = new Set<Surface>();
  readonly expanded = new Set<Focus>();
  private writes = Promise.resolve();
  private references = new ReferenceIndex<TFile>();
  private running = false;

  async onload() {
    this.running = true;
    this.settings = preferences(await this.loadData());
    this.renders = new RenderSession(async (file, page) => {
      const image = this.app.vault.getAbstractFileByPath(previewPath(file, page));
      if (!(image instanceof TFile) || image.stat.size > maxImage) throw new Error('Page not available.');
      const bytes = Buffer.from(await this.app.vault.readBinary(image));
      checkImage(bytes);
      return bytes;
    });
    const ui = labels(this.settings);
    const symbol = icon.match(/<path\b[^>]*\/>/)?.[0];
    if (symbol) {
      addIcon(iconKey, symbol);
      this.register(() => removeIcon(iconKey));
    }
    this.addSettingTab(new OptionsTab(this));
    this.addCommand({ id: 'insert', name: ui.insert, icon: iconKey,
      editorCallback: editor => this.choose(file => {
        editor.replaceSelection(snippet(parseFigure('file=' + file.path)) + '\n');
      }) });
    this.registerView(viewKey, leaf => new DocumentTab(leaf, this));
    const enabled = { pptx: this.settings.slides, vsdx: this.settings.diagrams, drawio: this.settings.flowcharts };
    for (const ext of formats) {
      if (!enabled[ext]) continue;
      try { this.registerExtensions([ext], viewKey); }
      catch {
        new Notice(chinese(this.settings) ? '其他插件已接管 .' + ext + '，仍可用代码块预览。' :
          'Another viewer handles .' + ext + '. Embedded previews remain available.');
      }
    }
    this.registerMarkdownCodeBlockProcessor(language, (source, container, context) => {
      const state = parseFigure(source);
      const origin = this.app.vault.getAbstractFileByPath(context.sourcePath);
      if (origin instanceof TFile && origin.extension === 'md' && this.settings.follow) this.references.observe(origin);
      const write = async (replacement: Figure) => {
        const note = this.app.vault.getAbstractFileByPath(context.sourcePath);
        if (!(note instanceof TFile) || note.extension !== 'md') throw new Error('Note unavailable.');
        const at = context.getSectionInfo(container)?.lineStart;
        let done = false;
        await this.app.vault.process(note, text => {
          const next = replaceFigure(text, at, source, replacement);
          done = next !== text;
          return next;
        });
        if (done) new Notice(ui.saved);
        else new Notice(ui.changed);
      };
      if (state.file) {
        context.addChild(new Surface(container, this, state, context.sourcePath, 'block', write));
      } else {
        const button = container.createEl('button', { text: ui.choose, cls: 'fv-choose' });
        button.onclick = () => this.choose(file => {
          void write({ ...state, file: file.path }).catch(() => new Notice(ui.changed));
        });
      }
    });
    this.registerEvent(this.app.workspace.on('file-menu', (menu, file) => {
      if (file instanceof TFile && formatOf(file.path) && withinVault(file.path)) {
        menu.addItem(item => item.setTitle(ui.external).setIcon('pencil').onClick(() => this.edit(file)));
        menu.addItem(item => item.setTitle(ui.copy).setIcon('file-code').onClick(() =>
          this.showBlock(snippet(parseFigure('file=' + file.path)))));
      }
    }));
    const pageChanged = (path: string) => {
      if (!path.startsWith(previewRoot) || !path.endsWith('.png')) return;
      this.renders.invalidate(path);
      for (const output of this.surfaces) output.pageChanged(path);
    };
    const update = (file: unknown) => {
      if (!(file instanceof TFile)) return;
      if (formatOf(file.path)) this.refresh(file);
      else pageChanged(file.path);
    };
    const track = (file: unknown) => {
      update(file);
      if (this.settings.follow && file instanceof TFile && file.extension === 'md') this.references.invalidate(file);
    };
    this.registerEvent(this.app.vault.on('modify', track));
    this.app.workspace.onLayoutReady(() => {
      if (this.running) this.registerEvent(this.app.vault.on('create', track));
    });
    this.registerEvent(this.app.vault.on('delete', file => {
      update(file);
      if (file instanceof TFile) this.references.forget(file);
    }));
    this.registerEvent(this.app.vault.on('rename', (file, old) => {
      if (file instanceof TFile) {
        if (this.settings.follow && file.extension === 'md') this.references.invalidate(file);
        else if (old.endsWith('.md')) this.references.forget(file);
        pageChanged(old);
        pageChanged(file.path);
        if (!formatOf(old) && !formatOf(file.path)) return;
      }
      if (file instanceof TFile) this.refresh(file, old);
      if (file instanceof TFolder) this.refresh();
      if (this.settings.follow && old && old !== file.path) {
        const path = file.path, index = this.references;
        this.writes = this.writes.then(() => this.moveLinks(index, old, path)).catch(() => { new Notice(ui.failed); });
      }
    }));
  }

  onunload() {
    this.running = false;
    this.references = new ReferenceIndex();
    for (const window of this.expanded) window.close();
    for (const surface of this.surfaces) surface.unload();
    this.renders.dispose();
  }

  async changeSetting(key: string, value: unknown) {
    if (!this.running) return;
    const next = preferences({ ...this.settings, [key]: value });
    this.settings = next;
    if (key === 'follow' && !next.follow) this.references = new ReferenceIndex();
    if (key === 'follow' && next.follow) {
      for (const output of this.surfaces) {
        const note = this.app.vault.getAbstractFileByPath(output.sourcePath);
        if (note instanceof TFile && note.extension === 'md') this.references.observe(note);
      }
    }
    if (key === 'usePageImages') this.refresh();
    await this.saveData(next);
  }

  private async moveLinks(index: ReferenceIndex<TFile>, before: string, after: string) {
    const { vault } = this.app;
    const active = () => this.running && this.settings.follow && index === this.references;
    const exists = (note: TFile) => note.extension === 'md' && vault.getAbstractFileByPath(note.path) === note;
    if (!active()) return;
    let failed = false;
    for (const note of index.pending()) {
      if (!active()) return;
      if (!exists(note)) { index.forget(note); continue; }
      try {
        const data = await vault.cachedRead(note);
        if (exists(note)) index.update(note, data);
      } catch { if (exists(note)) failed = true; }
    }
    for (const note of index.targets(before)) {
      if (!active()) return;
      if (!exists(note)) { index.forget(note); continue; }
      try {
        // Always match against the latest text inside the atomic write.
        const written = await vault.process(note, text => active() ? followMove(text, before, after) : text);
        if (exists(note)) index.update(note, written);
      } catch {
        if (exists(note)) { index.invalidate(note); failed = true; }
      }
    }
    if (failed && active()) new Notice(labels(this.settings).failed);
  }

  refresh(file?: TFile, old?: string) {
    for (const output of this.surfaces) output.invalidate(file, old);
  }

  lookup(path: string, origin: string) {
    if (!withinVault(path) || !formatOf(path)) return;
    const file = this.app.vault.getAbstractFileByPath(path) ?? this.app.metadataCache.getFirstLinkpathDest(path, origin);
    if (file instanceof TFile && formatOf(file.path)) return file;
  }

  choose(accept: (file: TFile) => void) {
    new PathDialog(this.app, labels(this.settings), accept).open();
  }

  enlarge(view: Figure, note: string) {
    const modal = new Focus(this, view, note);
    this.expanded.add(modal);
    modal.open();
  }

  showBlock(value: string) {
    new BlockDialog(this.app, labels(this.settings), value).open();
  }

  async edit(file: TFile) {
    const { vault } = this.app;
    const adapter = vault.adapter;
    try {
      if (!this.running || !(adapter instanceof FileSystemAdapter) ||
        vault.getAbstractFileByPath(file.path) !== file) throw new Error('File unavailable.');
      const target = editorPath(adapter.getBasePath(), adapter.getFullPath(file.path), file.path);
      if (await shell.openPath(target)) throw new Error('No file association.');
    } catch { new Notice(labels(this.settings).failed); }
  }
}
