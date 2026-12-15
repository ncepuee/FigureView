import { App, Modal, Notice, TFile } from 'obsidian';
import { formatOf, withinVault } from './notation';
import type { labels } from './options';

type Labels = ReturnType<typeof labels>;

export class FieldDialog extends Modal {
  constructor(app: App, private readonly field: {
    title: string; hint: string; initial: string; confirm: string; cancel: string;
    failure: string; secret?: boolean; markers?: string; save: (value: string) => Promise<string | undefined>;
  }) { super(app); }

  onOpen() {
    const { title, hint, initial, confirm, cancel, secret, save, failure } = this.field;
    this.setTitle(title);
    this.contentEl.createEl('p', { text: hint });
    const form = this.contentEl.createEl('form');
    const input = form.createEl('input', { cls: 'fv-path fv-field', attr: {
      type: secret ? 'password' : 'text', autocomplete: 'off', 'aria-label': title, spellcheck: 'false'
    } });
    input.value = initial;
    if (this.field.markers) {
      const label = this.field.markers;
      const add = form.createEl('button', { cls: 'fv-insert-marker', attr: { type: 'button' } });
      const preview = form.createEl('p', { cls: 'fv-caption-preview' });
      let next = '';
      const refresh = () => {
        const used = new Set([...input.value.matchAll(/[(（]([a-z])[)）]/gi)].map(m => m[1]!.toLowerCase()));
        const letter = Array.from('abcdefghijklmnopqrstuvwxyz').find(c => !used.has(c));
        next = letter ? '(' + letter + ')' : '';
        add.textContent = (label + ' ' + next).trim();
        add.disabled = !letter;
        preview.textContent = input.value;
        preview.hidden = !input.value;
      };
      input.oninput = refresh;
      add.onclick = () => {
        // Opening the dialog selects the full title. Never overwrite it when adding a marker.
        const end = input.selectionEnd ?? input.value.length;
        const gap = end && !/\s$/.test(input.value.slice(0, end)) ? ' ' : '';
        input.setRangeText(gap + next + ' ', end, end, 'end');
        input.focus();
        refresh();
      };
      refresh();
    }
    const error = form.createDiv({ cls: 'mod-warning', attr: { role: 'alert' } });
    const actions = form.createDiv({ cls: 'fv-dialog-actions' });
    const dismiss = actions.createEl('button', { text: cancel, cls: 'fv-dismiss', attr: { type: 'button' } });
    dismiss.onclick = () => this.close();
    const submit = actions.createEl('button', { text: confirm, cls: 'mod-cta', attr: { type: 'submit' } });
    form.onsubmit = event => {
      event.preventDefault();
      if (submit.disabled) return;
      dismiss.disabled = submit.disabled = true;
      void save(input.value).catch(() => failure).then(message => {
        if (message) {
          error.textContent = message;
          dismiss.disabled = submit.disabled = false;
          input.select();
        } else this.close();
      });
    };
    input.focus();
    input.select();
  }
  onClose() { this.contentEl.empty(); }
}

export class PathDialog extends Modal {
  constructor(app: App, private readonly ui: Labels, private readonly accept: (file: TFile) => void) { super(app); }
  onOpen() {
    this.setTitle(this.ui.choose);
    this.contentEl.createEl('p', { text: this.ui.path });
    const form = this.contentEl.createEl('form');
    const input = form.createEl('input', { cls: 'fv-path', attr: { type: 'text', 'aria-label': this.ui.choose } });
    const actions = form.createDiv({ cls: 'fv-dialog-actions' });
    actions.createEl('button', { text: this.ui.cancel, cls: 'fv-dismiss', attr: { type: 'button' } }).onclick = () => this.close();
    actions.createEl('button', { text: this.ui.confirm, cls: 'mod-cta', attr: { type: 'submit' } });
    form.onsubmit = event => {
      event.preventDefault();
      const path = input.value.trim().replaceAll('\\', '/');
      const file = withinVault(path) && formatOf(path) && this.app.vault.getAbstractFileByPath(path);
      if (!(file instanceof TFile) || file.name.startsWith('~$')) { new Notice(this.ui.missing); return; }
      this.close();
      this.accept(file);
    };
    input.focus();
  }
  onClose() { this.contentEl.empty(); }
}

export class BlockDialog extends Modal {
  constructor(app: App, private readonly ui: Labels, private readonly value: string) { super(app); }
  onOpen() {
    this.setTitle(this.ui.copy);
    this.contentEl.createEl('p', { text: this.ui.hint });
    const area = this.contentEl.createEl('textarea', { cls: 'fv-snippet', attr: { 'aria-label': this.ui.copy } });
    area.readOnly = true;
    area.value = this.value;
    const actions = this.contentEl.createDiv({ cls: 'fv-dialog-actions' });
    actions.createEl('button', { text: this.ui.close, cls: 'fv-dismiss' }).onclick = () => this.close();
    area.focus();
    area.select();
  }
  onClose() { this.contentEl.empty(); }
}
