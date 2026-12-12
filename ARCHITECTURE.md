# How FigureView works

[Home](README.md) · [Windows exporter](doc/Office-Exporter.md) · [Tests](tests/)

## Paths and notes

The [desktop entry point](src/desktop.ts) registers the `fig-view` processor, file tabs, commands, file menu and vault events. Each [surface](src/surface.ts) owns page and zoom state. Generation counters prevent stale reads from replacing newer selections.

The [dialogs](src/dialogs.ts) take a vault path or select a block for manual copying. The [reference index](src/references.ts) observes only notes that render a figure in this session. On a tracked move, it rechecks changed notes, selects exact paths and verifies the live text inside `Vault.process`. Switching tracking off clears the index.

## Page rendering

1. Resolve a supported file in the vault and use `Vault.readBinary`. The [container reader](src/container.ts) parses page relationships and native identifiers.
2. The [render session](src/session.ts) computes a SHA-256 from the bytes. It looks up a single PNG under `FigureView Previews/<digest>/`. PowerPoint uses the one-based presentation order and Visio uses the page ID.
3. Validate PNG header and dimensions. Share concurrent reads and keep a 64 MiB memory cache. On a matching image change, invalidate its entry and refresh the visible page. An edited source generates a different key.
4. Use the [built-in renderer](src/vector.ts) for draw.io, explicit built-in mode or missing exports.
5. The pencil checks the [vault adapter path](src/fileSafety.ts) and opens the selected document with its system file association. This is a lexical path check. The vault and operating system control links.

## Separate Windows exporter

[FigureView-Export.ps1](office/FigureView-Export.ps1) runs independently. It uses only explicitly selected local files, calls installed Office applications on temporary copies and writes completed images into the vault. The plugin never invokes it or sends it commands.

## Packaging

The [compiler](tools/compile.mjs) bundles only plugin code and the icon. The [packager](tools/distribute.mjs) produces three release files, a separate manual ZIP and a SHA-256 list. The [validator](tools/validate.mjs) checks the bundle, manifest, tag, ZIP, lockfile, digests and documentation links.
