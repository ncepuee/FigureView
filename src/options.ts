import { getLanguage } from 'obsidian';
import type { Preferences } from './preferences';

export function chinese(p: Preferences) {
  if (p.locale !== 'auto') return p.locale === 'zh';
  return getLanguage().toLowerCase().startsWith('zh');
}

export function labels(p: Preferences) {
  const zh = chinese(p);
  return {
    choose: zh ? '选择库内文件' : 'Choose file from vault',
    insert: zh ? '插入图纸或幻灯片' : 'Insert a diagram or slide',
    swap: zh ? '更换文件' : 'Change file',
    reveal: zh ? '在文件夹中显示原件' : 'Show original in folder',
    locate: zh ? '在 Obsidian 文件列表中定位原件' : 'Reveal original in the file explorer',
    explorerUnavailable: zh ? '请先打开左侧的「文件列表」，也可以点击文件夹图标在系统中定位原件。' :
      'Open the Files pane first, or use the folder icon to locate the original on your computer.',
    revealFailed: zh ? '无法定位原件，请检查文件是否已移动或删除。' :
      'Could not locate the original. Check whether it was moved or deleted.',
    rename: zh ? '重命名原件' : 'Rename file',
    caption: zh ? '编辑题注' : 'Edit caption',
    next: zh ? '下一页' : 'Next page',
    previous: zh ? '上一页' : 'Previous page',
    goto: zh ? '选择页面' : 'Select page',
    fit: zh ? '适应窗口' : 'Fit to view',
    plus: zh ? '放大' : 'Zoom in',
    minus: zh ? '缩小' : 'Zoom out',
    refresh: zh ? '重新加载' : 'Reload preview',
    expand: zh ? '大图预览' : 'Expand preview',
    pin: zh ? '将当前视图写回笔记' : 'Save current view in note',
    copy: zh ? '显示代码块' : 'Show block',
    hint: zh ? '按 Ctrl+C 或 ⌘C 复制选中的代码块。' : 'Press Ctrl+C or ⌘C to copy the selected block.',
    path: zh ? '输入库内文件路径，例如 Figures/组会.pptx。也可在文件列表中右键文件，选择「显示代码块」。' : 'Enter a vault path such as Figures/Overview.pptx. You can also right-click a file and choose Show block.',
    cancel: zh ? '取消' : 'Cancel',
    close: zh ? '关闭' : 'Close',
    confirm: zh ? '确定' : 'Use file',
    resize: zh ? '拖动调整高度' : 'Drag to resize',
    opening: zh ? '正在读取文件…' : 'Reading file…',
    drawing: zh ? '正在生成预览…' : 'Rendering preview…',
    missing: zh ? '找不到库内文件，请重新选择。' : 'File not found in this vault. Choose another file.',
    invalid: zh ? '无法预览。请检查文件格式、大小或加密状态。' : 'Cannot preview. Check file format, size or encryption.',
    failed: zh ? '无法完成操作。请检查文件与桌面应用。' : 'Action failed. Check the file and desktop app.',
    changed: zh ? '笔记已变化，未覆盖内容。' : 'The block changed. Your note was left untouched.',
    saved: zh ? '已保存视图' : 'View saved',
    native: zh ? '原生预览' : 'Native preview',
    local: zh ? '本地预览' : 'Built-in preview',
    fallback: zh ? '原生预览不可用 · 内置预览' : 'Native preview unavailable · Built-in preview',
    sizeLimit: zh ? '文件超过 128 MiB' : 'File exceeds 128 MiB',
    external: zh ? '用系统应用打开' : 'Open in default app'
  };
}
