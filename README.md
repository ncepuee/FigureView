# Figure View

在 Obsidian 里看 Visio 图纸和 PowerPoint 幻灯片，点铅笔按钮就能用桌面版 Office 编辑库中的原文件。插件名为 **Figure View**，插件 ID 和代码块语言均为 **`fig-view`**。

## 安装

适用于 Obsidian 桌面版 1.8.7 及以上。Windows 原生预览需要 Windows PowerShell 和对应的 Microsoft Visio 或 PowerPoint 桌面应用。

1. 如果库里启用了 Rich View 或旧版 Figure View，先停用它，避免争用文件扩展名。原来的插件目录和笔记可以保留。
2. 将安装包里的整个 `fig-view` 文件夹复制到库的 `.obsidian/plugins/`。确认能直接看到 `.obsidian/plugins/fig-view/main.js`，同一层还有 `manifest.json` 和 `styles.css`。
3. 重载 Obsidian，在「设置 → 第三方插件」启用 **Figure View**。
4. 旧笔记仍用 `rich-view` 时，在「设置 → Figure View」打开「兼容旧版 rich-view 代码块」，再停用并重新启用 Figure View。这个开关默认关闭。单纯打开旧笔记不会改写正文。

从仓库源码安装时，先按下方的构建步骤生成安装包。GitHub 的源码压缩包不含编译后的 `main.js`。

## 插入和编辑

把 `.vsdx` 或 `.pptx` 放进当前库。在笔记的空行运行命令 **Figure View → 插入图形或幻灯片**，选中附件即可。也可以插入一个空的 `fig-view` 代码块，点击「导入文件」。

在笔记中显示一张 Visio 图纸，路径从库根目录开始。

```fig-view
file=Figures/控制系统框图.vsdx|page-index=1|height=420
```

从同一个演示文稿中选出第 3 张幻灯片。

```fig-view
file=Figures/组会报告.pptx|page-index=3|height=480
```

- 点击底部页签翻页，双击图纸复位。幻灯片使用 Ctrl 加滚轮缩放。点图钉把当前视图写回代码块，点复制生成新的 `fig-view` 块。
- 点击预览下方的**铅笔图标**，或右键点击文件列表中的附件，选择「用 Visio 编辑原文件」或「用 PowerPoint 编辑原文件」。Windows 上直接启动对应的微软应用，保留「用系统默认程序打开」作为独立选项。
- 在 Office 里按 **Ctrl+S** 保存。插件收到库的文件变更事件后，会重新读取内容，更新当前笔记和文件标签页，尽量停留在原页码。另存到新路径时，用文件夹图标切换引用。
- 在文件列表中单击附件可以打开独立预览标签页。如果其他插件占用了扩展名，可在「文件标签页」设置中查看原因。调整后重载插件。
- 保留 draw.io 预览、平移、放大镜、全屏、拖动调整高度、中英文界面和复制为 Visio 对象等功能。

## 代码块参数

参数之间用 `|` 分隔，也可以每行写一个。多篇笔记可引用同一个源文件的不同页。

| 参数 | 用法 |
| --- | --- |
| `file` | 库内路径或能被 Obsidian 解析的文件名。同名文件请用库内完整路径。 |
| `page-index` | 从 1 开始的图纸或幻灯片序号。默认为第 1 页。 |
| `page` | Visio 或 draw.io 的页名，匹配时优先于序号。 |
| `height` | 图块高度，单位为像素，默认 400。 |
| `zoom` | 初始缩放百分数。省略时自动适配。 |
| `offset` | 图纸的平移量，例如 `offset=180,30`。 |
| `render` | 默认优先原生预览。可写 `native`、`visio` 或 `powerpoint`。单个图块使用内置预览时写 `builtin`。 |

## 预览方式与边界

Windows 上默认使用本机 Office 只读打开系统临时目录中的副本。Visio 按页面 ID 导出 300 DPI PNG，PowerPoint 按页码导出长边 3200 像素的 PNG。状态栏标明原生或兼容预览。相同内容的页面在内存中共用预览，导出结束后尝试清理临时文件。

- 只在可信的库和文档上使用 Office 自动化。关闭「优先使用 Office 原生预览」并重新打开视图后，代码块也无法强制启动原生导出。插件不会将图纸或演示文稿上传到渲染服务。draw.io 第三方形状库可按需从 GitHub 下载。
- Office 未安装、导出失败或不在 Windows 环境时，使用内置渲染。复杂图形、字体、嵌入对象和排版可能存在差异。
- 原生预览是静态图。编辑在 Office 窗口中进行。幻灯片动画、放映、旧式 `.ppt` 和 `.vsd` 文件不在支持范围内。
- 图形文件移动或改名时，插件会尝试更新已启用代码块中的 `file=` 引用。兼容开关不会批量把旧围栏改名。Rich Search 如只按旧 ID 查找提供方，需要另行适配。

## 开发与打包

使用 Node.js 24 和 npm，在项目根目录运行下列命令。

```sh
npm ci
npm run lockfile:check
npm run lint
npm test
npm run package
```

`npm run dev` 监听源码变化。`npm run build` 执行类型检查和生产构建。`npm run package` 额外生成可直接复制的 `dist/fig-view/` 和带版本号的 ZIP。

| 位置 | 职责 |
| --- | --- |
| [src/main.ts](src/main.ts) | 插件入口、代码块、选择附件和右键菜单 |
| [src/figureViewer.ts](src/figureViewer.ts) | 预览生命周期、文件监听和刷新 |
| [src/office.ts](src/office.ts) | 查找并启动本机 Office 编辑器 |
| [src/nativeOffice.ts](src/nativeOffice.ts) | 临时副本、串行导出、缓存与 PNG 校验 |
| [src/nativeVisioPreview.ts](src/nativeVisioPreview.ts) | Visio 只读打开、导出并恢复栅格设置 |
| [src/slideViewer.ts](src/slideViewer.ts) | PowerPoint 原生预览、翻页、内置预览回退 |
| [test/](test/) | 参数、代码块、查看器、Office 桥接和文件解析测试 |

## 来源与许可

本项目在 [SdKay/obsidian-rich-view](https://github.com/SdKay/obsidian-rich-view) 的 MIT 授权代码及 Figure View 1.4.0 提交版基础上独立维护。保留原作者版权声明，详见 [LICENSE](LICENSE)。
