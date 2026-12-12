# Security

Use [GitHub private vulnerability reporting](https://github.com/ncepuee/FigureView/security/advisories/new) if available. Otherwise open an issue asking for a private contact channel. Omit exploit details, personal file paths, private attachments, account tokens and vault content from public posts.

Include your operating system, Obsidian version, plugin version, whether Office previews were enabled and the smallest synthetic example that reproduces the issue.

## Operating guidance

- Open trusted Office files only. Automatic Office previews are off on first install and on upgrade from 1.0.0. Enable **Use local Office for previews** only in a trusted vault. While disabled, **Open once** allows a single edit without granting automatic preview access. Do not weaken a managed device’s policies.
- Native previews write copies and images to a temporary directory. A crash or file lock can leave temporary data behind.
- The pencil opens the source document for editing. Make a backup before changing important files. Disable **Track attachment paths** to avoid automatic changes to Markdown when moving attachments.
- Verify the downloaded files against the checksums in the release notes and the [build attestations](RELEASE-CHECKLIST.md#publish). The published [source code](src/) and [build instructions](CONTRIBUTING.md) are available for inspection.
