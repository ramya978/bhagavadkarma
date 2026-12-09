/**
 * ────────────────────────────────────────────────────────────────────────────
 *  Analytics configuration  (Google Analytics 4 / Google Tag Manager)
 * ────────────────────────────────────────────────────────────────────────────
 *  Everything analytics-related is OFF while both IDs are empty: no tag is
 *  loaded, no cookie banner is shown and the site looks exactly as it does
 *  today. Paste your IDs below and rebuild to switch it on.
 *
 *  Use ONE of the two (not both, or page views are counted twice):
 *    • ga4MeasurementId  — simplest: loads gtag.js directly.
 *        GA4 → Admin → Data streams → Web → "Measurement ID" (G-XXXXXXXXXX)
 *    • gtmContainerId    — recommended if marketing will add more tags later.
 *        tagmanager.google.com → Container ID (GTM-XXXXXXX). Inside GTM add a
 *        "Google tag" with your G- ID and triggers on the dataLayer events
 *        listed in services/analytics.ts.
 *
 *  consentMode:
 *    • 'advanced' — tags load immediately with storage DENIED and send
 *      cookieless pings until the visitor accepts; lets GA4 model conversions
 *      from visitors who decline (Google's recommendation).
 *    • 'basic'    — no Google tag loads at all until the visitor accepts
 *      (most conservative reading of GDPR / India's DPDP Act 2023).
 * ────────────────────────────────────────────────────────────────────────────
 */
export const ANALYTICS_CONFIG = {
  ga4MeasurementId: 'G-NQW27PKDBK', // e.g. 'G-XXXXXXXXXX'
  gtmContainerId: '', // e.g. 'GTM-XXXXXXX'
  consentMode: 'advanced' as 'advanced' | 'basic',
  /** Scroll-depth milestones (percent of page height) sent as `scroll_depth`. */
  scrollMilestones: [25, 50, 75, 90],
};
