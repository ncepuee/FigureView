import { MarkdownRenderChild, setIcon } from 'obsidian';
import type FigureView from './desktop';
import { limit, type editGroup, type FigureGroup } from './notation';
import { chinese } from './options';
import { Surface } from './surface';

export type GroupChange = Parameters<typeof editGroup>[3];

function sentence(text: string) {
  if (/[.。!?！？,，、;；:：…]["'”’」』）》)\]]*$/u.test(text)) return text;
  return text + (/\p{Script=Han}/u.test(text) ? '。' : '.');
}

export class GroupSurface extends MarkdownRenderChild {
  constructor(element: HTMLElement, plugin: FigureView, group: FigureGroup, note: string,
    save: (change: GroupChange) => Promise<void>, append?: () => void) {
    super(element);
    const zh = chinese(plugin.settings);
    const root = element.createDiv('fv-group');
    this.register(() => root.remove());
    const grid = root.createDiv('fv-group-grid');
    grid.setCssProps({ '--fv-columns': String(limit(Math.trunc(group.columns) || 2, 1, 4)) });
    const footer = root.createDiv('fv-group-footer');
    const line = footer.createDiv('fv-caption-text');
    const editGroupCaption = () => plugin.captionFigure(group.caption, value => save({ caption: value }), 'group');
    if (group.caption) {
      this.segment(line, 'fv-group-caption', zh ? '编辑总题注' : 'Edit group caption',
        sentence(group.caption), editGroupCaption);
    } else {
      this.icon(footer, 'fv-group-caption fv-caption-empty', 'captions',
        zh ? '添加总题注' : 'Add group caption', editGroupCaption);
    }

    group.figures.forEach((figure, index) => {
      const cell = grid.createDiv('fv-subfigure');
      // The parser accepts up to 26 panels. Keep their labels out of saved captions.
      const marker = '(' + String.fromCharCode(97 + index) + ')';
      const savePanel = (caption: string) => save({ index, caption });
      this.addChild(new Surface(cell, plugin, figure, note, 'block', view => save({ index, view }), savePanel, marker));
      const detail = figure.caption;
      if (detail) {
        this.segment(line, 'fv-sub-caption', zh ? '编辑子图题注' : 'Edit subfigure caption',
          marker + ' ' + sentence(detail), () => plugin.captionFigure(detail, savePanel, 'sub'));
      }
    });
    if (append) this.icon(footer, 'fv-add-subfigure', 'image-plus', zh ? '添加子图' : 'Add subfigure', append);
  }

  // Native button boxes interrupt text flow. Keep each action inline and keyboard accessible.
  private segment(line: HTMLElement, cls: string, title: string, text: string, edit: () => void) {
    if (line.hasChildNodes()) line.append(' ');
    const segment = line.createSpan({ cls, text, attr: { role: 'button', tabindex: '0', title,
      'aria-label': title + ' · ' + text } });
    this.registerDomEvent(segment, 'click', event => {
      event.preventDefault();
      event.stopPropagation();
      edit();
    });
    this.registerDomEvent(segment, 'keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) edit();
    });
  }

  private icon(footer: HTMLElement, cls: string, icon: string, title: string, action: () => void) {
    const button = footer.createEl('button', { cls: cls.split(' '), attr: { type: 'button', title, 'aria-label': title } });
    setIcon(button, icon);
    this.registerDomEvent(button, 'click', event => {
      event.preventDefault();
      event.stopPropagation();
      action();
    });
  }
}
