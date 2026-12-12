# FigureView release checklist

## Build and review

- [ ] Match `manifest.json`, `versions.json`, `package.json`, the npm lockfile, both READMEs and the changelog. Use a numeric `x.y.z` Git tag that exactly matches the manifest.
- [ ] Run [the local build and tests](CONTRIBUTING.md) on Node.js 24. Review the lockfile, output and staged file list. Exclude personal paths, vaults, test documents and credentials.
- [ ] On Windows, open synthetic two-page VSDX and PPTX files in a disposable Obsidian vault. Test named and numbered pages in notes and file tabs, pinning, renaming, the Office pencil, saving and refreshing both views.
- [ ] Disable Office previews. Check local rendering, a draw.io file and invalid input. Review the English and Chinese interfaces.
- [ ] Confirm Windows, Ubuntu and both macOS CI jobs are green on the reviewed commit. Confirm that all four builds have matching checksums and the tag resolves to the same commit. Publish one ZIP for all systems.

## Publish

- [ ] Download the tagged CI artifact and verify `SHA256SUMS-<version>.txt`. Attach `main.js`, `manifest.json` and `styles.css` as individual GitHub Release assets together with the ZIP, logo, license and checksums.
- [ ] Publish a stable release. Confirm the public files match the tag and the ZIP contains one `fig-view/` folder. Test a clean installation from the public download.
- [ ] Use a new version for subsequent updates. Record user-visible changes and any migration instructions.

## First community listing

- [ ] Check the [developer policies](https://docs.obsidian.md/community-directory/developer-policies) and the [official submission instructions](https://docs.obsidian.md/plugins/releasing/submit-plugin).
- [ ] Sign in to [Obsidian Community](https://community.obsidian.md/) and link the GitHub account that owns the repository. Add `ncepuee/FigureView` as a plugin and review the information read from the default branch.
- [ ] Verify the plugin ID `fig-view`, display name **Figure View**, author **ncepuee**, desktop requirement and privacy disclosures. Submit when ready and address review feedback in the directory.
