import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * How each route is delivered.
 *
 *  • Prerender — static HTML generated at build time (full content + SEO tags
 *    for crawlers and AI engines; Angular hydrates it in the browser).
 *  • Client    — the plain app shell (index.csr.html), rendered in the browser.
 *
 * Store routes stay client-rendered: they are not launched (noindex) and read
 * the visitor's cart / selected product from browser storage, which does not
 * exist at build time. Every other route — including the redirects, which get a
 * small meta-refresh page — is prerendered.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'store/:category', renderMode: RenderMode.Client },
  { path: 'store-details', renderMode: RenderMode.Client },
  { path: 'allproducts', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
