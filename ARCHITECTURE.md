# How FigureView works

[Home](README.md) · [中文手册](doc/README.md) · [Tests](tests/)

## One document, several views

The [desktop entry point](src/desktop.ts) registers the `fig-view` Markdown processor, the file tab, commands, file menu, settings and vault events. Each embed, tab and expanded preview owns a [Surface](src/surface.ts) with its own page, zoom and position. When reading or rendering takes time, a generation counter prevents older results from replacing a newer selection. Unloading releases object URLs, DOM handlers and timers.

The [block parser](src/notation.ts) reads pipe-separated or multiline parameters. The pin operation compares the source text and section location before changing a note with `Vault.process`. The optional [reference index](src/references.ts) maps file paths and their parent folders to live notes. The first tracked move discovers candidate notes through the metadata cache. Later moves reread changed notes and check matching blocks against the latest text inside `Vault.process`. Turning tracking off drops the index and cancels pending writes.

[Settings](src/preferences.ts) use the declarative interface on Obsidian 1.13 and later, with a legacy form for older desktop versions. Automatic Office access requires an explicit vault choice. The original 1.0.0 default cannot supply that consent. The [confirmation dialog](src/consent.ts) also allows a single edit while automatic previews remain off.

## From file to image

1. Resolve a supported file through the vault, [check its real path and extension](src/fileSafety.ts), then read its bytes. The [container reader](src/container.ts) resolves internal Office relationships in memory or lists the pages in a draw.io file. Presentation order and Visio page IDs are distinct.
2. The [render session](src/session.ts) serializes Office exports and shares in-flight work by format, SHA-256 of the source bytes and page index. A 64 MiB least-recently-used cache holds completed PNGs for this session.
3. On Windows with permission, the [Office bridge](src/windows.ts) passes data through a restricted process environment to a [fixed PowerShell script](src/automation.ps1). Office exports the selected page from a read-only temporary copy. The bridge checks the PNG and attempts to remove its files in a finally block. Editing opens the original only after a user action and a vault path check.
4. The [built-in renderer](src/vector.ts) draws a subset of supported elements as SVG. It handles draw.io, manual local mode and failed Office exports. A surface displays the result as an image.
5. When the vault reports a change, matching surfaces reload after a short delay. Each view retains its own selection.

## Packaging

The [compiler](tools/compile.mjs) bundles TypeScript, the icon and the automation script as readable CommonJS. Obsidian, Electron and Node.js are provided by the desktop host. Build and test packages are development dependencies. The [packager](tools/distribute.mjs) creates the three standalone release files, a separate install ZIP and a SHA-256 list for the release notes. The [validator](tools/validate.mjs) checks the manifest, release tag, ZIP contents, dependency lock, digests and local documentation links.
