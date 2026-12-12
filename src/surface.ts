import { MarkdownRenderChild, Notice, Platform, TFile, setIcon } from 'obsidian';
import { fileLimit, inspectFile, type OpenFigure } from './container';
import { labels } from './options';
import { formatOf, limit, selectPage, snippet, withinVault, type Figure } from './notation';
import type FigureView from './desktop';

export type SaveView = (data: Figure) => Promise<void>;
type Size = 'block' | 'tab' | 'modal';

export class Surface extends MarkdownRenderChild {
  private readonly app;
  private readonly ui;
  private readonly root: HTMLElement;
  private readonly status: HTMLElement;
  private readonly officeButton?: HTMLButtonElement;
  private readonly center: HTMLElement;
  private readonly image: HTMLImageElement;
  private readonly curtain: HTMLElement;
  private readonly title: HTMLElement;
  private readonly pages: HTMLSelectElement;
  private readonly scale: HTMLButtonElement;
  private readonly previous: HTMLButtonElement;
  private readonly next: HTMLButtonElement;
  private readonly editButton: HTMLButtonElement;
  private readonly view: Figure;
  private loaded?: OpenFigure;
  private file?: TFile;
  private generation = 0;
  private url?: string;
  private timer?: number;
  private dragging?: { id: number; x: number; y: number; dx: number; dy: number };

  constructor(element: HTMLElement, private readonly plugin: FigureView, state: Figure,
    private readonly note: string, private readonly size: Size, private readonly save?: SaveView) {
    super(element);
    this.app = plugin.app;
    this.ui = labels(plugin.settings);
    this.view = { ...state };
    this.root = element.createDiv({ cls: ['fv', 'fv-' + size] });
    const head = this.root.createDiv('fv-heading');
    if (this.save) this.button(head, 'folder-open', this.ui.swap, () => this.pick());
    this.title = head.createSpan({ cls: 'fv-title', text: state.file.split('/').pop() });
    this.button(head, 'refresh-cw', this.ui.refresh, () => { void this.read(); });
    this.button(head, 'copy', this.ui.copy, () => {
      const view = this.current();
      if (!formatOf(view.file) || !withinVault(view.file)) { new Notice(this.ui.missing); return; }
      void this.root.win.navigator.clipboard.writeText(snippet(view)).then(
        () => new Notice(this.ui.copied), () => new Notice(this.ui.failed));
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
    if (Platform.isWin && this.view.mode !== 'builtin') {
      this.officeButton = this.button(foot, 'monitor-check', this.ui.consent, () => this.plugin.askForOffice());
      this.officeButton.addClass('fv-office');
      this.officeButton.hide();
    }
    this.button(foot, 'minus', this.ui.minus, () => this.zoom(0.8));
    this.scale = this.button(foot, '', this.ui.fit, () => this.reset());
    this.scale.classList.add('fv-percent');
    this.button(foot, 'plus', this.ui.plus, () => this.zoom(1.25));
    if (size === 'block') this.enableResize();
    this.apply();
    this.installGestures();
  }

  private button(parent: HTMLElement, icon: string, title: string, action: () => void): HTMLButtonElement {
    const button = parent.createEl('button', { cls: 'fv-button', attr: { 'aria-label': title, title, type: 'button' } });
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
    void this.read();
  }

  invalidate(file?: TFile, priorPath?: string) {
    if (file && this.file !== file && file.path !== this.view.file && priorPath !== this.view.file &&
      (this.file || !file.path.endsWith('/' + this.view.file))) return;
    if (this.file && (!file || (file === this.file && priorPath))) this.view.file = this.file.path;
    this.generation++;
    this.root.win.clearTimeout(this.timer);
    this.timer = this.root.win.setTimeout(() => { void this.read(); }, 320);
  }

  private clearUrl() {
    this.image.removeAttribute('src');
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = undefined;
  }

  onunload() {
    this.plugin.surfaces.delete(this);
    this.generation++;
    this.root.win.clearTimeout(this.timer);
    this.clearUrl();
    this.loaded = undefined;
    this.root.remove();
  }

  private message(text: string) {
    this.curtain.textContent = text;
    this.curtain.toggleClass('fv-quiet', text.length === 0);
  }

  private async read() {
    const ticket = ++this.generation;
    this.message(this.ui.opening);
    const file = this.file = this.plugin.lookup(this.view.file, this.note);
    const format = file && formatOf(file.path);
    this.loaded = undefined;
    this.pages.empty();
    this.status.empty();
    this.editButton.disabled = !file || !format;
    this.officeButton?.toggle(Boolean(file && format && format !== 'drawio' && !this.plugin.settings.allowOfficePreviews));
    this.previous.disabled = this.next.disabled = true;
    if (!file || !format) {
      this.clearUrl();
      this.message(this.ui.missing);
      return;
    }
    this.title.textContent = file.name;
    this.title.title = file.path;
    const edit = this.plugin.editLabel(file);
    this.editButton.title = edit;
    this.editButton.setAttribute('aria-label', edit);
    if (file.stat.size > fileLimit) { this.clearUrl(); this.message(this.ui.sizeLimit); return; }
    try {
      await this.plugin.safeFile(file);
      if (ticket !== this.generation) return;
      const buffer = await this.app.vault.readBinary(file);
      if (ticket !== this.generation) return;
      const doc = this.loaded = inspectFile(format, Buffer.from(buffer));
      const page = selectPage(doc.pages.map(p => p.label), this.view);
      doc.pages.forEach((p, i) => {
        this.pages.createEl('option', { text: format === 'pptx' ? (i + 1) + ' / ' + doc.pages.length : p.label });
      });
      this.turn(page);
    } catch {
      if (ticket === this.generation) { this.clearUrl(); this.message(this.ui.invalid); }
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
    const viaOffice = this.plugin.settings.allowOfficePreviews && Platform.isWin && this.view.mode !== 'builtin';
    void this.plugin.renders.draw(file, number, viaOffice).then(result => {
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
      this.clearUrl();
      this.message(this.ui.invalid);
    });
  }
}
