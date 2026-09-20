import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DOCUMENT } from '@angular/core';
import { SeoService } from './seo';

type Graph = { '@graph': Array<Record<string, unknown>> };

describe('SeoService', () => {
  let seo: SeoService;
  let doc: Document;

  const meta = (sel: string) => doc.head.querySelector(sel)?.getAttribute('content');
  const link = (sel: string) => doc.head.querySelector(sel)?.getAttribute('href');
  const graph = () => JSON.parse(doc.getElementById('seo-jsonld')!.textContent!) as Graph;
  const nodesOfType = (t: string) => graph()['@graph'].filter((n) => [].concat(n['@type'] as never).includes(t as never));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    seo = TestBed.inject(SeoService);
    doc = TestBed.inject(DOCUMENT);
  });

  it('writes page-specific title, description, canonical and social tags', () => {
    seo.apply('/our-guru');
    expect(doc.title).toContain('Swami Bhadraanand');
    expect(meta('meta[name="description"]')).toContain('Himalayan monk');
    expect(link('link[rel="canonical"]')).toBe('https://bhagavadkarma.org/our-guru');
    expect(meta('meta[property="og:url"]')).toBe('https://bhagavadkarma.org/our-guru');
    expect(meta('meta[property="og:image"]')).toBe('https://bhagavadkarma.org/assets/images/og/our-guru.jpg');
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(meta('meta[name="robots"]')).toMatch(/^index, follow/);
  });

  it('gives social cards their own copy, distinct from the SERP description', () => {
    seo.apply('/feed-a-monk');
    const d = meta('meta[name="description"]');
    expect(meta('meta[property="og:description"]')).not.toBe(d);
    expect(meta('meta[name="twitter:description"]')).not.toBe(d);
  });

  it('strips query strings and trailing slashes from the canonical URL', () => {
    seo.apply('/contact/?utm_source=facebook#map');
    expect(link('link[rel="canonical"]')).toBe('https://bhagavadkarma.org/contact');
  });

  it('marks unlaunched store and unknown pages noindex', () => {
    seo.apply('/store-details');
    expect(meta('meta[name="robots"]')).toBe('noindex, follow');
    seo.apply('/no-such-page');
    expect(meta('meta[name="robots"]')).toBe('noindex, follow');
    expect(doc.title).toContain('Page Not Found');
  });

  it('points the /act-for-good hub at its canonical twin', () => {
    seo.apply('/act-for-good');
    expect(link('link[rel="canonical"]')).toBe('https://bhagavadkarma.org/feed-a-monk');
  });

  it('emits the entity graph and no FAQPage when no FAQ is visible', () => {
    seo.apply('/');
    expect(nodesOfType('NGO').length).toBe(1);
    expect(nodesOfType('WebSite').length).toBe(1);
    expect(nodesOfType('LocalBusiness').length).toBe(1);
    expect(nodesOfType('FAQPage').length).toBe(0);
  });

  it('builds a valid BreadcrumbList where every crumb has a URL', () => {
    seo.apply('/farmer-support');
    const [crumbs] = nodesOfType('BreadcrumbList');
    const items = crumbs['itemListElement'] as Array<{ position: number; item?: string }>;
    expect(items.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(items.every((i) => typeof i.item === 'string' && i.item.startsWith('https://'))).toBe(true);
  });

  it('adds Service and Person schema on the relevant pages', () => {
    seo.apply('/aura-mechanism');
    expect(nodesOfType('Service').length).toBe(1);
    seo.apply('/our-guru');
    expect(nodesOfType('Person').length).toBe(1);
  });

  it('preloads the hero banner and removes the hint on pages without one', () => {
    seo.apply('/farmer-support');
    expect(link('link[rel="preload"][data-hero]')).toBe('/assets/images/banners/farmer-support-banner.webp');
    seo.apply('/our-guru');
    expect(doc.head.querySelector('link[rel="preload"][data-hero]')).toBeNull();
  });

  it('never duplicates head tags across navigations', () => {
    seo.apply('/wisdom');
    seo.apply('/news');
    expect(doc.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(doc.head.querySelectorAll('meta[property="og:image"]').length).toBe(1);
    expect(doc.head.querySelectorAll('#seo-jsonld').length).toBe(1);
  });

  /**
   * Staging (stg.bhagavadkarma.org) is kept out of search by .htaccess, which
   * serves robots-staging.txt and an X-Robots-Tag header. This covers the case
   * where a copy of the site is served without that server config.
   */
  it('forces noindex when the page is served from a host other than the live domain', () => {
    const onHost = (hostname: string) => {
      TestBed.resetTestingModule();
      const base = document.implementation.createHTMLDocument('host test');
      const stub = new Proxy(base, {
        get(target, key) {
          if (key === 'defaultView') return { location: { hostname } };
          const value = Reflect.get(target, key);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      }) as Document;
      TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: DOCUMENT, useValue: stub }] });
      TestBed.inject(SeoService).apply('/our-guru');
      return base.head.querySelector('meta[name="robots"]')?.getAttribute('content');
    };

    expect(onHost('stg.bhagavadkarma.org')).toBe('noindex, follow');
    expect(onHost('bhagavadkarma.org')).toMatch(/^index, follow/);
    expect(onHost('localhost')).toMatch(/^index, follow/);
  });
});
