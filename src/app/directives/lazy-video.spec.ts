import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LazyVideoDirective } from './lazy-video';

@Component({
  imports: [LazyVideoDirective],
  template: `
    <video muted loop playsinline preload="none" poster="poster.webp" lazyVideo>
      <source data-src="intro.mp4" type="video/mp4" />
    </video>
  `,
})
class HostComponent {}

/** Captures the observer the directive creates so the test can fire it. */
function stubIntersectionObserver() {
  const instances: { callback: IntersectionObserverCallback; disconnect: () => void }[] = [];
  class Stub {
    disconnect = vi.fn();
    observe = vi.fn();
    unobserve = vi.fn();
    constructor(public callback: IntersectionObserverCallback) {
      instances.push(this as unknown as (typeof instances)[number]);
    }
  }
  vi.stubGlobal('IntersectionObserver', Stub);
  return instances;
}

describe('LazyVideoDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let video: HTMLVideoElement;
  let source: HTMLSourceElement;

  const create = async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable(); // afterNextRender
    video = fixture.nativeElement.querySelector('video');
    source = fixture.nativeElement.querySelector('source');
  };

  beforeEach(() => {
    // jsdom has no media stack: load()/play() would throw "not implemented".
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('does not touch the source while the video is out of view', async () => {
    stubIntersectionObserver();
    await create();

    expect(source.getAttribute('src')).toBeNull();
    expect(source.dataset['src']).toBe('intro.mp4');
    expect(HTMLMediaElement.prototype.load).not.toHaveBeenCalled();
  });

  it('attaches the source and plays once the video scrolls into view', async () => {
    const observers = stubIntersectionObserver();
    await create();

    observers[0].callback([{ isIntersecting: true } as IntersectionObserverEntry], null!);

    expect(source.getAttribute('src')).toContain('intro.mp4');
    expect(source.dataset['src']).toBeUndefined();
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(1);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    expect(observers[0].disconnect).toHaveBeenCalled();
  });

  it('ignores a second intersection so the video is never reloaded', async () => {
    const observers = stubIntersectionObserver();
    await create();

    observers[0].callback([{ isIntersecting: true } as IntersectionObserverEntry], null!);
    observers[0].callback([{ isIntersecting: true } as IntersectionObserverEntry], null!);

    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(1);
  });

  it('loads immediately when the browser has no IntersectionObserver', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    await create();

    expect(source.getAttribute('src')).toContain('intro.mp4');
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(1);
  });

  it('keeps the poster and preload="none" on the element', async () => {
    stubIntersectionObserver();
    await create();

    expect(video.getAttribute('preload')).toBe('none');
    expect(video.getAttribute('poster')).toBe('poster.webp');
  });
});
