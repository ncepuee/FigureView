# Changelog

## [1.0.2](https://github.com/ncepuee/FigureView/releases/tag/1.0.2) · 2026-12-12

- Display native page images from a separate [Windows exporter](doc/Office-Exporter.md) that you start for trusted documents. Earlier Office automation settings no longer launch anything.
- Match PNGs by source SHA-256 and page, reload them on vault events, and use the built-in renderer while waiting for an export.
- Use the pencil to open the original in the system default app. Associate VSDX with Visio and PPTX with PowerPoint on Windows.
- Use exact vault paths or **Show block** in the file menu. Copy the selected text with a keyboard shortcut. Rename tracking is limited to notes that displayed figures in the current session.

## [1.0.1](https://github.com/ncepuee/FigureView/releases/tag/1.0.1) · 2026-12-12

- Start with built-in previews, including after an upgrade from 1.0.0. On Windows, enable automatic Office previews for a trusted vault or choose **Open once** to edit a single file.
- Check resolved file paths, limit the environment passed to Windows PowerShell and retry temporary file cleanup.
- Index figure references in memory when handling the first move. Recheck changed notes and matching blocks on later moves.
- Use declarative plugin settings in newer Obsidian versions while retaining the older desktop settings form.
- Publish three standalone files with GitHub build attestations. Find SHA-256 values in the release notes and the optional install ZIP in the tagged workflow.

## [1.0.0](https://github.com/ncepuee/FigureView/releases/tag/1.0.0) · 2026-12-12

- Embed a Visio page, PowerPoint slide or draw.io drawing with `fig-view`.
- Open files in dedicated tabs, expand previews, zoom, pan and save a view back to the note.
- Render trusted documents through desktop Office on Windows. Open the original for editing and refresh previews when the saved file changes.
- Use built-in previews for basic shapes, text, connectors and selected images.
- Choose English or Simplified Chinese and configure file associations and path tracking.

[Installation](README.md#installation) · [中文说明](README_CN.md)
