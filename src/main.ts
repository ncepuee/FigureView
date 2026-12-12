import { MarkdownPostProcessorContext, MarkdownRenderChild, MarkdownSectionInformation, Platform, Plugin, TFile, normalizePath } from 'obsidian';
import { migrateLegacyParams, parseViewParams, useNativeOffice, type ViewOptions } from './viewParams';
import { editInOffice, officeKind } from './office';
import { formatCodeBlock, rewriteBlockParams } from './codeBlockText';
import { DrawingViewer } from './drawingViewer';
import { SlideViewer } from './slideViewer';
import { DEFAULT_SETTINGS, FigureViewSettingTab, type FigureViewSettings } from './settings';
import { FIGURE_FILE_VIEW_TYPE, FigureFileView } from './figureFileView';
import { ViewRegistry } from './viewRegistration';
import { createProvider, SEARCH_EXTENSIONS } from './search/provider';
import type { RichSearchProvider } from './richSearchApi';
import { openDiagramFilePicker } from './diagramFilePicker';
import { normalizeUiLanguage, setUiLanguage, t } from './i18n';
import { BlockRefUpdater } from './blockRefUpdater';
import { renderStatusCard } from './statusCard';

/** Look up the note by path and atomically rewrite this block's params into it. */
async function writeBlockParams(
	app: typeof Plugin.prototype.app,
	sourcePath: string,
	sectionInfo: MarkdownSectionInformation | null,
	originalSource: string,
	newParams: string,
): Promise<void> {
	const file = app.vault.getAbstractFileByPath(sourcePath);
	if (!(file instanceof TFile)) return;
	// Vault.process edits the file atomically (no races with other plugins);
	// it's the recommended API for content transforms not tied to the cursor.
	await app.vault.process(file, content => rewriteBlockParams(content, newParams, sectionInfo, originalSource));
}

class FigureCodeBlock extends MarkdownRenderChild {
	constructor(
		el: HTMLElement,
		private app_: typeof Plugin.prototype.app,
		private options: ViewOptions,
		private sourcePath: string,
		private originalSource: string,
		private sectionInfo: MarkdownSectionInformation | null,
		private settings: FigureViewSettings,
		private stencilsDir: string,
	) {
		super(el);
	}

	onload(): void {
		const onUpdate = async (newParams: string) => {
			await writeBlockParams(this.app_, this.sourcePath, this.sectionInfo, this.originalSource, newParams);
		};

		const ctx = { app: this.app_, container: this.containerEl, options: this.options, sourcePath: this.sourcePath, writeParams: onUpdate };
		const viewer = this.options.filename.toLowerCase().endsWith('.pptx')
			? new SlideViewer(ctx)
			: new DrawingViewer(ctx, this.settings, this.stencilsDir);
		this.addChild(viewer);
		viewer.load();
	}
}

export default class FigureViewPlugin extends Plugin {
	settings: FigureViewSettings = structuredClone(DEFAULT_SETTINGS);
	/** Which file types Obsidian really handed to our tab view; `viewRegistered` and the settings notice read it. */
	readonly viewRegistry = new ViewRegistry();
	/** Search integration for hosts that recognize this plugin's manifest ID. */
	richSearch: RichSearchProvider = createProvider(ext => this.viewRegistry.isRegistered(ext));

	async onload(): Promise<void> {
		await this.loadSettings();
		this.addSettingTab(new FigureViewSettingTab(this.app, this));

		const stencilsDir = normalizePath(`${this.app.vault.configDir}/plugins/${this.manifest.id}/stencils`);
		this.registerFileView(stencilsDir);

		const legacy = this.settings.legacyBlocks;
		const refUpdater = new BlockRefUpdater(this.app, SEARCH_EXTENSIONS, legacy);
		this.register(() => { refUpdater.dispose(); });
		this.registerEvent(this.app.vault.on('rename', (file, oldPath) => { refUpdater.onRename(file, oldPath); }));

		this.addCommand({
			id: 'insert-figure', name: t('insertFigure'),
			editorCallback: editor => openDiagramFilePicker(this.app, file => {
				editor.replaceSelection(formatCodeBlock('file=' + file.path) + '\n');
			}),
		});
		if (Platform.isDesktop && Platform.isWin) {
			this.registerEvent(this.app.workspace.on('file-menu', (menu, file) => {
				if (!(file instanceof TFile)) return;
				const kind = officeKind(file.path);
				if (!kind) return;
				menu.addItem(item => item.setIcon('pencil')
					.setTitle(t(kind === 'vsdx' ? 'editVisio' : 'editPowerPoint'))
					.onClick(() => editInOffice(this.app, file)));
			}));
		}

		const processBlock = (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
			const trimmed = source.trim();

			if (!trimmed) {
				renderStatusCard(el, {
					icon: 'file-plus',
					title: t('chooseFile'), hint: t('chooseFileHint'),
					action: { label: t('importFile'), run: () => this.chooseFileFor(el, ctx, source) },
				});
				return;
			}

			// Merely opening a note must not edit it, even with legacy syntax.
			const migrated = migrateLegacyParams(trimmed);
			const options = parseViewParams(migrated ?? trimmed);

			if (!options.filename) {
				renderStatusCard(el, {
					icon: 'file-question', tone: 'error',
					title: t('noFileInBlock'), hint: t('noFileInBlockHint'),
					action: { label: t('importFile'), run: () => this.chooseFileFor(el, ctx, source) },
				});
				return;
			}
			options.filename = this.resolveRelative(options.filename, ctx.sourcePath);
			options.nativeOffice = useNativeOffice(options, Platform.isDesktop && Platform.isWin, this.settings.nativeOffice);
			const sectionInfo = ctx.getSectionInfo(el);
			// Reserve the final height synchronously so the code block occupies its
			// full height the instant Obsidian lays it out.  Without this the block
			// starts at 0 height, Obsidian anchors the scroll there, and the diagram
			// expanding to ~400px afterwards shoves the content above it off-screen.
			el.style.setProperty('min-height', `${options.height > 0 ? options.height : 400}px`);
			// Pass the live settings object so viewers see changes without reload.
			ctx.addChild(new FigureCodeBlock(el, this.app, options, ctx.sourcePath, source, sectionInfo, this.settings, stencilsDir));
		};
		this.registerMarkdownCodeBlockProcessor('fig-view', processBlock);
		if (legacy) {
			this.registerMarkdownCodeBlockProcessor('rich-view', processBlock);
			this.richSearch.blockLanguages = ['fig-view', 'rich-view'];
		}
	}

	/** Asks which file the block should show, then writes `file=` into it (an empty block, or one that names none). */
	private chooseFileFor(el: HTMLElement, ctx: MarkdownPostProcessorContext, source: string): void {
		openDiagramFilePicker(this.app, file => {
			void writeBlockParams(this.app, ctx.sourcePath, ctx.getSectionInfo(el), source, `file=${file.path}`);
		});
	}

	/** The tab view is registered once; each extension separately, because Obsidian may refuse one that another plugin owns. */
	private registerFileView(stencilsDir: string): void {
		try {
			this.registerView(FIGURE_FILE_VIEW_TYPE, leaf => new FigureFileView(leaf, this.settings, stencilsDir));
		} catch (err) {
			console.error('Figure View: could not register the file view', err);
			return;
		}
		this.viewRegistry.register(
			SEARCH_EXTENSIONS,
			ext => this.settings.openInFigureView[ext as keyof FigureViewSettings['openInFigureView']] !== false,
			ext => { this.registerExtensions([ext], FIGURE_FILE_VIEW_TYPE); },
		);
	}

	async loadSettings(): Promise<void> {
		const saved = ((await this.loadData()) ?? {}) as Partial<FigureViewSettings>;
		// Merge the nested switches one by one: a shallow merge would let a saved partial object wipe the other defaults.
		Object.assign(this.settings, DEFAULT_SETTINGS, saved, {
			uiLanguage: normalizeUiLanguage(saved.uiLanguage),
			openInFigureView: { ...DEFAULT_SETTINGS.openInFigureView, ...saved.openInFigureView },
		});
		setUiLanguage(this.settings.uiLanguage);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	private resolveRelative(filename: string, sourcePath: string): string {
		const norm = normalizePath(filename);
		if (this.app.vault.getAbstractFileByPath(norm)) return norm;
		// Resolve as a vault link relative to the source note (handles bare names).
		const resolved = this.app.metadataCache.getFirstLinkpathDest(norm, sourcePath);
		if (resolved instanceof TFile) return resolved.path;
		return norm;
	}
}
