import { getLanguage } from 'obsidian';

export interface Preferences {
  locale: 'en' | 'zh' | 'auto';
  office: boolean;
  diagrams: boolean;
  slides: boolean;
  flowcharts: boolean;
  follow: boolean;
}

export function preferences(data: unknown): Preferences {
  const p = data && typeof data === 'object' ? data as Record<string, unknown> : {};
  const toggled = (key: string, value: boolean) => typeof p[key] === 'boolean' ? p[key] : value;
  return {
    locale: p.locale === 'en' || p.locale === 'zh' ? p.locale : 'auto',
    office: toggled('office', p.nativeOffice !== false),
    diagrams: toggled('diagrams', true), slides: toggled('slides', true),
    flowcharts: toggled('flowcharts', true), follow: toggled('follow', true)
  };
}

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
    next: zh ? '下一页' : 'Next page',
    previous: zh ? '上一页' : 'Previous page',
    goto: zh ? '选择页面' : 'Select page',
    fit: zh ? '适应窗口' : 'Fit to view',
    plus: zh ? '放大' : 'Zoom in',
    minus: zh ? '缩小' : 'Zoom out',
    refresh: zh ? '重新加载' : 'Reload preview',
    expand: zh ? '大图预览' : 'Expand preview',
    pin: zh ? '将当前视图写回笔记' : 'Save current view in note',
    copy: zh ? '复制当前代码块' : 'Copy current block',
    copied: zh ? '已复制代码块' : 'Block copied',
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
    fallback: zh ? '原生导出不可用 · 基础预览' : 'Office unavailable · Basic preview',
    sizeLimit: zh ? '文件超过 128 MiB' : 'File exceeds 128 MiB',
    external: zh ? '用系统应用打开' : 'Open in default app',
    edit: (app: string) => zh ? '使用 ' + app + ' 编辑原件' : 'Edit original in ' + app
  };
}
