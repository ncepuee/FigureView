<h1 align="center"><img src="assets/figureview-logo.svg" alt="" width="96" height="96"><br>FigureView</h1>

<p align="center"><strong>English</strong> · <a href="README_CN.md">简体中文</a></p>

<p align="center">Preview Visio diagrams and PowerPoint slides in Obsidian. Open the originals in your default editor and follow your changes as you save.</p>

<p align="center">
  <a href="https://openai.com/codex/"><img alt="Codex Code Support" src="https://img.shields.io/badge/Codex-Code_Support-orange?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTguMDg2LjQ1N2E2LjEwNSA2LjEwNSAwIDAxMy4wNDYtLjQxNWMxLjMzMy4xNTMgMi41MjEuNzIgMy41NjQgMS43YS4xMTcuMTE3IDAgMDAuMTA3LjAyOWMxLjQwOC0uMzQ2IDIuNzYyLS4yMjQgNC4wNjEuMzY2bC4wNjMuMDMuMTU0LjA3NmMxLjM1Ny43MDMgMi4zMyAxLjc3IDIuOTE4IDMuMTk4LjI3OC42NzkuNDE4IDEuMzg4LjQyMSAyLjEyNmE1LjY1NSA1LjY1NSAwIDAxLS4xOCAxLjYzMS4xNjcuMTY3IDAgMDAuMDQuMTU1IDUuOTgyIDUuOTgyIDAgMDExLjU3OCAyLjg5MWMuMzg1IDEuOTAxLS4wMSAzLjYxNS0xLjE4MyA1LjE0bC0uMTgyLjIyYTYuMDYzIDYuMDYzIDAgMDEtMi45MzQgMS44NTEuMTYyLjE2MiAwIDAwLS4xMDguMTAyYy0uMjU1LjczNi0uNTExIDEuMzY0LS45ODcgMS45OTItMS4xOTkgMS41ODItMi45NjIgMi40NjItNC45NDggMi40NTEtMS41ODMtLjAwOC0yLjk4Ni0uNTg3LTQuMjEtMS43MzZhLjE0NS4xNDUgMCAwMC0uMTQtLjAzMmMtLjUxOC4xNjctMS4wNC4xOTEtMS42MDQuMTg1YTUuOTI0IDUuOTI0IDAgMDEtMi41OTUtLjYyMiA2LjA1OCA2LjA1OCAwIDAxLTIuMTQ2LTEuNzgxYy0uMjAzLS4yNjktLjQwNC0uNTIyLS41NTEtLjgyMWE3Ljc0IDcuNzQgMCAwMS0uNDk1LTEuMjgzIDYuMTEgNi4xMSAwIDAxLS4wMTctMy4wNjQuMTY2LjE2NiAwIDAwLjAwOC0uMDc0LjExNS4xMTUgMCAwMC0uMDM3LS4wNjQgNS45NTggNS45NTggMCAwMS0xLjM4LTIuMjAyIDUuMTk2IDUuMTk2IDAgMDEtLjMzMy0xLjU4OSA2LjkxNSA2LjkxNSAwIDAxLjE4OC0yLjEzMmMuNDUtMS40ODQgMS4zMDktMi42NDggMi41NzctMy40OTMuMjgyLS4xODguNTUtLjMzNC44MDItLjQzOC4yODYtLjEyLjU3My0uMjIuODYxLS4zMDRhLjEyOS4xMjkgMCAwMC4wODctLjA4N0E2LjAxNiA2LjAxNiAwIDAxNS42MzUgMi4zMUM2LjMxNSAxLjQ2NCA3LjEzMi44NDYgOC4wODYuNDU3em0tLjgwNCA3Ljg1YS44NDguODQ4IDAgMDAtMS40NzMuODQybDEuNjk0IDIuOTY1LTEuNjg4IDIuODQ4YS44NDkuODQ5IDAgMDAxLjQ2Ljg2NGwxLjk0LTMuMjcyYS44NDkuODQ5IDAgMDAuMDA3LS44NTRsLTEuOTQtMy4zOTN6bTUuNDQ2IDYuMjRhLjg0OS44NDkgMCAwMDAgMS42OTVoNC44NDhhLjg0OS44NDkgMCAwMDAtMS42OTZoLTQuODQ4eiIvPjwvc3ZnPg==&amp;logoColor=white"></a>
  <a href="https://openai.com/"><img alt="GPT-6.3 Astra · Agent used@1.0.2" src="https://img.shields.io/badge/GPT--6.3_Astra-Agent_used%401.0.2-412991?logo=data:image/svg%2bxml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+T3BlbkFJPC90aXRsZT48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjIuMjgxOSA5LjgyMTFhNS45ODQ3IDUuOTg0NyAwIDAgMC0uNTE1Ny00LjkxMDggNi4wNDYyIDYuMDQ2MiAwIDAgMC02LjUwOTgtMi45QTYuMDY1MSA2LjA1NTEgMCAwIDAgNC45ODA3IDQuMTgxOGE1Ljk4NDcgNS45ODQ3IDAgMCAwLTMuOTk3NyAyLjkgNi4wNDYyIDYuMDQ2MiAwIDAgMCAuNzQyNyA3LjA5NjYgNS45OCA1Ljk4IDAgMCAwIC41MTEgNC45MTA3IDYuMDUxIDYuMDUxIDAgMCAwIDYuNTE0NiAyLjkwMDFBNS45ODQ3IDUuOTg0NyAwIDAgMCAxMy4yNTk5IDI0YTYuMDU1NyA2LjA1NTcgMCAwIDAgNS43NzE4LTQuMjA1OCA1Ljk4OTQgNS45ODk0IDAgMCAwIDMuOTk3Ny0yLjkwMDEgNi4wNTU3IDYuMDU1NyAwIDAgMC0uNzQ3NS03LjA3Mjl6bS05LjAyMiAxMi42MDgxYTQuNDc1NSA0LjQ3NTUgMCAwIDEtMi44NzY0LTEuMDQwOGwuMTQxOS0uMDgwNCA0Ljc3ODMtMi43NTgyYS43OTQ4Ljc5NDggMCAwIDAgLjM5MjctLjY4MTN2LTYuNzM2OWwyLjAyIDEuMTY4NmEuMDcxLjA3MSAwIDAgMSAuMDM4LjA1MnY1LjU4MjZhNC41MDQgNC41MDQgMCAwIDEtNC40OTQ1IDQuNDk0NHptLTkuNjYwNy00LjEyNTRhNC40NzA4IDQuNDcwOCAwIDAgMS0uNTM0Ni0zLjAxMzdsLjE0Mi4wODUyIDQuNzgzIDIuNzU4MmEuNzcxMi43NzEyIDAgMCAwIC43ODA2IDBsNS44NDI4LTMuMzY4NXYyLjMzMjRhLjA4MDQuMDgwNCAwIDAgMS0uMDMzMi4wNjE1TDkuNzQgMTkuOTUwMmE0LjQ5OTIgNC40OTkyIDAgMCAxLTYuMTQwOC0xLjY0NjR6TTIuMzQwOCA3Ljg5NTZhNC40ODUgNC40ODUgMCAwIDEgMi4zNjU1LTEuOTcyOFYxMS42YS43NjY0Ljc2NjQgMCAwIDAgLjM4NzkuNjc2NWw1LjgxNDQgMy4zNTQzLTIuMDIwMSAxLjE2ODVhLjA3NTcuMDc1NyAwIDAgMS0uMDcxIDBsLTQuODMwMy0yLjc4NjVBNC41MDQgNC41MDQgMCAwIDEgMi4zNDA4IDcuODcyem0xNi41OTYzIDMuODU1OEwxMy4xMDM4IDguMzY0IDE1LjExOTIgNy4yYS4wNzU3LjA3NTcgMCAwIDEgLjA3MSAwbDQuODMwMyAyLjc5MTNhNC40OTQ0IDQuNDk0NCAwIDAgMS0uNjc2NSA4LjEwNDJ2LTUuNjc3MmEuNzkuNzkgMCAwIDAtLjQwNy0uNjY3em0yLjAxMDctMy4wMjMxbC0uMTQyLS4wODUyLTQuNzczNS0yLjc4MThhLjc3NTkuNzc1OSAwIDAgMC0uNzg1NCAwTDkuNDA5IDkuMjI5N1Y2Ljg5NzRhLjA2NjIuMDY2MiAwIDAgMSAuMDI4NC0uMDYxNWw0LjgzMDMtMi43ODY2YTQuNDk5MiA0LjQ5OTIgMCAwIDEgNi42ODAyIDQuNjZ6TTguMzA2NSAxMi44NjNsLTIuMDItMS4xNjM4YS4wODA0LjA4MDQgMCAwIDEtLjAzOC0uMDU2N1Y2LjA3NDJhNC40OTkyIDQuNDk5MiAwIDAgMSA3LjM3NTctMy40NTM3bC0uMTQyLjA4MDVMOC43MDQgNS40NTlhLjc5NDguNzk0OCAwIDAgMC0uMzkyNy42ODEzem0xLjA5NzYtMi4zNjU0bDIuNjAyLTEuNDk5OCAyLjYwNjkgMS40OTk4djIuOTk5NGwtMi41OTc0IDEuNDk5Ny0yLjYwNjctMS40OTk3WiIvPjwvc3ZnPg==&amp;logoColor=white"></a>
  <a href="https://www.hust.edu.cn/"><img alt="HUST Created Location" src="https://img.shields.io/endpoint?url=https%3A%2F%2Fgist.githubusercontent.com%2Fncepuee%2Fe394cf76b255550ed1db93e6a0f69ae1%2Fraw%2FHUSTBadge.json"></a>
</p>

<p align="center">
  <a href="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/ncepuee/FigureView/releases/tag/1.0.2"><img alt="Release v1.0.2" src="https://img.shields.io/badge/Release-v1.0.2-117a65"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License-MIT-176bb5"></a>
  <a href="https://obsidian.md/download"><img alt="Obsidian Desktop 1.8.7+" src="https://img.shields.io/badge/Obsidian_Desktop-1.8.7%2B-7748e6?logo=obsidian&amp;logoColor=white"></a>
  <img alt="Windows macOS Linux" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-0078D4">
  <a href="https://github.com/ncepuee/FigureView/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ncepuee/FigureView?logo=github&amp;cacheSeconds=86400"></a>
</p>

<p align="center"><a href="https://github.com/ncepuee/FigureView/releases/tag/1.0.2">Downloads</a> · <a href="#installation">Install</a> · <a href="#usage">Usage</a> · <a href="doc/README.md">Guide</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/ncepuee/FigureView/issues">Issues</a></p>

## Overview

Use one editable drawing or presentation in several notes. Each note can show a different page. For native fidelity, start the [Windows exporter](doc/Office-Exporter.md) for the files you choose. It uses Visio and PowerPoint to export the actual pages, and FigureView refreshes them in Obsidian.

| Source | What you can see | Where the pencil opens the original |
| --- | --- | --- |
| Visio `.vsdx` | A page selected by name or number | Your default app for VSDX, such as Visio |
| PowerPoint `.pptx` | A slide selected by number | Your default app for PPTX, such as PowerPoint |
| draw.io `.drawio` | A basic drawing with page navigation | The system’s associated app |

The plugin appears as **Figure View** in Obsidian. Its ID and Markdown block name are **`fig-view`**. It runs on Obsidian Desktop 1.8.7 or later. All three desktop platforms can display saved Office page images and use built-in previews.

## Installation

1. Create `.obsidian/plugins/fig-view/` in your vault. If you use a custom configuration folder, substitute that folder for `.obsidian`.
2. Download [main.js](https://github.com/ncepuee/FigureView/releases/download/1.0.2/main.js), [manifest.json](https://github.com/ncepuee/FigureView/releases/download/1.0.2/manifest.json) and [styles.css](https://github.com/ncepuee/FigureView/releases/download/1.0.2/styles.css) into this folder. Check their SHA-256 digests against the [release notes](https://github.com/ncepuee/FigureView/releases/tag/1.0.2).
3. Reload Obsidian and enable **Figure View** under **Settings → Community plugins**.
4. **For native Office pages, including after an upgrade from 1.0.1**, run the separate [FigureView-Export.ps1](office/FigureView-Export.ps1) on Windows with desktop Office installed. Select trusted vault documents and leave the exporter open to refresh pages after saves. See [setup and file locations](doc/Office-Exporter.md).

Windows, macOS and Linux use the same files. For a manual update, disable the plugin and replace just those three files. Keep `data.json` to retain preferences. A separate `fig-view-1.0.2.zip` with a ready-to-copy folder is available to signed-in GitHub users for 90 days under **Artifacts** in the [tagged workflow](https://github.com/ncepuee/FigureView/actions/workflows/ci.yml?query=branch%3A1.0.2). The three individual release files remain available after that.

## Usage

Save the document in the vault. Run **Figure View → Insert a diagram or slide** in a note and enter its exact vault path. Alternatively, right-click the file in Obsidian and choose **Show block**. Press Ctrl+C or Cmd+C and paste the selected text into the note. Move the cursor outside the block or open Reading view.

To show the third slide of a presentation, paste this block and adjust the path.

```fig-view
file=Figures/Research update.pptx|page-index=3|height=420
```

To show a named Visio page, use its exact page label.

```fig-view
file=Figures/Power system.vsdx|page=Control loop|height=500
```

- **Browse** with the page selector or the arrow buttons. Click a supported file in the file explorer to open a full tab.
- **Inspect details** by dragging to pan and using Ctrl or Cmd with the mouse wheel to zoom. Double-click the canvas to reset. Drag the bottom edge of an embedded preview to resize it.
- **Keep the view** with the pin button. Use **Show block** for a selected snippet you can copy with your own keyboard shortcut.
- **Edit** with the pencil. Associate the file types with Visio and PowerPoint in Windows to open those apps. With the exporter running, **Native preview** confirms the displayed image came from the current document version. **Built-in preview** indicates basic rendering.

## Block options

Separate fields with a pipe or a line break. An empty `fig-view` block offers a path field.

| Field | Example | Meaning |
| --- | --- | --- |
| `file` | `Figures/Layout.vsdx` | Vault-relative path. Use the full path for reliable rename tracking. |
| `page-index` | `2` | Page or slide number, starting at 1. |
| `page` | `Overview` | Exact page name. A match takes precedence over the number. |
| `height` | `420` | Embedded height in pixels, from 150 to 1800. |
| `zoom` and `offset` | `125` and `10,-20` | Zoom percentage and horizontal, vertical offsets in pixels. |
| `render` | `builtin` | `auto` prefers a matching export, `builtin` always uses basic rendering, `native` also flags missing exports. The page image setting applies to both `auto` and `native`. |

## Privacy and compatibility

- **Local processing.** FigureView makes no network requests and collects no telemetry. There is no FigureView account or subscription. Microsoft desktop apps are installed and licensed separately. Their network and document policies apply independently.
- **Native previews.** The plugin reads images from `FigureView Previews/` in your vault. The optional standalone exporter uses Windows PowerShell, local Office and temporary copies. **Exported pages contain document content and may sync or be shared with your vault.** Old snapshots remain until removed. The plugin cannot launch the exporter.
- **Notes.** Pinning or replacing a file edits the corresponding block. By default, moves update exact paths in notes that displayed a figure during this session. Notes never viewed in the session may require a manual path update. Turn off **Track paths in viewed notes** to stop this.
- **Access.** FigureView resolves specific files with the vault API, without a vault-wide list or programmatic clipboard access. The pencil opens the selected original through its system file association. Use trusted files and folders.
- **Limits.** The built-in renderer provides basic shapes, lines and text, with some embedded images in slides. Complex stencils, grouped objects, masters, formulas, fonts and effects may look different or be absent. There is no slide animation or in-note Office editing. Encrypted documents and files over 128 MiB are unsupported. Individual XML and media parts have additional limits.

## Development

Use Node.js 24 and npm. Run `npm ci`, `npm run lint`, `npm test`, `npm run package` and `npm run verify`. The release assets are in `dist/release/`. Use `npm run dev` to rebuild on changes.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Report a security issue](SECURITY.md) · [Release checklist](RELEASE-CHECKLIST.md) · [中文使用手册](doc/README.md)

## License

FigureView is maintained by [ncepuee](https://github.com/ncepuee) and distributed under the [MIT License](LICENSE).
