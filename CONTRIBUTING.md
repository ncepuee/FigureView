# Contributing

Use Node.js 24, npm and a disposable desktop vault. Keep real notes and Office documents out of test fixtures. Open a short-lived branch from an up-to-date `main` and describe the change, reproduction and results in a pull request.

```sh
npm ci
npm audit
npm run lint
npm test
npm run package
npm run verify
```

For development, `npm run dev` rebuilds `main.js` when the source changes. Copy `main.js`, `manifest.json` and `styles.css` to the test vault’s `.obsidian/plugins/fig-view/` and reload the plugin. Use [the release checklist](RELEASE-CHECKLIST.md) for interactive testing.

Tests generate synthetic documents in memory. Add a regression case for parser, rendering and note-writing changes. Document new settings, file access and platform limitations in both READMEs. Update the [guide](doc/README.md) and [changelog](CHANGELOG.md) in the same branch.

Wait for Windows, Linux, Apple Silicon and Intel Mac CI before merging. The [desktop tests](tests/desktop/) verify the official Obsidian download for each platform and load the generated ZIP into a new temporary vault. Each job checks the local renderer, controls, page changes, pinning, refresh, path tracking and file tabs using synthetic inputs. These checks do not require or launch Microsoft Office. The optional Windows Office exporter has a separate real-application check in the release checklist. A final job compares the release checksums from all four runners. A matching tag build uploads the three release files and a separate manual ZIP. A dedicated job attests the three release files without checking out the repository or running project code. Start from a clean build directory when switching release layouts.

For an optional local run, use `node tests/desktop/start.mjs "<path-to-Obsidian-executable>"`. This creates an isolated temporary app profile, configures two test plugins there and closes that instance after writing the test report.

Describe any AI-assisted changes and how they were checked. Send sensitive reports through the [security process](SECURITY.md).
