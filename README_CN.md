<h1 align="center"><img src="assets/figureview-logo.svg" alt="" width="96" height="96"><br>FigureView</h1>

<p align="center"><a href="README.md">English</a> · <strong>简体中文</strong></p>

<p align="center">在 Obsidian 笔记里看 Visio 图纸和 PowerPoint 幻灯片。用桌面版 Office 编辑原件，保存后预览自动刷新。</p>

<p align="center">
  <a href="https://openai.com/codex/"><img alt="Codex Code Support" src="https://img.shields.io/badge/Codex-Code_Support-orange?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTguMDg2LjQ1N2E2LjEwNSA2LjEwNSAwIDAxMy4wNDYtLjQxNWMxLjMzMy4xNTMgMi41MjEuNzIgMy41NjQgMS43YS4xMTcuMTE3IDAgMDAuMTA3LjAyOWMxLjQwOC0uMzQ2IDIuNzYyLS4yMjQgNC4wNjEuMzY2bC4wNjMuMDMuMTU0LjA3NmMxLjM1Ny43MDMgMi4zMyAxLjc3IDIuOTE4IDMuMTk4LjI3OC42NzkuNDE4IDEuMzg4LjQyMSAyLjEyNmE1LjY1NSA1LjY1NSAwIDAxLS4xOCAxLjYzMS4xNjcuMTY3IDAgMDAuMDQuMTU1IDUuOTgyIDUuOTgyIDAgMDExLjU3OCAyLjg5MWMuMzg1IDEuOTAxLS4wMSAzLjYxNS0xLjE4MyA1LjE0bC0uMTgyLjIyYTYuMDYzIDYuMDYzIDAgMDEtMi45MzQgMS44NTEuMTYyLjE2MiAwIDAwLS4xMDguMTAyYy0uMjU1LjczNi0uNTExIDEuMzY0LS45ODcgMS45OTItMS4xOTkgMS41ODItMi45NjIgMi40NjItNC45NDggMi40NTEtMS41ODMtLjAwOC0yLjk4Ni0uNTg3LTQuMjEtMS43MzZhLjE0NS4xNDUgMCAwMC0uMTQtLjAzMmMtLjUxOC4xNjctMS4wNC4xOTEtMS42MDQuMTg1YTUuOTI0IDUuOTI0IDAgMDEtMi41OTUtLjYyMiA2LjA1OCA2LjA1OCAwIDAxLTIuMTQ2LTEuNzgxYy0uMjAzLS4yNjktLjQwNC0uNTIyLS41NTEtLjgyMWE3Ljc0IDcuNzQgMCAwMS0uNDk1LTEuMjgzIDYuMTEgNi4xMSAwIDAxLS4wMTctMy4wNjQuMTY2LjE2NiAwIDAwLjAwOC0uMDc0LjExNS4xMTUgMCAwMC0uMDM3LS4wNjQgNS45NTggNS45NTggMCAwMS0xLjM4LTIuMjAyIDUuMTk2IDUuMTk2IDAgMDEtLjMzMy0xLjU4OSA2LjkxNSA2LjkxNSAwIDAxLjE4OC0yLjEzMmMuNDUtMS40ODQgMS4zMDktMi42NDggMi41NzctMy40OTMuMjgyLS4xODguNTUtLjMzNC44MDItLjQzOC4yODYtLjEyLjU3My0uMjIuODYxLS4zMDRhLjEyOS4xMjkgMCAwMC4wODctLjA4N0E2LjAxNiA2LjAxNiAwIDAxNS42MzUgMi4zMUM2LjMxNSAxLjQ2NCA3LjEzMi44NDYgOC4wODYuNDU3em0tLjgwNCA3Ljg1YS44NDguODQ4IDAgMDAtMS40NzMuODQybDEuNjk0IDIuOTY1LTEuNjg4IDIuODQ4YS44NDkuODQ5IDAgMDAxLjQ2Ljg2NGwxLjk0LTMuMjcyYS44NDkuODQ5IDAgMDAuMDA3LS44NTRsLTEuOTQtMy4zOTN6bTUuNDQ2IDYuMjRhLjg0OS44NDkgMCAwMDAgMS42OTVoNC44NDhhLjg0OS44NDkgMCAwMDAtMS42OTZoLTQuODQ4eiIvPjwvc3ZnPg==&amp;logoColor=white"></a>
  <a href="https://openai.com/"><img alt="GPT-6.3 Astra · Agent used@1.0.1" src="https://img.shields.io/badge/GPT--6.3_Astra-Agent_used%401.0.1-412991?logo=data:image/svg%2bxml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+T3BlbkFJPC90aXRsZT48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjIuMjgxOSA5LjgyMTFhNS45ODQ3IDUuOTg0NyAwIDAgMC0uNTE1Ny00LjkxMDggNi4wNDYyIDYuMDQ2MiAwIDAgMC02LjUwOTgtMi45QTYuMDY1MSA2LjA1NTEgMCAwIDAgNC45ODA3IDQuMTgxOGE1Ljk4NDcgNS45ODQ3IDAgMCAwLTMuOTk3NyAyLjkgNi4wNDYyIDYuMDQ2MiAwIDAgMCAuNzQyNyA3LjA5NjYgNS45OCA1Ljk4IDAgMCAwIC41MTEgNC45MTA3IDYuMDUxIDYuMDUxIDAgMCAwIDYuNTE0NiAyLjkwMDFBNS45ODQ3IDUuOTg0NyAwIDAgMCAxMy4yNTk5IDI0YTYuMDU1NyA2LjA1NTcgMCAwIDAgNS43NzE4LTQuMjA1OCA1Ljk4OTQgNS45ODk0IDAgMCAwIDMuOTk3Ny0yLjkwMDEgNi4wNTU3IDYuMDU1NyAwIDAgMC0uNzQ3NS03LjA3Mjl6bS05LjAyMiAxMi42MDgxYTQuNDc1NSA0LjQ3NTUgMCAwIDEtMi44NzY0LTEuMDQwOGwuMTQxOS0uMDgwNCA0Ljc3ODMtMi43NTgyYS43OTQ4Ljc5NDggMCAwIDAgLjM5MjctLjY4MTN2LTYuNzM2OWwyLjAyIDEuMTY4NmEuMDcxLjA3MSAwIDAgMSAuMDM4LjA1MnY1LjU4MjZhNC41MDQgNC41MDQgMCAwIDEtNC40OTQ1IDQuNDk0NHptLTkuNjYwNy00LjEyNTRhNC40NzA4IDQuNDcwOCAwIDAgMS0uNTM0Ni0zLjAxMzdsLjE0Mi4wODUyIDQuNzgzIDIuNzU4MmEuNzcxMi43NzEyIDAgMCAwIC43ODA2IDBsNS44NDI4LTMuMzY4NXYyLjMzMjRhLjA4MDQuMDgwNCAwIDAgMS0uMDMzMi4wNjE1TDkuNzQgMTkuOTUwMmE0LjQ5OTIgNC40OTkyIDAgMCAxLTYuMTQwOC0xLjY0NjR6TTIuMzQwOCA3Ljg5NTZhNC40ODUgNC40ODUgMCAwIDEgMi4zNjU1LTEuOTcyOFYxMS42YS43NjY0Ljc2NjQgMCAwIDAgLjM4NzkuNjc2NWw1LjgxNDQgMy4zNTQzLTIuMDIwMSAxLjE2ODVhLjA3NTcuMDc1NyAwIDAgMS0uMDcxIDBsLTQuODMwMy0yLjc4NjVBNC41MDQgNC41MDQgMCAwIDEgMi4zNDA4IDcuODcyem0xNi41OTYzIDMuODU1OEwxMy4xMDM4IDguMzY0IDE1LjExOTIgNy4yYS4wNzU3LjA3NTcgMCAwIDEgLjA3MSAwbDQuODMwMyAyLjc5MTNhNC40OTQ0IDQuNDk0NCAwIDAgMS0uNjc2NSA4LjEwNDJ2LTUuNjc3MmEuNzkuNzkgMCAwIDAtLjQwNy0uNjY3em0yLjAxMDctMy4wMjMxbC0uMTQyLS4wODUyLTQuNzczNS0yLjc4MThhLjc3NTkuNzc1OSAwIDAgMC0uNzg1NCAwTDkuNDA5IDkuMjI5N1Y2Ljg5NzRhLjA2NjIuMDY2MiAwIDAgMSAuMDI4NC0uMDYxNWw0LjgzMDMtMi43ODY2YTQuNDk5MiA0LjQ5OTIgMCAwIDEgNi42ODAyIDQuNjZ6TTguMzA2NSAxMi44NjNsLTIuMDItMS4xNjM4YS4wODA0LjA4MDQgMCAwIDEtLjAzOC0uMDU2N1Y2LjA3NDJhNC40OTkyIDQuNDk5MiAwIDAgMSA3LjM3NTctMy40NTM3bC0uMTQyLjA4MDVMOC43MDQgNS40NTlhLjc5NDguNzk0OCAwIDAgMC0uMzkyNy42ODEzem0xLjA5NzYtMi4zNjU0bDIuNjAyLTEuNDk5OCAyLjYwNjkgMS40OTk4djIuOTk5NGwtMi41OTc0IDEuNDk5Ny0yLjYwNjctMS40OTk3WiIvPjwvc3ZnPg==&amp;logoColor=white"></a>
  <a href="https://www.hust.edu.cn/"><img alt="HUST Created Location" src="https://img.shields.io/endpoint?url=https%3A%2F%2Fgist.githubusercontent.com%2Fncepuee%2Fe394cf76b255550ed1db93e6a0f69ae1%2Fraw%2FHUSTBadge.json"></a>
</p>

<p align="center">
  <a href="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/ncepuee/FigureView/releases/tag/1.0.1"><img alt="Release v1.0.1" src="https://img.shields.io/badge/Release-v1.0.1-117a65"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License-MIT-176bb5"></a>
  <a href="https://obsidian.md/download"><img alt="Obsidian Desktop 1.8.7+" src="https://img.shields.io/badge/Obsidian_Desktop-1.8.7%2B-7748e6?logo=obsidian&amp;logoColor=white"></a>
  <img alt="Windows macOS Linux" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-0078D4">
  <a href="https://github.com/ncepuee/FigureView/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ncepuee/FigureView?logo=github&amp;cacheSeconds=86400"></a>
</p>

<p align="center"><a href="https://github.com/ncepuee/FigureView/releases/tag/1.0.1">下载</a> · <a href="#安装">安装</a> · <a href="#插入和编辑">使用示例</a> · <a href="doc/README.md">使用手册</a> · <a href="CHANGELOG.md">更新日志</a> · <a href="https://github.com/ncepuee/FigureView/issues">反馈</a></p>

## 概览

一份源文件可以在多篇笔记里引用。项目方案里放第 2 页，组会记录里放第 5 页。在 Office 中修改并保存原件后，相关预览都会更新。

| 文件 | 查看方式 | 点击铅笔后 |
| --- | --- | --- |
| Visio `.vsdx` | 按页名或页码看图纸 | 在 Windows 上用 Visio 编辑原件 |
| PowerPoint `.pptx` | 按页码看静态幻灯片 | 在 Windows 上用 PowerPoint 编辑原件 |
| draw.io `.drawio` | 用内置预览查看基本图形和多页内容 | 用系统关联应用打开 |

在 Obsidian 的插件列表中，名称是 **Figure View**，插件 ID 和代码块语言均为 **`fig-view`**。需要 Obsidian 桌面版 1.8.7 及以上。Windows 原生预览需要安装对应的 Office 桌面应用。在其他桌面系统上，铅笔会调用系统默认应用。

## 安装

1. 在笔记库中创建 `.obsidian/plugins/fig-view/` 文件夹。使用自定义配置目录时，将 `.obsidian` 替换为自己的目录名。
2. 将 [main.js](https://github.com/ncepuee/FigureView/releases/download/1.0.1/main.js)、[manifest.json](https://github.com/ncepuee/FigureView/releases/download/1.0.1/manifest.json) 和 [styles.css](https://github.com/ncepuee/FigureView/releases/download/1.0.1/styles.css) 放进该文件夹。可对照[发布说明](https://github.com/ncepuee/FigureView/releases/tag/1.0.1)核验 SHA-256。
3. 重载 Obsidian，在「设置 → 第三方插件」里启用 **Figure View**。
4. Windows 默认使用内置预览。只在可信的笔记库里，点击预览区的显示器图标并选择「为此库开启」，或在设置中启用「使用本机 Office 生成预览」。关闭自动预览时，点击铅笔可选择「仅打开这一次」。从 1.0.0 升级后也需重新选择是否开启。

Windows、macOS 和 Linux 使用同一套文件。手动更新时先停用插件，替换上述三个文件即可，保留 `data.json` 中的个人设置。需要一键解压的用户可登录 GitHub，在[标签构建记录](https://github.com/ncepuee/FigureView/actions/workflows/ci.yml?query=branch%3A1.0.1)的 Artifacts 中下载 `fig-view-1.0.1.zip`。ZIP 保留 90 天，发布页的三个独立文件仍可长期下载。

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
- **原生预览**　Windows 默认关闭「使用本机 Office 生成预览」。开启后，插件通过随包提供的 Windows PowerShell 脚本调用 Office，在库外的系统临时目录中只读打开文档副本，导出当前页 PNG，结束时尝试清理副本和图片。点击铅笔时会查询 Windows 注册表定位 Office，打开库内原件。请只预览可信文件，若不希望自动调用 Office，可关闭此开关。
- **笔记修改**　选择或更换附件、点击图钉会修改对应代码块。默认开启「跟踪附件路径」，移动或重命名文件和文件夹时，会更新笔记中精确匹配的完整路径。首次跟踪移动时建立内存索引。后续只检查新增或修改的笔记和匹配引用。关闭跟踪即可清空索引。
- **文件选择与剪贴板**　打开文件选择器时会列出库中支持的附件。仅在点击复制按钮时写入当前代码块，不读取剪贴板。
- **显示范围**　内置预览支持基础形状、线条、文本和部分幻灯片图片。复杂模具、组合、母版、公式、字体和特效可能缺失或与原件有差异。预览不播放动画，Office 编辑在外部应用中进行。不支持加密文档及超过 128 MiB 的文件，内部 XML 和媒体文件另有大小限制。

## 开发

使用 Node.js 24 和 npm，依次运行 `npm ci`、`npm run lint`、`npm test`、`npm run package`、`npm run verify`。发布附件位于 `dist/release/`。运行 `npm run dev` 可在修改代码时自动构建。

[完整手册](doc/README.md) · [排查问题](doc/Troubleshooting.md) · [代码架构](ARCHITECTURE.md) · [参与开发](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [发布检查](RELEASE-CHECKLIST.md)

## 许可

FigureView 由 [ncepuee](https://github.com/ncepuee) 维护，按照 [MIT 许可证](LICENSE) 发布。
