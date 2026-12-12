import { App, Modal, Setting } from 'obsidian';

/** Opened only by a deliberate click on a Windows Office action. */
export class OfficeConsent extends Modal {
  constructor(app: App, private readonly zh: boolean, private readonly accept: () => void,
    private readonly editor?: string) {
    super(app);
  }

  onOpen() {
    const { zh, editor } = this;
    this.modalEl.addClass('fv-consent');
    const title = editor
      ? (zh ? '使用 ' + editor + ' 打开原件？' : 'Open the original in ' + editor + '?')
      : (zh ? '为这个库开启 Office 预览？' : 'Enable Office previews for this vault?');
    const detail = editor
      ? (zh ? '本次将通过 Windows PowerShell 在注册表中查找桌面应用，打开库内原文件供编辑。自动预览仍保持关闭。'
        : 'Windows PowerShell will locate the app in the registry and open the original for editing this time. Automatic previews will stay off.')
      : (zh ? '预览图纸和幻灯片时，将通过 Windows PowerShell 调用 Visio 或 PowerPoint。文档副本和页面图片会短暂保存在库外的系统临时目录。可在插件设置中关闭。'
        : 'Previews will run Windows PowerShell and desktop Visio or PowerPoint. A read-only copy and the page image are created in the system temporary folder outside your vault. You can turn this off in settings.');
    this.setTitle(title);
    this.contentEl.createEl('p', { text: detail });
    this.contentEl.createEl('p', { text: zh ? '仅对可信文档使用本机 Office。' : 'Use desktop Office only with trusted documents.' });
    new Setting(this.contentEl)
      .addButton(b => b.setButtonText(zh ? '取消' : 'Cancel').onClick(() => this.close()))
      .addButton(b => b.setButtonText(editor ? (zh ? '仅打开这一次' : 'Open once') : (zh ? '为此库开启' : 'Enable for this vault'))
        .setCta().onClick(() => { this.close(); this.accept(); }));
  }

  onClose() { this.contentEl.empty(); }
}
