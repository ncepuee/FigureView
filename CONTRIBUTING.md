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

Wait for Windows and Linux CI before merging. Describe any AI-assisted changes and how they were checked. Send sensitive reports through the [security process](SECURITY.md).
