import { Component, inject } from '@angular/core';
import { AnalyticsService } from '../../services/analytics';

/**
 * Cookie-consent banner (Google Consent Mode v2 · GDPR · India DPDP Act 2023).
 *
 * Rendered ONLY when an analytics ID is configured in analytics.config.ts and
 * the visitor has not chosen yet, so the site is visually unchanged until
 * analytics is switched on. Uses the theme's colour variables, fonts and
 * `.btn-default` buttons. It is a slim bar at the bottom of the viewport —
 * never a full-screen interstitial (Google's mobile page-experience rule).
 */
@Component({
  selector: 'app-consent-banner',
  templateUrl: './consent-banner.html',
  styleUrl: './consent-banner.css',
})
export class ConsentBannerComponent {
  readonly analytics = inject(AnalyticsService);
}
