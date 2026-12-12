<h1 align="center"><img src="assets/figureview-logo.svg" alt="" width="96" height="96"><br>FigureView</h1>

<p align="center"><strong>English</strong> · <a href="README_CN.md">简体中文</a></p>

<p align="center">Preview Visio diagrams and PowerPoint slides in Obsidian. Edit the originals in Office and see your changes when you save.</p>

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

<p align="center"><a href="https://github.com/ncepuee/FigureView/releases/download/1.0.0/fig-view-1.0.0.zip">Download ZIP</a> · <a href="#installation">Install</a> · <a href="#usage">Usage</a> · <a href="doc/README.md">Guide</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/ncepuee/FigureView/issues">Issues</a></p>

## Overview

Keep a single editable drawing or slide deck in your vault. Embed page 2 in your project plan and page 5 in your meeting notes. When you save the original in Office, both previews refresh.

| Source | What you can see | Where the pencil opens the original |
| --- | --- | --- |
| Visio `.vsdx` | A page selected by name or number | Visio on Windows |
| PowerPoint `.pptx` | A static slide selected by number | PowerPoint on Windows |
| draw.io `.drawio` | A basic drawing with page navigation | The system’s associated app |

The plugin appears as **Figure View** in Obsidian. Its ID and Markdown block name are **`fig-view`**. It runs on Obsidian Desktop 1.8.7 or later. Native Office previews require Windows and the matching desktop application. On other desktop systems the pencil opens the default app.

## Installation

1. Download [FigureView 1.0.0](https://github.com/ncepuee/FigureView/releases/download/1.0.0/fig-view-1.0.0.zip).
2. Extract the `fig-view` folder into your vault’s `.obsidian/plugins/` directory. Check that `.obsidian/plugins/fig-view/main.js` sits beside `manifest.json` and `styles.css`.
3. Reload Obsidian and enable **Figure View** under **Settings → Community plugins**. Only enable plugins and open documents you trust.

Windows, macOS (Apple Silicon and Intel) and Linux use the same ZIP. [CI](https://github.com/ncepuee/FigureView/actions/workflows/ci.yml) opens it in Obsidian on all four runners and compares the resulting release checksums.

For a manual update, disable the plugin and replace the three files above. Keep `data.json` if you want to retain your preferences.

## Usage

Save the document inside your vault. In a note, run **Figure View → Insert a diagram or slide** from the command palette. Choose a file and move the cursor outside the block in Live Preview, or switch to Reading view.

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
- **Keep the view** with the pin button. It saves the selected page, zoom, offset and height into the block. Copy creates a complete block for another note.
- **Edit** with the pencil. Save in the desktop application and return to Obsidian. The preview follows changes saved to disk. On Windows you can also choose **Open in default app** from the file menu.

## Block options

Separate fields with a pipe or a line break. An empty `fig-view` block offers a file picker.

| Field | Example | Meaning |
| --- | --- | --- |
| `file` | `Figures/Layout.vsdx` | Vault-relative path. Use the full path for reliable rename tracking. |
| `page-index` | `2` | Page or slide number, starting at 1. |
| `page` | `Overview` | Exact page name. A match takes precedence over the number. |
| `height` | `420` | Embedded height in pixels, from 150 to 1800. |
| `zoom` and `offset` | `125` and `10,-20` | Zoom percentage and horizontal, vertical offsets in pixels. |
| `render` | `builtin` | Use `auto` for the default, `builtin` to keep this block local, or `native` to prefer Office where enabled. |

## Privacy and compatibility

- **Local processing.** FigureView makes no network requests and collects no telemetry. There is no FigureView account or subscription. Microsoft desktop apps are installed and licensed separately. Their network and document policies apply independently.
- **Native previews.** On Windows, **Use local Office for previews** is on by default. A bundled script runs through Windows PowerShell and Office automation. It opens a read-only copy in the system temporary folder outside the vault, exports one PNG and attempts to remove both files after the operation. The pencil locates the Office executable through the Windows registry and opens the original. Use trusted files. Turn off the preview setting to prevent automatic Office launches.
- **Notes.** Pinning or choosing a replacement file updates that block. By default, **Track attachment paths** also updates matching full paths in Markdown figure blocks when you move files or folders. You can turn this off in settings.
- **Limits.** The built-in renderer provides basic shapes, lines and text, with some embedded images in slides. Complex stencils, grouped objects, masters, formulas, fonts and effects may look different or be absent. There is no slide animation or in-note Office editing. Encrypted documents and files over 128 MiB are unsupported. Individual XML and media parts have additional limits.

## Development

Use Node.js 24 and npm. Run `npm ci`, `npm run lint`, `npm test`, `npm run package` and `npm run verify`. The release assets are in `dist/release/`. Use `npm run dev` to rebuild on changes.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Report a security issue](SECURITY.md) · [Release checklist](RELEASE-CHECKLIST.md) · [中文使用手册](doc/README.md)

## License

FigureView is maintained by [ncepuee](https://github.com/ncepuee) and distributed under the [MIT License](LICENSE).
