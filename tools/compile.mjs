import { build, context } from 'esbuild';

const options = {
  entryPoints: ['src/desktop.ts'],
  outfile: 'main.js',
  target: 'es2022',
  platform: 'node',
  format: 'cjs',
  external: ['obsidian', 'electron'],
  loader: { '.ps1': 'text', '.svg': 'text' },
  bundle: true,
  legalComments: 'inline',
  logLevel: 'info',
  banner: { js: '/* FigureView · ncepuee · MIT */' }
};

if (process.argv.includes('watch')) {
  const watcher = await context(options);
  await watcher.watch();
} else {
  await build(options);
}
