import { App, Modal, Notice, TFile } from 'obsidian';
import { formatOf, withinVault } from './notation';
import type { labels } from './options';

type Labels = ReturnType<typeof labels>;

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
