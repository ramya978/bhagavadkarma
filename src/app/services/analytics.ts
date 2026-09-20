/**
 * ────────────────────────────────────────────────────────────────────────────
 *  AnalyticsService — GA4 / GTM with Google Consent Mode v2
 * ────────────────────────────────────────────────────────────────────────────
 *  Inert until an ID is set in src/app/analytics.config.ts.
 *
 *  • Consent Mode v2 defaults (all storage denied) are declared in index.html
 *    <head> BEFORE any tag, and a stored choice is restored there too.
 *  • SPA page views: one `page_view` per Router navigation, sent after
 *    SeoService has updated <title> (GA4's automatic page view is disabled so
 *    nothing is double counted).
 *  • Conversion events, captured with ONE delegated listener per event type
 *    (cheap for INP — no per-element handlers, no template changes):
 *        phone_click   — any tel: link
 *        email_click   — any mailto: link
 *        cta_click     — links to /appointment, /donation, /member, /contact
 *                        and external booking/payment links
 *        scroll_depth  — 25 / 50 / 75 / 90 % of each page
 *        generate_lead — contact + appointment forms (called by the pages)
 *        sign_up       — membership form (called by the page)
 *        donation      — successful Razorpay donation (called by the page)
 *  • UTM / gclid capture: campaign parameters from the landing URL are kept in
 *    sessionStorage and attached to every conversion event, so attribution
 *    survives in-app navigation without appending ?utm_… to every internal URL
 *    (which would create duplicate URLs and self-referrals).
 * ────────────────────────────────────────────────────────────────────────────
 */
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { ANALYTICS_CONFIG } from '../analytics.config';

type ConsentChoice = 'granted' | 'denied';
type Params = Record<string, string | number | boolean | undefined>;

const CONSENT_KEY = 'bk_consent';
const UTM_KEY = 'bk_utm';
const CAMPAIGN_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
const CTA_PATHS = ['/appointment', '/donation', '/member', '/contact'];

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** True when a GA4 or GTM ID is configured. */
  readonly enabled = !!(ANALYTICS_CONFIG.ga4MeasurementId || ANALYTICS_CONFIG.gtmContainerId);
  /** Drives the cookie-consent banner (only ever true when `enabled`). */
  readonly showBanner = signal(false);

  private tagsLoaded = false;
  private firstPageView = true;
  private scrollMarks = new Set<number>();

  init(): void {
    if (!this.isBrowser || !this.enabled) return;

    this.captureCampaign();
    const choice = this.storedChoice();
    if (!choice) this.showBanner.set(true);
    if (ANALYTICS_CONFIG.consentMode === 'advanced' || choice === 'granted') this.loadTags();

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.pageView());
    if (this.router.navigated) this.pageView();

    this.doc.addEventListener('click', (e) => this.onClick(e), { capture: true, passive: true });
    this.doc.defaultView?.addEventListener('scroll', () => this.onScroll(), { passive: true });
  }

  // ── consent ───────────────────────────────────────────────────────────────

  acceptConsent(): void {
    this.setConsent('granted');
  }

  rejectConsent(): void {
    this.setConsent('denied');
  }

  /** Re-open the banner so a visitor can change their choice (DPDP: withdrawable). */
  reviewConsent(): void {
    if (this.enabled) this.showBanner.set(true);
  }

  private setConsent(choice: ConsentChoice): void {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      /* storage unavailable — choice applies to this page view only */
    }
    this.gtag('consent', 'update', {
      ad_storage: choice,
      ad_user_data: choice,
      ad_personalization: choice,
      analytics_storage: choice,
    });
    this.showBanner.set(false);
    if (choice === 'granted') this.loadTags();
  }

  private storedChoice(): ConsentChoice | null {
    try {
      const v = localStorage.getItem(CONSENT_KEY);
      return v === 'granted' || v === 'denied' ? v : null;
    } catch {
      return null;
    }
  }

  // ── public tracking API (called from pages) ───────────────────────────────

  /** Contact / appointment form submitted successfully. */
  trackLead(form: 'contact' | 'appointment'): void {
    this.event('generate_lead', { form_name: form });
  }

  /** Membership form submitted successfully. */
  trackSignUp(): void {
    this.event('sign_up', { method: 'membership_form' });
  }

  /** Razorpay donation completed. `amount` in INR. */
  trackDonation(amount: number, paymentId: string, cause?: string): void {
    this.event('donation', { value: amount, currency: 'INR', transaction_id: paymentId, donation_cause: cause });
  }

  // ── internals ─────────────────────────────────────────────────────────────

  private loadTags(): void {
    if (this.tagsLoaded) return;
    this.tagsLoaded = true;
    const { ga4MeasurementId: ga4, gtmContainerId: gtm } = ANALYTICS_CONFIG;

    if (gtm) {
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      this.injectScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`);
    } else if (ga4) {
      this.injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`);
      this.gtag('js', new Date());
      // Page views are sent manually on every Router navigation (see pageView).
      this.gtag('config', ga4, { send_page_view: false });
    }
  }

  private injectScript(src: string): void {
    const s = this.doc.createElement('script');
    s.async = true;
    s.src = src;
    this.doc.head.appendChild(s);
  }

  private pageView(): void {
    this.scrollMarks.clear();
    const loc = this.doc.defaultView!.location;
    // The landing hit keeps its query string (UTMs/gclid) so GA4 attributes
    // the session; later in-app page views use the clean canonical URL.
    const pageLocation = this.firstPageView ? loc.href : loc.origin + loc.pathname;
    this.firstPageView = false;
    // Defer one frame so SeoService has already written the new <title>.
    setTimeout(() => this.event('page_view', { page_location: pageLocation, page_title: this.doc.title }, false));
  }

  private onClick(e: Event): void {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    const label = (a.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 100);

    if (href.startsWith('tel:')) {
      this.event('phone_click', { link_text: label, phone_number: href.slice(4) });
    } else if (href.startsWith('mailto:')) {
      this.event('email_click', { link_text: label });
    } else {
      let url: URL;
      try {
        url = new URL(a.href);
      } catch {
        return;
      }
      const internal = url.origin === this.doc.defaultView!.location.origin;
      const isCta = internal
        ? CTA_PATHS.includes(url.pathname)
        : /razorpay\.com|swamiofthesouth\.in/.test(url.hostname);
      if (isCta) this.event('cta_click', { link_text: label, link_url: url.href, link_internal: internal });
    }
  }

  private onScroll(): void {
    const el = this.doc.documentElement;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    const pct = (el.scrollTop / max) * 100;
    for (const mark of ANALYTICS_CONFIG.scrollMilestones) {
      if (pct >= mark && !this.scrollMarks.has(mark)) {
        this.scrollMarks.add(mark);
        this.event('scroll_depth', { percent_scrolled: mark });
      }
    }
  }

  private captureCampaign(): void {
    try {
      const params = new URLSearchParams(this.doc.defaultView!.location.search);
      const found: Params = {};
      for (const p of CAMPAIGN_PARAMS) {
        const v = params.get(p);
        if (v) found[p] = v;
      }
      if (Object.keys(found).length) sessionStorage.setItem(UTM_KEY, JSON.stringify(found));
    } catch {
      /* ignore */
    }
  }

  private campaign(): Params {
    try {
      const raw = sessionStorage.getItem(UTM_KEY);
      if (!raw) return {};
      const utm = JSON.parse(raw) as Params;
      return {
        campaign_source: utm['utm_source'],
        campaign_medium: utm['utm_medium'],
        campaign_name: utm['utm_campaign'],
        campaign_term: utm['utm_term'],
        campaign_content: utm['utm_content'],
        gclid: utm['gclid'],
      };
    } catch {
      return {};
    }
  }

  private event(name: string, params: Params, withCampaign = true): void {
    if (!this.isBrowser || !this.enabled) return;
    const payload = withCampaign ? { ...this.campaign(), ...params } : params;
    if (ANALYTICS_CONFIG.gtmContainerId) {
      window.dataLayer.push({ event: name, ...payload });
    } else {
      this.gtag('event', name, payload);
    }
  }

  private gtag(...args: unknown[]): void {
    if (!this.isBrowser) return;
    window.dataLayer = window.dataLayer || [];
    if (window.gtag) window.gtag(...args);
    else window.dataLayer.push(args);
  }
}
