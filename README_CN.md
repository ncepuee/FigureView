<h1 align="center"><img src="assets/figureview-logo.svg" alt="" width="96" height="96"><br>FigureView</h1>

<p align="center"><a href="README.md">English</a> · <strong>简体中文</strong></p>

<p align="center">在 Obsidian 笔记里看 Visio 图纸和 PowerPoint 幻灯片。用桌面版 Office 编辑原件，保存后预览自动刷新。</p>

<p align="center">
  <a href="https://openai.com/codex/"><img alt="Codex Code Support" src="https://img.shields.io/badge/Codex-Code_Support-1d2433"></a>
  <a href="https://openai.com/"><img alt="GPT-6.3 Astra · 1.0.0" src="https://img.shields.io/badge/GPT--6.3_Astra-Agent_label%401.0.0-6753d9"></a>
  <a href="https://github.com/ncepuee/FigureView/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ncepuee/FigureView?logo=github&amp;cacheSeconds=86400"></a>
</p>

<p align="center">
  <a href="https://github.com/ncepuee/FigureView/releases/tag/1.0.0"><img alt="Release v1.0.0" src="https://img.shields.io/badge/Release-v1.0.0-117a65"></a>
  <a href="https://obsidian.md/download"><img alt="Obsidian Desktop 1.8.7+" src="https://img.shields.io/badge/Obsidian_Desktop-1.8.7%2B-7748e6?logo=obsidian&amp;logoColor=white"></a>
  <a href="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License-MIT-176bb5"></a>
</p>

<p align="center"><a href="https://github.com/ncepuee/FigureView/releases/download/1.0.0/fig-view-1.0.0.zip">下载安装包</a> · <a href="#安装">安装</a> · <a href="#插入和编辑">使用示例</a> · <a href="doc/README.md">使用手册</a> · <a href="CHANGELOG.md">更新日志</a> · <a href="https://github.com/ncepuee/FigureView/issues">反馈</a></p>

## 概览

一份源文件可以在多篇笔记里引用。项目方案里放第 2 页，组会记录里放第 5 页。在 Office 中修改并保存原件后，相关预览都会更新。

| 文件 | 查看方式 | 点击铅笔后 |
| --- | --- | --- |
| Visio `.vsdx` | 按页名或页码看图纸 | 在 Windows 上用 Visio 编辑原件 |
| PowerPoint `.pptx` | 按页码看静态幻灯片 | 在 Windows 上用 PowerPoint 编辑原件 |
| draw.io `.drawio` | 用内置预览查看基本图形和多页内容 | 用系统关联应用打开 |

在 Obsidian 的插件列表中，名称是 **Figure View**，插件 ID 和代码块语言均为 **`fig-view`**。需要 Obsidian 桌面版 1.8.7 及以上。Windows 原生预览需要安装对应的 Office 桌面应用。在其他桌面系统上，铅笔会调用系统默认应用。

## 安装

1. 下载 [FigureView 1.0.0 安装包](https://github.com/ncepuee/FigureView/releases/download/1.0.0/fig-view-1.0.0.zip)。
2. 把解压后的 `fig-view` 放进库的 `.obsidian/plugins/`，确认 `.obsidian/plugins/fig-view/main.js` 与 `manifest.json` 和 `styles.css` 同级。
3. 重载 Obsidian，在「设置 → 第三方插件」启用 **Figure View**。仅启用你信任的插件，并打开来源可靠的文档。

Windows、macOS（Apple 芯片和 Intel）和 Linux 共用一个 ZIP。[持续集成](https://github.com/ncepuee/FigureView/actions/workflows/ci.yml) 在四台运行器上分别启动 Obsidian 测试该安装包，并核对所有发布文件的校验值。

手动更新时先停用插件，替换上述三个文件。保留原有的 `data.json` 即可继续使用自己的偏好设置。

## 插入和编辑

先将文件放进库内。打开笔记，调出命令面板，运行「Figure View → 插入图纸或幻灯片」。选好文件后，在实时预览模式下将光标移出代码块，或切换到阅读视图。

也可以手动填写路径，例如展示组会报告第 3 页。

```fig-view
file=Figures/组会报告.pptx|page-index=3|height=420
```

Visio 图纸可以直接指定页名。

```fig-view
file=Figures/电力系统.vsdx|page=控制回路|height=500
```

- **浏览**　通过下拉框或左右按钮翻页。在文件列表中单击附件，可打开独立预览标签页。
- **看细节**　按住 Ctrl 或 Cmd 滚动鼠标滚轮缩放，拖拽画面平移，双击画面复位。拖动嵌入框底边可以调节高度。
- **固定视图**　点击图钉，把页码、缩放、偏移和高度写回当前代码块。点击复制可将同一视图放到另一篇笔记。
- **编辑原件**　点击铅笔，在桌面应用中修改原文件并保存。预览会跟随磁盘上的文件变化刷新。Windows 文件右键菜单还可以选择「用系统应用打开」。

## 代码块参数

参数之间可用竖线或换行分隔。空白 `fig-view` 代码块会显示选文件按钮。

| 参数 | 示例 | 含义 |
| --- | --- | --- |
| `file` | `Figures/主接线.vsdx` | 从库根目录开始的完整相对路径，便于跟踪移动和改名 |
| `page-index` | `2` | 从 1 开始的页码 |
| `page` | `总览` | 页名，精确匹配时优先于页码 |
| `height` | `420` | 嵌入区高度，范围为 150 至 1800 像素 |
| `zoom` 和 `offset` | `125` 和 `10,-20` | 缩放百分比，以及水平和垂直偏移像素 |
| `render` | `builtin` | `auto` 使用默认设置，`builtin` 只用内置预览，`native` 在全局允许时优先使用 Office |

## 隐私与兼容性

- **本地处理**　插件不发起网络请求、不收集遥测，也不需要注册账号或订阅。Office 桌面应用需要单独安装并取得许可，其网络和文档策略由应用自身管理。
- **原生预览**　Windows 默认开启「使用本机 Office 生成预览」。插件通过随包提供的 Windows PowerShell 脚本调用 Office，在库外的系统临时目录中只读打开文档副本，导出当前页 PNG，结束时尝试清理副本和图片。点击铅笔时会查询 Windows 注册表定位 Office，打开库内原件。请只预览可信文件，若不希望自动调用 Office，可关闭此开关。
- **笔记修改**　选择或更换附件、点击图钉会修改对应代码块。默认开启「跟踪附件路径」，移动或重命名文件和文件夹时，会更新笔记中精确匹配的完整路径。可在设置里关闭。
- **显示范围**　内置预览支持基础形状、线条、文本和部分幻灯片图片。复杂模具、组合、母版、公式、字体和特效可能缺失或与原件有差异。预览不播放动画，Office 编辑在外部应用中进行。不支持加密文档及超过 128 MiB 的文件，内部 XML 和媒体文件另有大小限制。

## 开发

使用 Node.js 24 和 npm，依次运行 `npm ci`、`npm run lint`、`npm test`、`npm run package`、`npm run verify`。发布附件位于 `dist/release/`。运行 `npm run dev` 可在修改代码时自动构建。

[完整手册](doc/README.md) · [排查问题](doc/Troubleshooting.md) · [代码架构](ARCHITECTURE.md) · [参与开发](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [发布检查](RELEASE-CHECKLIST.md)

## 许可

FigureView 由 [ncepuee](https://github.com/ncepuee) 维护，按照 [MIT 许可证](LICENSE) 发布。
