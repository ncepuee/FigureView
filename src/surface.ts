import { MarkdownRenderChild, Notice, TFile, setIcon } from 'obsidian';
import { fileLimit, inspectFile, type OpenFigure } from './container';
import { previewPath } from './session';
import { chinese, labels } from './options';
import { formatOf, limit, selectPage, snippet, withinVault, type Figure } from './notation';
import type FigureView from './desktop';

export type SaveView = (data: Figure) => Promise<void>;
type Size = 'block' | 'tab' | 'modal';

export class Surface extends MarkdownRenderChild {
  onLocated?: () => void;
  private readonly app;
  private readonly ui;
  private readonly root: HTMLElement;
  private readonly status: HTMLElement;
  private expectedImage?: string;
  private readonly center: HTMLElement;
  private readonly image: HTMLImageElement;
  private readonly curtain: HTMLElement;
  private readonly title: HTMLButtonElement;
  private readonly revealButton: HTMLButtonElement;
  private readonly locateButton: HTMLButtonElement;
  private readonly pages: HTMLSelectElement;
  private readonly scale: HTMLButtonElement;
  private readonly previous: HTMLButtonElement;
  private readonly next: HTMLButtonElement;
  private readonly editButton: HTMLButtonElement;
  private readonly view: Figure;
  private loaded?: OpenFigure;
  private releaseSource?: (invalidate?: boolean) => void;
  private file?: TFile;
  private generation = 0;
  private url?: string;
  private timer?: number;
  private viewport?: IntersectionObserver;
  private releaseTimer?: number;
  private nearby = false;
  private needsRead = true;
  private dragging?: { id: number; x: number; y: number; dx: number; dy: number };

  constructor(element: HTMLElement, private readonly plugin: FigureView, state: Figure,
    private readonly note: string, private readonly size: Size, private readonly save?: SaveView,
    private readonly saveCaption?: (caption: string) => Promise<void>, subLabel?: string, append?: () => void) {
    super(element);
    this.app = plugin.app;
    this.ui = labels(plugin.settings);
    this.view = { ...state };
    this.root = element.createDiv({ cls: ['fv', 'fv-' + size] });
    const head = this.root.createDiv('fv-heading');
    this.revealButton = this.button(head, 'folder-open', this.ui.reveal, () => {
      if (this.file) this.plugin.reveal(this.file);
    });
    this.revealButton.classList.add('fv-reveal');
    this.revealButton.disabled = true;
    this.locateButton = this.button(head, 'list-tree', this.ui.locate, () => {
      if (this.file) void this.plugin.locate(this.file).then(shown => {
        if (shown) this.onLocated?.();
      });
    });
    this.locateButton.classList.add('fv-locate');
    this.locateButton.disabled = true;
    this.title = this.button(head, '', this.ui.rename, () => {
      if (this.file) this.plugin.renameFigure(this.file);
    }, 'fv-title');
    this.title.textContent = state.file.split('/').pop() ?? state.file;
    this.title.disabled = true;
    if (this.save) {
      this.button(head, 'arrow-left-right', this.ui.swap, () => this.pick()).classList.add('fv-swap');
    }
    const zh = chinese(plugin.settings);
    const captionTitle = subLabel ? (zh ? '编辑子图题注' : 'Edit subfigure caption') : this.ui.caption;
    const editCaption = () => {
      if (this.saveCaption) this.plugin.captionFigure(this.view.caption ?? '', this.saveCaption, subLabel ? 'sub' : undefined);
    };
    if (append) {
      this.button(head, 'image-plus', zh ? '添加子图' : 'Add subfigure', append).classList.add('fv-add-subfigure');
    }
    if (this.saveCaption) {
      this.button(head, 'captions', captionTitle, editCaption).classList.add('fv-caption-edit');
    }
    this.button(head, 'refresh-cw', this.ui.refresh, () => {
      if (this.loaded && this.loaded.format !== 'drawio') {
        this.plugin.renders.discardSnapshot(previewPath(this.loaded, this.view.index));
      }
      if (this.loaded) this.dropSource(true);
      void this.read();
    });
    this.button(head, 'file-code', this.ui.copy, () => {
      const view = this.current();
      if (!formatOf(view.file) || !withinVault(view.file)) { new Notice(this.ui.missing); return; }
      this.plugin.showBlock(snippet(view));
    });
    if (this.save) this.button(head, 'pin', this.ui.pin, () => this.persist(this.current()));
    if (size !== 'modal') this.button(head, 'maximize-2', this.ui.expand, () => {
      if (this.file) this.plugin.enlarge(this.current(), this.note);
    });
    this.editButton = this.button(head, 'pencil', this.ui.external, () => {
      if (this.file) void this.plugin.edit(this.file);
    });
    this.editButton.disabled = true;
    this.editButton.classList.add('fv-edit');

    this.center = this.root.createDiv('fv-stage');
    this.center.tabIndex = 0;
    this.image = this.center.createEl('img', { cls: 'fv-image' });
    this.image.draggable = false;
    this.curtain = this.center.createDiv('fv-message');
    const foot = this.root.createDiv('fv-controls');
    this.previous = this.button(foot, 'chevron-left', this.ui.previous, () => this.turn(this.view.index - 1));
    this.pages = foot.createEl('select', { cls: 'fv-pages', attr: { 'aria-label': this.ui.goto } });
    this.registerDomEvent(this.pages, 'change', () => this.turn(this.pages.selectedIndex));
    this.next = this.button(foot, 'chevron-right', this.ui.next, () => this.turn(this.view.index + 1));
    this.status = foot.createSpan({ cls: 'fv-status' });
    this.button(foot, 'minus', this.ui.minus, () => this.zoom(0.8));
    this.scale = this.button(foot, '', this.ui.fit, () => this.reset());
    this.scale.classList.add('fv-percent');
    this.button(foot, 'plus', this.ui.plus, () => this.zoom(1.25));
    if (subLabel || this.view.caption) {
      const caption = this.saveCaption
        ? this.button(this.root, '', captionTitle, editCaption, 'fv-caption')
        : this.root.createDiv('fv-caption');
      caption.textContent = subLabel ?? this.view.caption ?? '';
      if (this.saveCaption) {
        const detail = [subLabel, this.view.caption].filter(Boolean).join(' ');
        caption.setAttribute('aria-label', captionTitle + ' · ' + detail);
        if (subLabel && this.view.caption) caption.title = this.view.caption;
      }
    }
    if (size === 'block') this.enableResize();
    this.apply();
    this.installGestures();
  }

  private button(parent: HTMLElement, icon: string, title: string, action: () => void, cls = 'fv-button'): HTMLButtonElement {
    const button = parent.createEl('button', { cls, attr: { 'aria-label': title, title, type: 'button' } });
    if (icon) setIcon(button, icon);
    this.registerDomEvent(button, 'click', event => { event.preventDefault(); event.stopPropagation(); action(); });
    return button;
  }

  private enableResize() {
    const handle = this.root.createDiv({ cls: 'fv-grip', attr: { title: this.ui.resize } });
    let initial: { y: number; height: number } | undefined;
    this.registerDomEvent(handle, 'pointerdown', event => {
      handle.setPointerCapture(event.pointerId);
      initial = { y: event.clientY, height: this.view.height };
      event.preventDefault();
    });
    this.registerDomEvent(handle, 'pointermove', event => {
      if (!initial || !handle.hasPointerCapture(event.pointerId)) return;
      this.view.height = limit(initial.height + event.clientY - initial.y, 150, 1800);
      this.apply();
    });
    this.registerDomEvent(handle, 'lostpointercapture', () => { initial = undefined; });
  }

  private installGestures() {
    const stage = this.center;
    this.registerDomEvent(stage, 'wheel', event => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const box = stage.getBoundingClientRect();
      this.zoom(event.deltaY > 0 ? 0.9 : 1 / 0.9, event.clientX - box.left - box.width/2, event.clientY - box.top - box.height/2);
    }, { passive: false });
    this.registerDomEvent(stage, 'pointerdown', event => {
      if (event.button !== 0 || !this.url) return;
      this.dragging = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: this.view.dx, dy: this.view.dy };
      stage.setPointerCapture(event.pointerId);
      stage.focus({ preventScroll: true });
      event.preventDefault();
    });
    this.registerDomEvent(stage, 'pointermove', event => {
      const drag = this.dragging;
      if (!drag || drag.id !== event.pointerId) return;
      this.view.dx = drag.dx + event.clientX - drag.x;
      this.view.dy = drag.dy + event.clientY - drag.y;
      this.apply();
    });
    this.registerDomEvent(stage, 'lostpointercapture', () => { this.dragging = undefined; });
    this.registerDomEvent(stage, 'dblclick', () => this.reset());
    this.registerDomEvent(stage, 'keydown', event => {
      switch (event.key) {
        case 'ArrowLeft': this.turn(this.view.index - 1); break;
        case 'ArrowRight': this.turn(this.view.index + 1); break;
        case '+': case '=': this.zoom(1.25); break;
        case '-': this.zoom(0.8); break;
        case '0': this.reset(); break;
        default: return;
      }
      event.preventDefault();
      event.stopPropagation();
    });
  }

  private zoom(by: number, x = 0, y = 0) {
    const v = this.view;
    const next = limit(v.magnification * by, 0.1, 10);
    const ratio = next / v.magnification;
    v.dx = x + (v.dx - x) * ratio;
    v.dy = y + (v.dy - y) * ratio;
    v.magnification = next;
    this.apply();
  }

  private reset() {
    Object.assign(this.view, { dx: 0, dy: 0, magnification: 1 });
    this.apply();
  }

  private apply() {
    const v = this.view;
    this.root.setCssProps({ '--fv-height': v.height + 'px' });
    this.image.setCssProps({ '--fv-x': v.dx + 'px', '--fv-y': v.dy + 'px', '--fv-scale': String(v.magnification) });
    this.scale.textContent = Math.round(100 * v.magnification) + '%';
  }

  private current() {
    return { ...this.view, file: this.file?.path ?? this.view.file };
  }

  private persist(data: Figure) {
    if (!formatOf(data.file) || !withinVault(data.file)) { new Notice(this.ui.missing); return; }
    if (this.save) void this.save(data).catch(() => new Notice(this.ui.changed));
  }

  private pick() {
    this.plugin.choose(file => this.persist({ ...this.current(), file: file.path, index: 0, named: '',
      dx: 0, dy: 0, magnification: 1 }));
  }

  onload() {
    this.plugin.surfaces.add(this);
    if (!this.plugin.automatic || formatOf(this.view.file) === 'drawio') {
      void this.read();
      return;
    }
    // A hidden Obsidian tab can keep widgets alive indefinitely. Retain their
    // page selection, but drop the document and display image after scrolling away.
    const owner = this.root.ownerDocument;
    const Observer = owner.defaultView?.IntersectionObserver ?? IntersectionObserver;
    const visibility = (nearby: boolean) => {
      if (this.viewport !== observer || nearby === this.nearby) return;
      this.nearby = nearby;
      this.root.win.clearTimeout(this.releaseTimer);
      if (this.nearby) {
        if (this.needsRead) this.scheduleRead(100);
      } else {
        this.root.win.clearTimeout(this.timer);
        this.releaseTimer = this.root.win.setTimeout(() => {
          if (this.viewport !== observer || this.nearby) return;
          this.generation++;
          this.needsRead = true;
          this.dropSource();
          this.expectedImage = undefined;
          this.clearUrl();
          this.status.empty();
          this.message(this.ui.opening);
        }, 2000);
      }
    };
    const observer = this.viewport = new Observer(entries => {
      visibility(!owner.hidden && !!entries.at(-1)?.isIntersecting);
    }, { rootMargin: '180px 0px' });
    // Chromium may stop delivering intersection updates for a minimized window.
    this.registerDomEvent(owner, 'visibilitychange', () => {
      if (owner.hidden) {
        observer.disconnect();
        visibility(false);
      } else observer.observe(this.root);
    });
    if (!owner.hidden) observer.observe(this.root);
  }

  private scheduleRead(delay: number) {
    this.root.win.clearTimeout(this.timer);
    this.needsRead = true;
    if (this.viewport && !this.nearby) return;
    this.timer = this.root.win.setTimeout(() => {
      if (this.viewport && (!this.nearby || !this.root.isConnected)) return;
      void this.read();
    }, delay);
  }

  get sourcePath() { return this.note; }

  pageChanged(path: string) {
    if (this.loaded && this.expectedImage === path) this.turn(this.view.index);
  }

  invalidate(file?: TFile, priorPath?: string) {
    if (file && this.file !== file && file.path !== this.view.file && priorPath !== this.view.file &&
      (this.file || !file.path.endsWith('/' + this.view.file))) return;
    if (this.file && (!file || (file === this.file && priorPath))) this.view.file = this.file.path;
    this.generation++;
    this.dropSource(true);
    this.scheduleRead(320);
  }

  private dropSource(invalidate = false) {
    this.releaseSource?.(invalidate);
    this.releaseSource = undefined;
    this.loaded = undefined;
  }

  private clearUrl() {
    this.image.removeAttribute('src');
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = undefined;
  }

  onunload() {
    this.viewport?.disconnect();
    this.viewport = undefined;
    this.root.win.clearTimeout(this.releaseTimer);
    this.plugin.surfaces.delete(this);
    if (!this.plugin.automatic && !this.plugin.surfaces.size) this.plugin.renders.clear();
    this.generation++;
    this.root.win.clearTimeout(this.timer);
    this.clearUrl();
    this.dropSource();
    this.root.remove();
  }

  private message(text: string) {
    this.curtain.textContent = text;
    this.curtain.toggleClass('fv-quiet', text.length === 0);
  }

  private async read() {
    this.root.win.clearTimeout(this.timer);
    this.needsRead = false;
    const ticket = ++this.generation;
    this.message(this.ui.opening);
    const file = this.file = this.plugin.lookup(this.view.file, this.note);
    const format = file && formatOf(file.path);
    this.dropSource();
    this.pages.empty();
    this.status.empty();
    this.title.disabled = this.editButton.disabled = this.revealButton.disabled = !file || !format;
    this.revealButton.title = file ? this.ui.reveal + ' · ' + file.path : this.ui.missing;
    this.revealButton.setAttribute('aria-label', this.revealButton.title);
    this.locateButton.disabled = this.revealButton.disabled;
    this.locateButton.title = file ? this.ui.locate + ' · ' + file.path : this.ui.missing;
    this.locateButton.setAttribute('aria-label', this.locateButton.title);
    this.expectedImage = undefined;
    this.previous.disabled = this.next.disabled = true;
    if (!file || !format) {
      this.clearUrl();
      this.message(this.ui.missing);
      return;
    }
    this.title.textContent = file.name;
    this.title.title = this.ui.rename + ' · ' + file.path;
    this.title.setAttribute('aria-label', this.ui.rename + ' · ' + file.name);
    const edit = this.ui.external;
    this.editButton.title = edit;
    this.editButton.setAttribute('aria-label', edit);
    if (file.stat.size > fileLimit) { this.clearUrl(); this.message(this.ui.sizeLimit); return; }
    try {
      const provider = format === 'drawio' ? undefined : this.plugin.automatic;
      const path = file.path;
      let doc: OpenFigure;
      if (provider) {
        try { await provider.check(file); }
        catch {
          if (ticket === this.generation) {
            this.clearUrl();
            this.message(chinese(this.plugin.settings) ? '已跳过。请确认文件已下载到本机，且在授权库内。' :
              'Skipped this file. Check that it is downloaded and inside the authorized vault.');
          }
          return;
        }
        if (ticket !== this.generation || file.path !== path) return;
        const buffer = await this.app.vault.readBinary(file);
        if (ticket !== this.generation) return;
        doc = inspectFile(format, Buffer.from(buffer));
        provider.sources.set(doc, file);
      } else {
        const source = this.plugin.renders.openSource(file, format, () => this.app.vault.readBinary(file));
        this.releaseSource = source.release;
        doc = await source.result;
        if (ticket !== this.generation) return;
      }
      this.loaded = doc;
      const page = selectPage(doc.pages.map(p => p.label), this.view);
      doc.pages.forEach((p, i) => {
        this.pages.createEl('option', { text: format === 'pptx' ? (i + 1) + ' / ' + doc.pages.length : p.label });
      });
      this.turn(page);
    } catch {
      if (ticket === this.generation) { this.dropSource(); this.clearUrl(); this.message(this.ui.invalid); }
    }
  }

  private turn(number: number) {
    const file = this.loaded;
    if (!file || !file.pages[number]) return;
    const ticket = ++this.generation;
    this.view.index = this.pages.selectedIndex = number;
    this.view.named = file.format === 'pptx' ? '' : file.pages[number].label;
    this.previous.disabled = number === 0;
    this.next.disabled = number === file.pages.length - 1;
    this.message(this.ui.drawing);
    this.status.empty();
    const viaOffice = this.plugin.usesOffice && file.format !== 'drawio' && this.view.mode !== 'builtin';
    this.expectedImage = viaOffice && !this.plugin.inMemory ? previewPath(file, number) : undefined;
    void this.plugin.renders.draw(file, number, viaOffice, this.view.mode === 'native',
      () => ticket === this.generation && (!this.viewport || this.nearby)).then(result => {
      if (ticket !== this.generation) return;
      const type = result.kind === 'native' ? 'image/png' : 'image/svg+xml';
      this.clearUrl();
      this.url = URL.createObjectURL(new Blob([new Uint8Array(result.image)], { type }));
      this.image.alt = this.title.textContent + ' · ' + file.pages[number]!.label;
      this.image.src = this.url;
      this.status.textContent = this.ui[result.kind];
      this.status.title = this.ui[result.kind];
      this.message('');
    }).catch(() => {
      if (ticket !== this.generation) return;
      if (this.viewport && !this.nearby) { this.needsRead = true; return; }
      this.clearUrl();
      this.message(this.ui.invalid);
    });
  }
}
