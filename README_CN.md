<h1 align="center"><img src="assets/figureview-logo.svg" alt="" width="96" height="96"><br>FigureView</h1>

<p align="center"><a href="README.md">English</a> · <strong>简体中文</strong></p>

<p align="center">在 Obsidian 中嵌入 Visio、PowerPoint 和 draw.io 图，编排子图与题注，并用默认应用编辑原件。</p>

<p align="center">
  <a href="https://openai.com/codex/"><img alt="Codex Code Support" src="https://img.shields.io/badge/Codex-Code_Support-orange?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTguMDg2LjQ1N2E2LjEwNSA2LjEwNSAwIDAxMy4wNDYtLjQxNWMxLjMzMy4xNTMgMi41MjEuNzIgMy41NjQgMS43YS4xMTcuMTE3IDAgMDAuMTA3LjAyOWMxLjQwOC0uMzQ2IDIuNzYyLS4yMjQgNC4wNjEuMzY2bC4wNjMuMDMuMTU0LjA3NmMxLjM1Ny43MDMgMi4zMyAxLjc3IDIuOTE4IDMuMTk4LjI3OC42NzkuNDE4IDEuMzg4LjQyMSAyLjEyNmE1LjY1NSA1LjY1NSAwIDAxLS4xOCAxLjYzMS4xNjcuMTY3IDAgMDAuMDQuMTU1IDUuOTgyIDUuOTgyIDAgMDExLjU3OCAyLjg5MWMuMzg1IDEuOTAxLS4wMSAzLjYxNS0xLjE4MyA1LjE0bC0uMTgyLjIyYTYuMDYzIDYuMDYzIDAgMDEtMi45MzQgMS44NTEuMTYyLjE2MiAwIDAwLS4xMDguMTAyYy0uMjU1LjczNi0uNTExIDEuMzY0LS45ODcgMS45OTItMS4xOTkgMS41ODItMi45NjIgMi40NjItNC45NDggMi40NTEtMS41ODMtLjAwOC0yLjk4Ni0uNTg3LTQuMjEtMS43MzZhLjE0NS4xNDUgMCAwMC0uMTQtLjAzMmMtLjUxOC4xNjctMS4wNC4xOTEtMS42MDQuMTg1YTUuOTI0IDUuOTI0IDAgMDEtMi41OTUtLjYyMiA2LjA1OCA2LjA1OCAwIDAxLTIuMTQ2LTEuNzgxYy0uMjAzLS4yNjktLjQwNC0uNTIyLS41NTEtLjgyMWE3Ljc0IDcuNzQgMCAwMS0uNDk1LTEuMjgzIDYuMTEgNi4xMSAwIDAxLS4wMTctMy4wNjQuMTY2LjE2NiAwIDAwLjAwOC0uMDc0LjExNS4xMTUgMCAwMC0uMDM3LS4wNjQgNS45NTggNS45NTggMCAwMS0xLjM4LTIuMjAyIDUuMTk2IDUuMTk2IDAgMDEtLjMzMy0xLjU4OSA2LjkxNSA2LjkxNSAwIDAxLjE4OC0yLjEzMmMuNDUtMS40ODQgMS4zMDktMi42NDggMi41NzctMy40OTMuMjgyLS4xODguNTUtLjMzNC44MDItLjQzOC4yODYtLjEyLjU3My0uMjIuODYxLS4zMDRhLjEyOS4xMjkgMCAwMC4wODctLjA4N0E2LjAxNiA2LjAxNiAwIDAxNS42MzUgMi4zMUM2LjMxNSAxLjQ2NCA3LjEzMi44NDYgOC4wODYuNDU3em0tLjgwNCA3Ljg1YS44NDguODQ4IDAgMDAtMS40NzMuODQybDEuNjk0IDIuOTY1LTEuNjg4IDIuODQ4YS44NDkuODQ5IDAgMDAxLjQ2Ljg2NGwxLjk0LTMuMjcyYS44NDkuODQ5IDAgMDAuMDA3LS44NTRsLTEuOTQtMy4zOTN6bTUuNDQ2IDYuMjRhLjg0OS44NDkgMCAwMDAgMS42OTVoNC44NDhhLjg0OS44NDkgMCAwMDAtMS42OTZoLTQuODQ4eiIvPjwvc3ZnPg==&amp;logoColor=white"></a>
  <a href="https://openai.com/"><img alt="GPT-6.3 Astra · Agent used@1.1.0" src="https://img.shields.io/badge/GPT--6.3_Astra-Agent_used%401.1.0-412991?logo=data:image/svg%2bxml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+T3BlbkFJPC90aXRsZT48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjIuMjgxOSA5LjgyMTFhNS45ODQ3IDUuOTg0NyAwIDAgMC0uNTE1Ny00LjkxMDggNi4wNDYyIDYuMDQ2MiAwIDAgMC02LjUwOTgtMi45QTYuMDY1MSA2LjA1NTEgMCAwIDAgNC45ODA3IDQuMTgxOGE1Ljk4NDcgNS45ODQ3IDAgMCAwLTMuOTk3NyAyLjkgNi4wNDYyIDYuMDQ2MiAwIDAgMCAuNzQyNyA3LjA5NjYgNS45OCA1Ljk4IDAgMCAwIC41MTEgNC45MTA3IDYuMDUxIDYuMDUxIDAgMCAwIDYuNTE0NiAyLjkwMDFBNS45ODQ3IDUuOTg0NyAwIDAgMCAxMy4yNTk5IDI0YTYuMDU1NyA2LjA1NTcgMCAwIDAgNS43NzE4LTQuMjA1OCA1Ljk4OTQgNS45ODk0IDAgMCAwIDMuOTk3Ny0yLjkwMDEgNi4wNTU3IDYuMDU1NyAwIDAgMC0uNzQ3NS03LjA3Mjl6bS05LjAyMiAxMi42MDgxYTQuNDc1NSA0LjQ3NTUgMCAwIDEtMi44NzY0LTEuMDQwOGwuMTQxOS0uMDgwNCA0Ljc3ODMtMi43NTgyYS43OTQ4Ljc5NDggMCAwIDAgLjM5MjctLjY4MTN2LTYuNzM2OWwyLjAyIDEuMTY4NmEuMDcxLjA3MSAwIDAgMSAuMDM4LjA1MnY1LjU4MjZhNC41MDQgNC41MDQgMCAwIDEtNC40OTQ1IDQuNDk0NHptLTkuNjYwNy00LjEyNTRhNC40NzA4IDQuNDcwOCAwIDAgMS0uNTM0Ni0zLjAxMzdsLjE0Mi4wODUyIDQuNzgzIDIuNzU4MmEuNzcxMi43NzEyIDAgMCAwIC43ODA2IDBsNS44NDI4LTMuMzY4NXYyLjMzMjRhLjA4MDQuMDgwNCAwIDAgMS0uMDMzMi4wNjE1TDkuNzQgMTkuOTUwMmE0LjQ5OTIgNC40OTkyIDAgMCAxLTYuMTQwOC0xLjY0NjR6TTIuMzQwOCA3Ljg5NTZhNC40ODUgNC40ODUgMCAwIDEgMi4zNjU1LTEuOTcyOFYxMS42YS43NjY0Ljc2NjQgMCAwIDAgLjM4NzkuNjc2NWw1LjgxNDQgMy4zNTQzLTIuMDIwMSAxLjE2ODVhLjA3NTcuMDc1NyAwIDAgMS0uMDcxIDBsLTQuODMwMy0yLjc4NjVBNC41MDQgNC41MDQgMCAwIDEgMi4zNDA4IDcuODcyem0xNi41OTYzIDMuODU1OEwxMy4xMDM4IDguMzY0IDE1LjExOTIgNy4yYS4wNzU3LjA3NTcgMCAwIDEgLjA3MSAwbDQuODMwMyAyLjc5MTNhNC40OTQ0IDQuNDk0NCAwIDAgMS0uNjc2NSA4LjEwNDJ2LTUuNjc3MmEuNzkuNzkgMCAwIDAtLjQwNy0uNjY3em0yLjAxMDctMy4wMjMxbC0uMTQyLS4wODUyLTQuNzczNS0yLjc4MThhLjc3NTkuNzc1OSAwIDAgMC0uNzg1NCAwTDkuNDA5IDkuMjI5N1Y2Ljg5NzRhLjA2NjIuMDY2MiAwIDAgMSAuMDI4NC0uMDYxNWw0LjgzMDMtMi43ODY2YTQuNDk5MiA0LjQ5OTIgMCAwIDEgNi42ODAyIDQuNjZ6TTguMzA2NSAxMi44NjNsLTIuMDItMS4xNjM4YS4wODA0LjA4MDQgMCAwIDEtLjAzOC0uMDU2N1Y2LjA3NDJhNC40OTkyIDQuNDk5MiAwIDAgMSA3LjM3NTctMy40NTM3bC0uMTQyLjA4MDVMOC43MDQgNS40NTlhLjc5NDguNzk0OCAwIDAgMC0uMzkyNy42ODEzem0xLjA5NzYtMi4zNjU0bDIuNjAyLTEuNDk5OCAyLjYwNjkgMS40OTk4djIuOTk5NGwtMi41OTc0IDEuNDk5Ny0yLjYwNjctMS40OTk3WiIvPjwvc3ZnPg==&amp;logoColor=white"></a>
  <a href="https://github.com/ncepuee/FigureView/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ncepuee/FigureView?logo=github&amp;cacheSeconds=86400"></a>
</p>

<p align="center">
  <a href="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/ncepuee/FigureView/releases/tag/1.1.0"><img alt="Release v1.1.0" src="https://img.shields.io/badge/Release-v1.1.0-117a65"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License-MIT-176bb5"></a>
  <a href="https://obsidian.md/download"><img alt="Obsidian Desktop 1.8.7+" src="https://img.shields.io/badge/Obsidian_Desktop-1.8.7%2B-7748e6?logo=obsidian&amp;logoColor=white"></a>
  <img alt="Windows macOS Linux" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-0078D4">
  <a href="https://www.hust.edu.cn/"><img alt="HUST Created Location" src="https://img.shields.io/endpoint?url=https%3A%2F%2Fgist.githubusercontent.com%2Fncepuee%2Fe394cf76b255550ed1db93e6a0f69ae1%2Fraw%2FHUSTBadge.json"></a>
</p>

<p align="center"><a href="https://github.com/ncepuee/FigureView/releases/tag/1.1.0">下载</a> · <a href="https://community.obsidian.md/plugins/fig-view">社区插件</a> · <a href="#安装">安装</a> · <a href="#插入和编辑">使用示例</a> · <a href="doc/Memory-Preview.md">内存预览</a> · <a href="doc/README.md">使用手册</a> · <a href="CHANGELOG.md">更新日志</a> · <a href="https://github.com/ncepuee/FigureView/issues">反馈</a></p>

## 概览

一份可编辑的图纸可以嵌入多篇笔记，每处展示不同的页面和视图。Windows、macOS 和 Linux 都能离线使用内置预览，无需安装 Office，也不会生成预览文件。

![Obsidian 中的 FigureView 并排展示公园步行路线和上午行程，两幅 draw.io 图共用一条题注](assets/park-walk.png)

| 原件 | 页面选择 | 点击铅笔后 |
| --- | --- | --- |
| Visio `.vsdx` | 按页名或页码 | 用默认的 VSDX 编辑器打开，例如 Visio |
| PowerPoint `.pptx` | 按幻灯片序号 | 用默认的 PPTX 编辑器打开，例如 PowerPoint |
| draw.io `.drawio` | 按页码 | 用系统关联的应用打开 |

> **[1.1.0 新功能](https://github.com/ncepuee/FigureView/releases/tag/1.1.0)**　用独立的 [Windows 助手](doc/Memory-Preview.md)在内存中预览 Office 页面。点击文件名可重命名原件，单图和组图都能在笔记里编辑题注。

## 安装

在「设置 → 第三方插件」中找到并启用 [Figure View](https://community.obsidian.md/plugins/fig-view)。插件需要 Obsidian 桌面版 1.8.7 或更高版本，插件 ID 与 Markdown 代码块语言都是 **`fig-view`**。

手动安装 **1.1.0** 时，将 [main.js](https://github.com/ncepuee/FigureView/releases/download/1.1.0/main.js)、[manifest.json](https://github.com/ncepuee/FigureView/releases/download/1.1.0/manifest.json) 和 [styles.css](https://github.com/ncepuee/FigureView/releases/download/1.1.0/styles.css) 放进库根目录下的 `.obsidian/plugins/fig-view/`。如已自定义配置目录，请替换 `.obsidian`。对照[发布说明](https://github.com/ncepuee/FigureView/releases/tag/1.1.0)核验 SHA-256，重载 Obsidian 并启用插件。三个桌面系统使用同一套安装文件。手动更新前先停用插件，保留 `data.json` 中的个人设置。

**从 1.0.2 升级**　原有代码块和库内页图可以继续使用。切换到内存预览前请单独停止旧导出脚本。升级不会删除已有 PNG。详见[安装与迁移](doc/Installation.md)。

## Office 原生内存预览

需要查看复杂图纸或幻灯片版式时，可让已安装的 Office 应用按需渲染当前页。FigureView 在内存中缓存页图，不将 PNG 或文档副本写入磁盘。社区插件不含助手程序。如需使用，请从对应版本的源码单独构建助手，每次使用时手动启动并配对。

1. 如果[旧版导出脚本](doc/Office-Exporter.md)还在监视文件，**先在脚本窗口按 Ctrl+C 停止导出**。升级插件或更改插件设置都无法停止独立运行的脚本。
2. 在装有 .NET Framework 4.8 的 64 位 Windows 上，将 [1.1.0 源码](https://github.com/ncepuee/FigureView/tree/1.1.0)放在笔记库之外。检查[助手源码](office/memory/)后，在仓库根目录用 PowerShell 运行 `.\office\Build-Memory.ps1`，再手动运行 `.\dist\FigureView-Memory.exe`。
3. 仅选择库内可信的 `.vsdx` 和 `.pptx` 文件。助手分别检测 Visio 和 PowerPoint。缺少某个应用时，对应格式使用内置预览。
4. 在 Obsidian 中运行「Figure View → 连接 Office 预览」，手动粘贴助手显示的随机会话码。请妥善保管连接码，预览期间保持助手运行。移动或重命名原件后，请重启助手，重新选择文件并用新的会话码连接。
5. 使用结束后，运行「Figure View → 断开 Office 预览」，再在助手窗口按 Ctrl+C 停止助手。

连接期间，插件忽略旧版页图。助手无法渲染时，插件回退到内置预览。断开后，如已启用库内页图设置，插件可以继续只读使用 `FigureView Previews/` 中的已有图片。插件不会自动删除旧图。详见[内存预览指南](doc/Memory-Preview.md)。

## 插入和编辑

把文件放进笔记库。在笔记中运行「Figure View → 插入图纸或幻灯片」，输入库内完整路径。也可以在文件列表中右键附件，选择「显示代码块」，按 Ctrl+C 或 ⌘C 复制后粘贴。移开光标或切到阅读视图即可预览。

要展示公园出游计划的第 3 张幻灯片，请将示例路径替换为你的演示文稿在库中的路径。

```fig-view
file=Figures/公园出游.pptx|page-index=3|height=420
```

要标出公园北门的集合点，可以按页名选中 Visio 导览图中的「北门」页，再为这次嵌入添加题注。

```fig-view
file=Figures/公园导览.vsdx|page=北门|height=500|caption=图 2　北门集合点
```

- **浏览**　用下拉框或左右按钮翻页。在文件列表中单击附件，可打开独立标签页。
- **查看细节**　拖拽画面平移，按住 Ctrl 或 Cmd 滚动鼠标滚轮缩放，双击复位。拖动嵌入框底边可调节高度。点击图钉把视图写回笔记。
- **定位原件**　点击图左上角的文件夹，在系统文件管理器中显示原件。点击旁边的树形图标，在 Obsidian 的「文件列表」中展开目录并高亮原件，当前笔记保持打开。悬停可查看库内路径。要换一份文件，请点击文件名右侧的双箭头。
- **编辑原件**　点击铅笔，用系统默认应用编辑。在 Windows 上将 VSDX 和 PPTX 分别关联到 Visio 和 PowerPoint，即可直接打开对应应用。
- **重命名原件**　点击预览上方的文件名，确认后会修改库内真实文件名，扩展名固定。默认只跟踪本次会话中显示过图纸的笔记，更新其中精确匹配的路径。未打开的笔记请另行核对。可关闭「跟踪已预览笔记中的附件路径」。
- **编辑题注**　点击「编辑题注」按钮或已有题注。保存只修改当前代码块。同一页图在不同嵌入位置可以使用不同的题注。

### 一张图包含多个子图

如果标号已经画在 Visio 或 PPT 里，点击 **编辑题注**，填写图号和题名。点击 **插入子图标号**，输入第一项说明，再点击一次输入第二项。保存前能预览整段文字。

> 图 3　野餐地点。 (a) 池塘边。 (b) 草坪上。

### 多张图共用一个图号

要试用上图的布局，请在笔记库的 `Figures` 文件夹中准备两份 draw.io 文件，分别命名为 `Route.drawio` 和 `Schedule.drawio`。先嵌入路线图，填入题注 `Fig. 1. A walk in the park`，再点击 **添加子图**，输入 `Figures/Schedule.drawio`。

原题注会成为总题注。点击 **(a)** 和 **(b)**，分别填入 `Walking route` 和 `Morning schedule`，无需手写标号。也可以直接将下方代码块粘贴到笔记中。示例沿用截图中的英文，点击组图下方的任一段题注即可改成中文。

```fig-view
file=Figures/Route.drawio|page-index=1|caption=Walking route
file=Figures/Schedule.drawio|page-index=1|caption=Morning schedule
group-caption=Fig. 1. A walk in the park
columns=2
```

> Fig. 1. A walk in the park. (a) Walking route. (b) Morning schedule.

## 代码块参数

单图参数用竖线或换行分隔。组图中，每个文件及其参数各占一行，总题注和列数分别另起一行。空白 `fig-view` 代码块可用于输入路径。

| 参数 | 示例 | 含义 |
| --- | --- | --- |
| `file` | `Figures/公园导览.vsdx` | 从库根目录开始的完整相对路径，便于跟踪移动和改名 |
| `page-index` | `2` | 从 1 开始的页码 |
| `page` | `北门` | 页名，精确匹配时优先于页码 |
| `caption` | `图 2　北门集合点` | 每处嵌入可单独保存一行题注，最多 300 个字符。手写时用 `%7C` 表示竖线，`%25` 表示百分号 |
| `height` | `420` | 嵌入区高度，范围为 150 至 1800 像素 |
| `zoom` 和 `offset` | `125` 和 `10,-20` | 缩放百分比，以及水平和垂直偏移像素 |
| `render` | `builtin` | `auto` 优先使用可用的 Office 预览。`builtin` 始终使用内置绘制。启用 Office 预览后，`native` 会在回退时显示提示 |
| `group-caption` | `图 1　公园散步` | 组图总题注。每幅图的 `caption` 用作子图说明，自动添加的标号和句末标点仅用于显示。 |
| `columns` | `2` | 每组 2 至 26 幅图，可设 1 至 4 列，默认两列。窗口变窄时自动换行。 |

## 隐私与兼容性

- **本机连接**　插件不会自行启动助手。连接使用仅限当前用户的 Windows 命名管道，不使用 TCP 或互联网。请求只用临时会话密钥计算的内容摘要和 Office 页面或幻灯片 ID 标识目标。助手返回带认证信息的内存页图。文件名、路径和原文档均不通过管道传输。插件的页图内存缓存上限为 64 MiB，不含已打开文档、显示时解码的图像和 Office 自身内存。
- **本地存储**　只有[旧版导出脚本](office/FigureView-Export.ps1)会保存页图。脚本使用临时副本，修改或删除原件后旧页图可能仍然保留。页图含可读文档内容，可能随库同步或分享。如需清理，请先停止脚本并核对备份。使用内存预览时，Office 和 Windows 仍可能生成自身的临时数据。
- **库内读写**　插件通过笔记库 API 读取指定文件。固定视图、编辑题注或更换原件会更新当前代码块。重命名会修改原件名称，并可能更新已跟踪的路径。插件不枚举全库，也不通过程序读写剪贴板。
- **账号和软件**　FigureView 不要求账号或订阅，不收集遥测。Office 桌面应用需要单独安装并取得许可，其网络和文档策略独立生效。
- **显示范围**　内置预览支持基础形状、线条、文本和部分幻灯片图片。复杂模具、组合、母版、公式、字体和特效可能缺失或与原件有差异。Visio 原生内存预览可能按图形边界裁去纸张留白。幻灯片为静态画面。不支持加密文档和超过 128 MiB 的文件，内部 XML 和媒体文件另有大小限制。

## 开发

使用 Node.js 24 和 npm，依次运行 `npm ci`、`npm run lint`、`npm test`、`npm run package`、`npm run verify`。三个插件安装文件位于 `dist/release/`。运行 `npm run dev` 可在修改代码时自动构建。

[完整手册](doc/README.md) · [排查问题](doc/Troubleshooting.md) · [代码架构](ARCHITECTURE.md) · [参与开发](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [发布检查](RELEASE-CHECKLIST.md)

## 许可

FigureView 由 [ncepuee](https://github.com/ncepuee) 维护，按照 [MIT 许可证](LICENSE) 发布。
