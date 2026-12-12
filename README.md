<h1 align="center"><img src="assets/figureview-logo.svg" alt="" width="96" height="96"><br>FigureView</h1>

<p align="center"><strong>English</strong> · <a href="README_CN.md">简体中文</a></p>

<p align="center">Preview Visio diagrams and PowerPoint slides in Obsidian. Edit the originals in Office and see your changes when you save.</p>

<p align="center">
  <a href="https://openai.com/codex/"><img alt="Codex Code Support" src="https://img.shields.io/badge/Codex-Code_Support-1d2433"></a>
  <a href="https://openai.com/"><img alt="GPT-6.3 Astra · 1.0.0" src="https://img.shields.io/badge/GPT--6.3_Astra-Agent_label%401.0.0-6753d9"></a>
  <a href="https://github.com/ncepuee/FigureView/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ncepuee/FigureView?logo=github&amp;cacheSeconds=86400"></a>
</p>

<p align="center">
  <a href="https://github.com/ncepuee/FigureView/releases/tag/v1.0.0"><img alt="Release v1.0.0" src="https://img.shields.io/badge/Release-v1.0.0-117a65"></a>
  <a href="https://obsidian.md/download"><img alt="Obsidian Desktop 1.8.7+" src="https://img.shields.io/badge/Obsidian_Desktop-1.8.7%2B-7748e6?logo=obsidian&amp;logoColor=white"></a>
  <a href="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ncepuee/FigureView/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License-MIT-176bb5"></a>
</p>

<p align="center"><a href="https://github.com/ncepuee/FigureView/releases/download/v1.0.0/fig-view-1.0.0.zip">Download ZIP</a> · <a href="#installation">Install</a> · <a href="#usage">Usage</a> · <a href="https://github.com/ncepuee/FigureView/wiki">Wiki</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/ncepuee/FigureView/issues">Issues</a></p>

## Overview

Keep one copy of each source file in your vault. Different notes can refer to different pages. The plugin appears as **Figure View** in Obsidian. Its plugin ID and code block language are both **`fig-view`**.

| File | In notes and tabs | Edit the original |
| --- | --- | --- |
| Visio `.vsdx` | Select a page by name or number | Desktop Visio on Windows |
| PowerPoint `.pptx` | Select a static slide by number | Desktop PowerPoint on Windows |
| draw.io `.drawio` | Built-in viewer with pages and stencils | Associated application |

## Installation

Use Obsidian Desktop 1.8.7 or later. Native previews need Windows PowerShell and the corresponding Microsoft Office desktop application.

1. Disable Rich View or an older Figure View to avoid conflicts over file extensions. Keep your existing notes and settings.
2. Download [fig-view-1.0.0.zip](https://github.com/ncepuee/FigureView/releases/download/v1.0.0/fig-view-1.0.0.zip). Extract the whole `fig-view` folder into your vault’s `.obsidian/plugins/` directory. Check that `main.js`, `manifest.json` and `styles.css` sit directly inside `fig-view`.
3. Reload Obsidian and enable **Figure View** under **Settings → Community plugins**.
4. For existing `rich-view` blocks, enable legacy support in Figure View settings, then disable and re-enable the plugin. The option is off by default. Opening a note leaves its text unchanged.

The GitHub source archive requires a build. For manual installation, use the ZIP linked above.

## Usage

Put the source file in your vault and use the Figure View insert command on a blank line. Alternatively, create an empty `fig-view` block and choose a file, or paste one of the following examples and change its vault-relative path.

```fig-view
file=Figures/Control loop.vsdx|page-index=1|height=420
```

```fig-view
file=Figures/Lab meeting.pptx|page-index=3|height=480
```

- Select a page tab to switch pages. Double-click a diagram to reset the view. Hold Ctrl and scroll to zoom slides.
- Pin the current view to the block, copy a new block or switch the source with the folder button.
- Click the pencil under the preview or use the file menu to edit the original in Visio or PowerPoint. Save with **Ctrl+S**. Once the vault reports the change, open previews refresh and try to keep the current page. After **Save As**, select the new file explicitly.
- Open an attachment in its own tab from the file explorer. If another plugin owns its extension, check the file tab settings and reload Figure View after changing them.

## Block options

Separate parameters with `|` or newlines.

| Option | Meaning |
| --- | --- |
| `file` | Vault path or resolvable file name. Prefer a full vault path for duplicate names. |
| `page-index` | Page or slide number, starting at 1. Defaults to 1. |
| `page` | Visio or draw.io page name. A matching name takes precedence over the index. |
| `height` | Block height in pixels. Defaults to 400. |
| `zoom` | Initial zoom percentage. Omit for automatic fit. |
| `offset` | Diagram pan offset, for example `offset=180,30`. |
| `render` | Prefer native rendering with `native`, `visio` or `powerpoint`. Use `builtin` for the built-in renderer. |

## Preview behavior and limits

On Windows the plugin opens a temporary copy read-only through Office. Visio exports pages by ID at 300 DPI. PowerPoint exports slides by number with a 3200-pixel long edge. The status bar identifies the renderer. Previews share an in-memory cache. The plugin attempts to clean up temporary files after export.

- Only automate Office for trusted vaults and documents. Disable native previews in settings and reopen the view to prevent blocks from triggering Office export. The plugin renders locally. Optional draw.io stencil libraries download from GitHub.
- If Office is missing, export fails or the platform is not Windows, the built-in renderer may differ in layout, fonts, embedded objects and complex shapes.
- Editing takes place in Office. Slide animations, slide shows, legacy `.ppt` and `.vsd` files are outside the scope of static preview.
- Moving an attachment can update `file=` in recognized blocks. Legacy support does not batch-rewrite old fences. Integrations that look up the old plugin ID may need an update.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run lockfile:check
npm audit
npm run lint
npm test
npm run package
npm run verify
```

`npm run dev` watches the source. `npm run build` checks types and builds the production bundle. Packaging also creates `dist/fig-view/` and the versioned ZIP.

See the [Wiki](https://github.com/ncepuee/FigureView/wiki), [architecture](ARCHITECTURE.md), [contributing guide](CONTRIBUTING.md), [security policy](SECURITY.md) and [release checklist](RELEASE-CHECKLIST.md).

## Credits and license

FigureView builds on the MIT-licensed [SdKay/obsidian-rich-view](https://github.com/SdKay/obsidian-rich-view) and the earlier Figure View 1.4.0 submission. The repository and Wiki are public. The project’s [MIT license](LICENSE) permits use, copying, modification and distribution with the copyright and license notices retained. See `THIRD-PARTY-NOTICES.txt` in the installation ZIP for third-party terms. Microsoft Office requires a separate installation and license.
