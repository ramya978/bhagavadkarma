import { routes } from '../app.routes';
import { SEO_ROUTES, SECTIONS, resolveSeo } from './seo-data';

/**
 * Guards the SEO metadata against drift: the Initiatives pages once lost their
 * titles because routes were renamed without updating seo-data.ts.
 */
describe('SEO data', () => {
  const pagePaths = routes
    .filter((r) => r.redirectTo === undefined && r.path !== '**' && !r.path?.includes(':'))
    .map((r) => r.path ?? '');
  const indexable = Object.entries(SEO_ROUTES).filter(([k, e]) => k !== '**' && !e.noindex && !e.canonicalPath);

  it('has an entry for every routed page', () => {
    const missing = pagePaths.filter((p) => !SEO_ROUTES[p]);
    expect(missing).toEqual([]);
  });

  it('has no entries for routes that no longer exist', () => {
    const known = new Set([...routes.map((r) => r.path), 'store/skincare']);
    const orphaned = Object.keys(SEO_ROUTES).filter((k) => !known.has(k));
    expect(orphaned).toEqual([]);
  });

  it('keeps titles within 60 characters and unique', () => {
    const titles = indexable.map(([, e]) => e.title);
    expect(titles.filter((t) => t.length > 60)).toEqual([]);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('keeps meta descriptions between 120 and 160 characters', () => {
    const bad = indexable.filter(([, e]) => e.description.length < 120 || e.description.length > 160).map(([k]) => k);
    expect(bad).toEqual([]);
  });

  it('gives every indexable page a raster share image', () => {
    const bad = indexable.filter(([k, e]) => k !== '' && k !== 'sitemap' && !/\.(jpe?g|png|webp)$/.test(e.ogImage ?? '')).map(([k]) => k);
    expect(bad).toEqual([]);
  });

  it('points every section at a real page', () => {
    for (const s of Object.values(SECTIONS)) {
      expect(pagePaths).toContain(s.path.replace(/^\//, ''));
    }
  });

  it('resolves unknown URLs to the noindex 404 entry', () => {
    expect(resolveSeo('/does-not-exist').noindex).toBe(true);
    expect(resolveSeo('/our-guru?utm_source=x#top').title).toContain('Swami Bhadraanand');
  });
});
