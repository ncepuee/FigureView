# Security

Use [GitHub private vulnerability reporting](https://github.com/ncepuee/FigureView/security/advisories/new) if available. Otherwise open an issue asking for a private contact channel. Omit exploit details, personal file paths, private attachments, account tokens and vault content from public posts.

Include your operating system, Obsidian version, plugin version, whether the exporter was running and the smallest synthetic example that reproduces the issue.

## Operating guidance

- For [memory previews](doc/Memory-Preview.md), keep the session code private. Run only the reviewed Windows companion, select trusted local documents and stop the companion after use. Local named pipes use a per-session key and user access control. Office and the operating system may keep internal temporary data.

- Use a trusted local vault. Do not link supported document paths to locations outside the vault. The pencil opens the current file with the OS handler you have configured.
- Run the optional [Windows exporter](doc/Office-Exporter.md) manually, from a trusted folder, only for trusted documents. Keep Office and system policies intact. A crash or lock can leave temporary data behind.
- The exported images contain document content. They may sync with the vault and remain after changes or deletion of the originals. Check both the sources and the output folder before sharing.
- Turn off **Track paths in viewed notes** to stop automatic Markdown updates on attachment moves.
- Check release hashes and [provenance](RELEASE-CHECKLIST.md#publish). The separate script can be inspected at the source tag.
