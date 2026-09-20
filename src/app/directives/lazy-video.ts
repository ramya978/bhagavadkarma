import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * ────────────────────────────────────────────────────────────────────────────
 *  LazyVideoDirective — `lazyVideo` on a decorative background <video>
 * ────────────────────────────────────────────────────────────────────────────
 *  Holds a background video back until it is about to scroll into view.
 *
 *  WHY: `autoplay` tells the browser to start buffering the moment the element
 *  is parsed, whatever `preload` says. The intro video used on the home and
 *  spiritual-wellness pages is 17 MB (4 min 38 s at 848×480) and sits far below
 *  the fold, so every visitor paid for it up front — on mobile data too, and
 *  competing for bandwidth with the images that decide LCP.
 *
 *  HOW: the markup drops `autoplay`, sets `preload="none"`, shows a `poster`
 *  and carries `<source data-src="…">` instead of `src`, so the browser has
 *  nothing to fetch. This directive copies `data-src` to `src` and starts
 *  playback once an IntersectionObserver reports the element is within
 *  ROOT_MARGIN of the viewport. The poster is the video's own first frame, so
 *  the swap is invisible — the section looks exactly as it did before.
 *
 *  Prerendering is unaffected: `afterNextRender` never runs on the server, so
 *  the prerendered HTML carries the poster and no video request at all.
 *
 *  Not for above-the-fold videos (the hero, the page-header banners): those are
 *  small, visible immediately, and must keep plain `autoplay`.
 * ────────────────────────────────────────────────────────────────────────────
 */

/** Start fetching this far before the video reaches the viewport. */
const ROOT_MARGIN = '200px 0px';

@Directive({
  selector: 'video[lazyVideo]',
})
export class LazyVideoDirective implements OnDestroy {
  private readonly video = inject<ElementRef<HTMLVideoElement>>(ElementRef).nativeElement;
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      // Browsers without IntersectionObserver just load the video straight away.
      // `typeof` rather than `'…' in window`: the property can exist and hold
      // undefined (older polyfill loaders, some test environments).
      if (typeof IntersectionObserver !== 'function') {
        this.start();
        return;
      }
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) this.start();
        },
        { rootMargin: ROOT_MARGIN },
      );
      this.observer.observe(this.video);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  /** Attach the real source and play. Safe to call more than once. */
  private start(): void {
    this.observer?.disconnect();
    this.observer = undefined;

    const sources = Array.from(this.video.querySelectorAll<HTMLSourceElement>('source[data-src]'));
    if (!sources.length) return; // already started
    for (const source of sources) {
      source.src = source.dataset['src']!;
      delete source.dataset['src'];
    }
    this.video.load();
    // Playback can still be refused (a data-saver setting, reduced-motion on
    // some platforms). The poster stays on screen, so there is nothing to
    // recover from — but an unhandled rejection would show up in the console.
    this.video.play()?.catch(() => {});
  }
}
