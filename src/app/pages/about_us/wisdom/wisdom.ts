import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-wisdom',
  imports: [RouterLink],
  templateUrl: './wisdom.html',
  styleUrl: './wisdom.css',
})
export class WisdomComponent implements AfterViewInit , OnDestroy {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * NOTE: wisdom.html currently has no `#bgVideo` element (the banner video was
   * replaced by a background image). Without the guards below, playVideo()
   * threw "Cannot read properties of undefined (reading 'nativeElement')" on
   * every visit — a console error that also shows up in Lighthouse's
   * "Best Practices" audit. The guards keep the original behaviour intact if a
   * `#bgVideo` element is added back, and skip it during build-time prerendering.
   */
  @ViewChild('bgVideo') bgVideo?: ElementRef<HTMLVideoElement>;

  ngAfterViewInit() {
    if (!this.isBrowser) return;
    setTimeout(() => {
      this.playVideo();
    }, 100);
  }

  playVideo() {
    if (!this.bgVideo) return;
    const video = this.bgVideo.nativeElement;
    video.muted = true;
    video.volume = 0;
    video.load(); // ← Key fix: reload pannitu play pann

    video.play().catch(err => {
      console.warn('Autoplay blocked:', err);
      document.addEventListener('click', () => {
        video.muted = true;
        video.play();
      }, { once: true });
    });
  }

  ngOnDestroy() {
    if (this.bgVideo) {
      const video = this.bgVideo.nativeElement;
      video.pause();
      video.src = '';
      video.load();
    }
  }
}
