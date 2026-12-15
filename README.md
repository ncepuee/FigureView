<h1 align="center"><img src="assets/figureview-logo.svg" alt="" width="96" height="96"><br>FigureView</h1>

<p align="center"><strong>English</strong> · <a href="README_CN.md">简体中文</a></p>

<p align="center">Embed Visio, PowerPoint and draw.io figures in Obsidian, arrange panels with captions and edit the originals in their default apps.</p>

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

<p align="center"><a href="https://github.com/ncepuee/FigureView/releases/tag/1.1.0">Downloads</a> · <a href="https://community.obsidian.md/plugins/fig-view">Community</a> · <a href="#installation">Install</a> · <a href="#usage">Usage</a> · <a href="doc/Memory-Preview.md">Office helper</a> · <a href="doc/README.md">Guide</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/ncepuee/FigureView/issues">Issues</a></p>

## Overview

Embed one editable file in several notes, with a different page and view in each. The built-in renderer works offline on Windows, macOS and Linux. It needs no Office installation and creates no preview files.

![FigureView in Obsidian showing a park walking route beside a morning schedule, with one caption for both draw.io files](assets/park-walk.png)

| Source | Page selection | The pencil opens |
| --- | --- | --- |
| Visio `.vsdx` | Page name or number | The default VSDX editor, such as Visio |
| PowerPoint `.pptx` | Slide number | The default PPTX editor, such as PowerPoint |
| draw.io `.drawio` | Page number | The associated desktop app |

> **[New in 1.1.0](https://github.com/ncepuee/FigureView/releases/tag/1.1.0)** Preview Office pages in memory with the optional [Windows helper](doc/Memory-Preview.md). Click a filename to rename the original or edit captions for individual figures and groups in your note.

## Installation

Find [Figure View](https://community.obsidian.md/plugins/fig-view) in **Settings → Community plugins** and enable it. The plugin requires Obsidian Desktop 1.8.7 or later. Its ID and Markdown block language are both **`fig-view`**.

For a manual installation of **1.1.0**, put [main.js](https://github.com/ncepuee/FigureView/releases/download/1.1.0/main.js), [manifest.json](https://github.com/ncepuee/FigureView/releases/download/1.1.0/manifest.json) and [styles.css](https://github.com/ncepuee/FigureView/releases/download/1.1.0/styles.css) in `.obsidian/plugins/fig-view/` under the vault root. Substitute your own configuration folder if needed. Check the SHA-256 values in the [release notes](https://github.com/ncepuee/FigureView/releases/tag/1.1.0). Reload Obsidian and enable the plugin. The three files are the same on all desktop platforms. When updating manually, disable the plugin first and keep `data.json` to retain preferences.

**Upgrading from 1.0.2** Existing blocks and saved page images still work. Stop the old exporter separately before switching to memory previews. Upgrading leaves existing PNGs untouched. See the [migration guide](doc/Installation.md).

## Office previews in memory

For a diagram with complex shapes or a slide with a custom layout, let the installed Office app render the requested page on demand. FigureView keeps preview images in RAM without saving PNGs or creating document copies on disk. The community plugin ships without the helper. To use it, build it separately from the matching source, then launch and pair it for each session.

1. If the [legacy exporter](doc/Office-Exporter.md) is watching files, **stop it with Ctrl+C in its own window**. Upgrading or changing plugin settings cannot stop that separate process.
2. On 64-bit Windows with .NET Framework 4.8, check out the [1.1.0 source](https://github.com/ncepuee/FigureView/tree/1.1.0) outside the vault and review the [helper code](office/memory/). From the repository root, run `.\office\Build-Memory.ps1` in PowerShell and start `.\dist\FigureView-Memory.exe`.
3. Select only trusted `.vsdx` and `.pptx` files from your vault. The helper checks Visio and PowerPoint separately. If one is unavailable, its files use the built-in renderer.
4. In Obsidian, run **Figure View → Connect Office previews**. Manually paste the helper's random session code. Keep it private and leave the helper open while viewing pages. After renaming or moving a source file, restart the helper, reselect it and connect with the new code.
5. Run **Figure View → Disconnect Office previews** when finished, then press Ctrl+C in the helper window.

During a connection, FigureView ignores saved page images. If the helper cannot render a page, the built-in preview remains available. After disconnecting, the plugin can again read existing images in `FigureView Previews/` when the vault image setting is on. The plugin leaves those files untouched. See the [memory preview guide](doc/Memory-Preview.md) for details.

## Usage

Save a file in the vault. In a note, run **Figure View → Insert a diagram or slide** and enter its vault-relative path. You can also right-click an attachment, choose **Show block**, press Ctrl+C or Cmd+C and paste the selection into your note. Move the cursor outside the block or open Reading view.

To show the third slide of a park outing plan, replace the example path with the path to your presentation.

```fig-view
file=Figures/Park visit.pptx|page-index=3|height=420
```

To show the meeting point on a Visio map, enter the exact page name and add a caption.

```fig-view
file=Figures/Park map.vsdx|page=North gate|height=500|caption=Fig. 2. Meeting point at the north gate
```

- **Browse** with the page selector or arrows. Click a supported file in the file explorer to open a full tab.
- **Inspect details** by dragging to pan and using Ctrl or Cmd with the wheel to zoom. Double-click to reset. Drag the bottom edge of an embed to resize it. Pin the current view to save it in the note.
- **Locate the original** by clicking the folder at the top left of the figure. Your system file manager opens and selects the file when supported. The adjacent tree icon highlights the file in Obsidian's Files pane while keeping your note open. Hover to see its vault path. To change the embedded file, click the opposing arrows beside the filename.
- **Edit the original** with the pencil. Set Visio and PowerPoint as the default editors for their respective file types to open them directly.
- **Rename the file** — Click the filename above the preview. Confirming changes the actual vault filename and keeps the extension. By default, FigureView updates exact paths only in notes that displayed figures during this session. Check other notes manually. Turn off **Track paths in viewed notes** to disable this behavior.
- **Edit a caption** — Choose **Edit caption** or click an existing caption. Saving changes only this block in the note. Two embeds of the same page can have different captions.

### Panels in a single image

When the drawing already contains panel labels, click **Edit caption** and enter the figure number and title. Use **Insert panel label** for each description. Review the full caption before saving.

> Fig. 3. Picnic spots. (a) By the pond. (b) On the lawn.

### Separate panels with a shared caption

To try the layout shown above, save two draw.io files as `Route.drawio` and `Schedule.drawio` in your vault’s `Figures` folder. Embed the route first and give it the caption `Fig. 1. A walk in the park`. Click **Add subfigure** and enter `Figures/Schedule.drawio`.

The first caption becomes the group title. Click **(a)** and **(b)** to enter `Walking route` and `Morning schedule` without the labels. You can edit each part of the caption below the group or paste this block into your note.

```fig-view
file=Figures/Route.drawio|page-index=1|caption=Walking route
file=Figures/Schedule.drawio|page-index=1|caption=Morning schedule
group-caption=Fig. 1. A walk in the park
columns=2
```

> Fig. 1. A walk in the park. (a) Walking route. (b) Morning schedule.

## Block options

For a single figure, use a pipe or line break between fields. In a group, put each file and its fields on one line, then give the group title and column count a line each. An empty `fig-view` block offers a path field.

| Field | Example | Meaning |
| --- | --- | --- |
| `file` | `Figures/Park map.vsdx` | Full vault-relative path for reliable path tracking. |
| `page-index` | `2` | Page or slide number, starting at 1. |
| `page` | `North gate` | An exact page name takes precedence over the number. |
| `caption` | `Fig. 2. Meeting point at the north gate` | Single line, up to 300 characters per embed. Use `%7C` for a literal pipe and `%25` for a percent sign. |
| `height` | `420` | Embed height from 150 to 1800 pixels. |
| `zoom` and `offset` | `125` and `10,-20` | Zoom percentage and horizontal, vertical offsets in pixels. |
| `render` | `builtin` | `auto` prefers an available Office preview. `builtin` always uses built-in rendering. `native` flags a fallback when Office previews are enabled. |
| `group-caption` | `Fig. 1. A walk in the park` | Shared title. Each `caption` describes a panel. Automatic letters and punctuation appear only in the rendered caption. |
| `columns` | `2` | Groups support 2–26 panels. Choose 1–4 columns, with two by default. Narrow panes wrap automatically. |

## Privacy and compatibility

- **Local connection.** The plugin never starts the helper. The optional session uses a Windows named pipe restricted to the current user, with no TCP or internet traffic. Requests carry a session-keyed digest of document contents and the Office page or slide ID. Replies carry authenticated page images. Filenames, paths and source documents stay off the pipe. The plugin caps its in-memory page image cache at 64 MiB. This limit excludes the open document, decoded display buffers and Office itself.
- **Storage.** Only the [legacy exporter](office/FigureView-Export.ps1) creates saved page images. It uses temporary copies and may leave old images behind after an edit or deletion. Images can expose document contents through vault sync or sharing. Stop the exporter and check your backups before removing unneeded images. Office and Windows may create their own temporary data even when previews run in memory.
- **Vault access.** FigureView reads selected files through the vault API. Pinning, editing a caption or changing a source updates the associated block. Renaming affects the source and may update tracked paths. The plugin does not enumerate the entire vault or programmatically access the clipboard.
- **Accounts and software.** FigureView requires no account or subscription and collects no telemetry. Office applications require separate installation and licensing. Their network and document policies apply independently.
- **Rendering limits.** The built-in renderer supports basic shapes, text, connectors and some slide images. Complex stencils, groups, masters, equations, fonts and effects can differ or be absent. Native Visio previews can crop page margins to the drawing bounds. Slides are static. Encrypted files and files over 128 MiB are unsupported. XML and media parts have additional limits.

## Development

Use Node.js 24 and npm. Run `npm ci`, `npm run lint`, `npm test`, `npm run package` and `npm run verify`. The three installation files are in `dist/release/`. Run `npm run dev` for watch mode.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Report a security issue](SECURITY.md) · [Release checklist](RELEASE-CHECKLIST.md) · [中文使用手册](doc/README.md)

## License

FigureView is maintained by [ncepuee](https://github.com/ncepuee) and distributed under the [MIT License](LICENSE).
