import { nativePreview, type NativePreview } from './nativeOffice';
import { clampZoomPercent } from './slideFit';

/** A single Office-exported slide with the same scale and scrolling model as the built-in viewer. */
export class NativeSlides {
	readonly slideWidth: number;
	readonly slideHeight: number;
	readonly slideCount: number;
	zoomPercent = 100;
	private image: HTMLImageElement;
	private request = 0;

	constructor(private bytes: Uint8Array, stage: HTMLElement, first: NativePreview) {
		this.slideWidth = first.width;
		this.slideHeight = first.height;
		this.slideCount = first.slideCount;
		this.image = stage.createEl('img', { cls: 'fig-view-slide' });
		this.image.draggable = false;
		this.image.src = first.url;
		this.resize();
	}

	async goToSlide(index: number): Promise<void> {
		const request = ++this.request;
		const slide = await nativePreview(this.bytes, 'pptx', String(index + 1));
		if (request === this.request) this.image.src = slide.url;
	}

	setZoom(percent: number): Promise<void> {
		this.zoomPercent = clampZoomPercent(percent);
		this.resize();
		return Promise.resolve();
	}

	private resize(): void {
		this.image.style.setProperty('width', (this.slideWidth * this.zoomPercent / 100) + 'px');
		this.image.style.setProperty('height', (this.slideHeight * this.zoomPercent / 100) + 'px');
	}

	destroy(): void {
		this.request++;
		this.image.remove();
	}
}
