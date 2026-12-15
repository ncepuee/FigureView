# FigureView release checklist

## Build and review

- [ ] Run the [Office memory checks](doc/Memory-Preview.md) with synthetic VSDX and PPTX files on Windows. Test wrong keys, missing applications, a disconnected helper, saved edits, name collisions, caption conflicts, and no new preview files. Check the disclosure about the local named pipe. Keep the helper outside the plugin assets.

- [ ] Match `manifest.json`, `versions.json`, `package.json`, the npm lockfile, both READMEs and the changelog. Use a numeric `x.y.z` Git tag that exactly matches the manifest.
- [ ] Run [the local build and tests](CONTRIBUTING.md) on Node.js 24. Review the lockfile, output and staged file list. Exclude personal paths, vaults, test documents and credentials.
- [ ] On Windows, open synthetic two-page VSDX and PPTX files in a disposable Obsidian vault. Test named and numbered pages in notes and file tabs, pinning, renaming, the default-app pencil, saving and refreshing both views.
- [ ] Run the standalone Windows exporter on a trusted test selection. Verify that all four displayed PNGs match the exported bytes before and after Office saves. Check selected snippets, targeted paths, unviewed notes, stale images and built-in fallback. Preview the candidate branch on the existing community dashboard.
- [ ] Confirm Windows, Ubuntu and both macOS CI jobs are green on the reviewed commit. Confirm that all four builds have matching checksums and the tag resolves to the same commit. Use one build for all systems.

## Publish

- [ ] Download the tagged CI artifacts. Compare all files with the local `dist/SHA256SUMS-<version>.txt`. Verify each standalone file with `gh attestation verify <file> --repo ncepuee/FigureView` and confirm the source tag.
- [ ] Attach only `main.js`, `manifest.json` and `styles.css` as individual GitHub Release assets. Include the SHA-256 values, migration instructions and a link to the separate manual ZIP in the release notes. Specify the 90-day retention and GitHub sign-in requirement.
- [ ] Publish a stable release. Confirm the public files match the tag and the ZIP contains one `fig-view/` folder. Test a clean installation from the public download.
- [ ] Use a new version for subsequent updates. Record user-visible changes and any migration instructions.

- [ ] For an existing [directory entry](https://community.obsidian.md/account/plugins/fig-view), check for the new release. Compare the version and commit, review warnings and recommendations, and record whether the source rebuild matched.

## First community listing

- [ ] Check the [developer policies](https://docs.obsidian.md/community-directory/developer-policies) and the [official submission instructions](https://docs.obsidian.md/plugins/releasing/submit-plugin).
- [ ] Sign in to [Obsidian Community](https://community.obsidian.md/) and link the GitHub account that owns the repository. Add `ncepuee/FigureView` as a plugin and review the information read from the default branch.
- [ ] Verify the plugin ID `fig-view`, display name **Figure View**, author **ncepuee**, desktop requirement and privacy disclosures. Submit when ready and address review feedback in the directory.
