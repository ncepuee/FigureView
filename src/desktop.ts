import {
  addIcon, removeIcon, FileSystemAdapter, FileView, Modal, Notice,
  Plugin, PluginSettingTab, Setting, TFile, TFolder, type WorkspaceLeaf, type SettingDefinitionControl, requireApiVersion
} from 'obsidian';
import { shell } from 'electron';
import { editorPath, renameTarget } from './fileSafety';
import { BlockDialog, PathDialog, FieldDialog } from './dialogs';
import { OfficeMemory } from './memory';
import type { OpenFigure } from './container';
import { GroupSurface } from './group';
import { ReferenceIndex } from './references';
import { appendSubfigure, captionLimit, editCaption, editGroup, followMove, formatOf, formats, hasMultipleFiles, language, parseFigure, parseGroup, replaceFigure, snippet, withinVault, type Figure } from './notation';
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
    this.panel.onLocated = () => this.close();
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
      ...(this.owner.automatic ? { desc: zh ?
        '本机 Office 自动预览已配置。打开可信图纸时按需调用，使用命令面板可暂停或恢复。' :
        'Automatic Office previews are configured for this vault. Pause or resume them in the command palette.' } : {}),
      control: { type: 'dropdown', key: 'locale', defaultValue: 'auto',
        options: { auto: zh ? '跟随系统' : 'Automatic', en: 'English', zh: '简体中文' } }
    }];
    const flag = (key: Exclude<keyof Preferences, 'locale'>, name: string, desc: string) => {
      items.push({ name, desc, control: { type: 'toggle', key, defaultValue: true } });
    };
    if (!this.owner.automatic) flag('usePageImages', zh ? '兼容已有 Office 页图' : 'Read existing Office page images',
      zh ? '只读取库内已有页图。使用命令“连接 Office 预览”开启独立的内存会话，连接期间忽略此项。' :
        'Read existing vault images. The Connect Office previews command starts a separate memory session and ignores this setting.');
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
  private memory?: OfficeMemory;
  private pairing?: OfficeMemory;
  private activeDialog?: FieldDialog;
  // The community entry point never creates an automatic renderer.
  automatic?: {
    check(file: TFile): Promise<void>;
    sources: WeakMap<OpenFigure, TFile>;
    get(file: OpenFigure, page: number): Promise<Buffer>;
    dispose(): void;
  };
  get inMemory() { return !!this.memory || !!this.automatic; }
  get usesOffice() { return this.inMemory || this.settings.usePageImages; }

  async onload() {
    this.running = true;
    this.settings = preferences(await this.loadData());
    this.renders = new RenderSession(async (file, page) => {
      if (this.automatic) return this.automatic.get(file, page);
      if (this.memory) return this.memory.get(file, page);
      if (!this.settings.usePageImages) throw new Error('Image reading disabled.');
      const image = this.app.vault.getAbstractFileByPath(previewPath(file, page));
      if (!(image instanceof TFile) || image.stat.size > maxImage) throw new Error('Page not available.');
      const bytes = Buffer.from(await this.app.vault.readBinary(image));
      checkImage(bytes);
      return bytes;
    });
    const ui = labels(this.settings);
    if (process.platform === 'win32' && !this.automatic) {
      const zh = chinese(this.settings);
      this.addCommand({ id: 'connect-office', name: zh ? '连接 Office 预览' : 'Connect Office previews',
        callback: () => this.connectOffice() });
      this.addCommand({ id: 'disconnect-office', name: zh ? '断开 Office 预览' : 'Disconnect Office previews',
        checkCallback: checking => {
          if (!this.memory && !this.pairing) return false;
          if (!checking) {
            this.pairing?.dispose();
            this.pairing = undefined;
            this.setOffice();
            new Notice(zh ? '已断开内存预览，已清空页图缓存。' : 'Disconnected and cleared the preview cache.');
          }
          return true;
        } });
    }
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
      const originalLine = context.getSectionInfo(container)?.lineStart;
      if (origin instanceof TFile && origin.extension === 'md' && this.settings.follow) this.references.observe(origin);
      const commit = async (transform: (text: string, at?: number) => string, notify = false) => {
        const note = this.app.vault.getAbstractFileByPath(context.sourcePath);
        if (!this.running || !container.isConnected || note !== origin || !(note instanceof TFile) || note.extension !== 'md') throw new Error('Note unavailable.');
        const at = context.getSectionInfo(container)?.lineStart;
        if (originalLine !== undefined && originalLine !== at) throw new Error('Block moved.');
        let done = false;
        await this.app.vault.process(note, text => {
          if (!this.running || !container.isConnected || this.app.vault.getAbstractFileByPath(context.sourcePath) !== note ||
              context.getSectionInfo(container)?.lineStart !== at) throw new Error('Block moved.');
          const next = transform(text, at);
          done = next !== text;
          return next;
        });
        if (!done) throw new Error('Note changed.');
        if (notify) new Notice(ui.saved);
      };
      const write = (view: Figure) => commit((text, at) => replaceFigure(text, at, source, view), true);
      const append = () => this.choose(file => {
        const extra = parseFigure('file=' + file.path);
        void commit((text, at) => appendSubfigure(text, at, source, extra)).catch(() => new Notice(ui.changed));
      });
      const group = parseGroup(source);
      if (group) {
        context.addChild(new GroupSurface(container, this, group, context.sourcePath,
          change => commit((text, at) => editGroup(text, at, source, change), 'view' in change),
          group.figures.length < 26 ? append : undefined));
      } else if (hasMultipleFiles(source)) {
        container.createEl('p', { text: chinese(this.settings)
          ? '组图格式有误。请每行写一个文件及其参数，最多 26 幅，总题注单独一行。'
          : 'Use one file and its settings per line, up to 26 figures. Keep the group caption on its own line.' });
      } else if (state.file) {
        context.addChild(new Surface(container, this, state, context.sourcePath, 'block', write,
          caption => commit((text, at) => editCaption(text, at, source, caption)), undefined, append));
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
      if (this.inMemory) return;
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
    this.activeDialog?.close();
    this.pairing?.dispose();
    this.automatic?.dispose();
    this.memory?.dispose();
    this.pairing = this.memory = undefined;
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
    if (key === 'usePageImages' && !this.inMemory) {
      this.renders.clear();
      this.refresh();
    }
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

  private setOffice(next?: OfficeMemory) {
    this.memory?.dispose();
    this.memory = next;
    this.renders.clear();
    this.refresh();
  }

  private showField(field: ConstructorParameters<typeof FieldDialog>[1]) {
    this.activeDialog?.close();
    this.activeDialog = new FieldDialog(this.app, field);
    this.activeDialog.open();
  }

  private connectOffice() {
    const zh = chinese(this.settings);
    this.showField({
      title: zh ? '连接 Office 预览' : 'Connect Office previews',
      hint: zh ? '在这台电脑上启动 FigureView-Memory，选择可信的原件，再输入窗口中的会话码。仅通过本机管道传送带密钥的摘要、页面 ID 和预览图。' :
        'Start FigureView-Memory on this PC, choose trusted files and enter its session code. Only keyed hashes, page IDs and images travel through a local pipe.',
      initial: '', secret: true, confirm: zh ? '连接' : 'Connect', cancel: labels(this.settings).cancel,
      failure: zh ? '连接失败。请确认工具仍在运行并检查会话码。' : 'Check the session code and that the helper is running.',
      save: async code => {
        const connection = new OfficeMemory(code);
        this.pairing?.dispose();
        this.pairing = connection;
        const dialog = this.activeDialog;
        try {
          await connection.get();
          if (this.running && this.pairing === connection && dialog?.contentEl.isConnected) {
            this.setOffice(connection);
            new Notice(zh ? '已连接 Office 内存预览。' : 'Office memory previews connected.');
          }
        } finally {
          if (this.memory !== connection) connection.dispose();
          if (this.pairing === connection) this.pairing = undefined;
        }
        return undefined;
      }
    });
  }

  captionFigure(current: string, save: (caption: string) => Promise<void>, kind?: 'group' | 'sub') {
    const zh = chinese(this.settings), ui = labels(this.settings);
    const title = kind === 'group' ? (zh ? '编辑总题注' : 'Edit group caption') :
      kind === 'sub' ? (zh ? '编辑子图说明' : 'Edit subfigure caption') : ui.caption;
    this.showField({
      title, initial: current, confirm: zh ? '保存' : 'Save', cancel: ui.cancel,
      markers: kind ? undefined : zh ? '插入子图标号' : 'Insert panel label',
      hint: kind === 'sub' ? (zh ? '只填说明，如「幅值响应」。标号自动添加。' : 'Enter the description only. The letter is added automatically.') :
        kind === 'group' ? (zh ? '填写图号和总题名。各子图说明会自动接在后面。' : 'Enter the figure number and title. Panel descriptions follow automatically.') :
          (zh ? '原图已有子图时，在总题注后插入 (a)、(b) 和说明。限 300 字，留空删除。' :
            'For panels in one image, add (a), (b) and their descriptions after the title. Up to 300 characters. Leave blank to remove.'),
      failure: ui.changed,
      save: async value => {
        const text = value.trim();
        if ([...text].length > captionLimit || /[\p{Cc}\u2028\u2029]/u.test(text)) {
          return zh ? '请输入不超过 300 字的单行题注。' : 'Enter up to 300 characters on one line.';
        }
        if (text !== current) await save(text);
        return undefined;
      }
    });
  }

  renameFigure(file: TFile) {
    const zh = chinese(this.settings), ui = labels(this.settings);
    const before = file.path, vault = this.app.vault;
    const scope = this.settings.follow
      ? (zh ? '仅自动更新本次会话已显示图纸的笔记中的完整路径，请检查其他引用。' :
        'Only exact paths in notes that showed figures this session are updated. Check other references.')
      : (zh ? '重命名跟踪已关闭，需要手动更新代码块。' : 'Tracking is off. Update figure blocks manually.');
    this.showField({
      title: ui.rename, initial: file.basename, confirm: zh ? '重命名原件' : 'Rename original', cancel: ui.cancel,
      hint: before + ' · ' + (zh ? '将重命名库内原件，保持目录和扩展名。' : 'Rename the original in place and keep its extension. ') +
        scope + (this.memory ? (zh ? '请在辅助工具中重新选择改名后的文件。' : ' Select the renamed file again in the helper.') : ''),
      failure: zh ? '无法重命名，请检查文件是否被占用或已移动。' : 'Could not rename. The file may be open or moved.',
      save: async name => {
        if (!this.running || file.path !== before || vault.getAbstractFileByPath(before) !== file) throw new Error('Moved.');
        const path = renameTarget(before, name);
        if (!path) return zh ? '请输入有效文件名，不含路径。' : 'Enter a valid file name without a path.';
        if (path === before) return undefined;
        if (vault.getAbstractFileByPath(path) || await vault.adapter.exists(path, false)) {
          return zh ? '同名文件已存在，请换个名字。' : 'That name is already in use.';
        }
        if (!this.running || file.path !== before || vault.getAbstractFileByPath(before) !== file ||
            vault.getAbstractFileByPath(path)) throw new Error('Moved.');
        await this.app.fileManager.renameFile(file, path);
        await this.writes;
        return undefined;
      }
    });
  }

  private originalPath(file: TFile) {
    const { vault } = this.app;
    const adapter = vault.adapter;
    if (!this.running || !(adapter instanceof FileSystemAdapter) ||
      vault.getAbstractFileByPath(file.path) !== file) throw new Error('File unavailable.');
    return editorPath(adapter.getBasePath(), adapter.getFullPath(file.path), file.path);
  }

  reveal(file: TFile) {
    try {
      shell.showItemInFolder(this.originalPath(file));
    } catch { new Notice(labels(this.settings).revealFailed); }
  }

  async locate(file: TFile): Promise<boolean> {
    const { workspace, vault } = this.app;
    const ui = labels(this.settings);
    const current = () => this.running && vault.getAbstractFileByPath(file.path) === file &&
      withinVault(file.path) && !!formatOf(file.path);
    try {
      if (!current()) throw new Error('Original unavailable.');
      const leaf = workspace.getLeavesOfType('file-explorer')[0];
      if (leaf) {
        // Load deferred sidebar views first. The core file explorer's optional
        // revealInFolder method is not part of the public View interface.
        await workspace.revealLeaf(leaf);
        if (!current()) throw new Error('Original unavailable.');
        const explorer = leaf.view as typeof leaf.view & { revealInFolder?: (target: TFile) => void | Promise<void> };
        if (typeof explorer.revealInFolder === 'function') {
          await explorer.revealInFolder(file);
          return true;
        }
      }
      new Notice(ui.explorerUnavailable);
    } catch { new Notice(ui.revealFailed); }
    return false;
  }

  async edit(file: TFile) {
    try {
      if (await shell.openPath(this.originalPath(file))) throw new Error('No file association.');
    } catch { new Notice(labels(this.settings).failed); }
  }
}
