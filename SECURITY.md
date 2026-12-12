# Security

Use [GitHub private vulnerability reporting](https://github.com/ncepuee/FigureView/security/advisories/new) if available. Otherwise open an issue asking for a private contact channel. Omit exploit details, personal file paths, private attachments, account tokens and vault content from public posts.

Include your operating system, Obsidian version, plugin version, whether Office previews were enabled and the smallest synthetic example that reproduces the issue.

## Operating guidance

- Open trusted Office files only. Disable **Use local Office for previews** when you need to prevent automatic PowerShell and Office launches. Do not weaken a managed device’s policies.
- Native previews write copies and images to a temporary directory. A crash or file lock can leave temporary data behind.
- The pencil opens the source document for editing. Make a backup before changing important files. Disable **Track attachment paths** to avoid automatic changes to Markdown when moving attachments.
- Verify the downloaded files against the release checksums. The published [source code](src/) and [build instructions](CONTRIBUTING.md) are available for inspection.
