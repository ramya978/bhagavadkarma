/**
 * ────────────────────────────────────────────────────────────────────────────
 *  SeoService  —  dynamic per-route SEO for the Bhagavad Karma app
 * ────────────────────────────────────────────────────────────────────────────
 *  Angular renders one app shell and swaps components on navigation, so a
 *  single static <title>/description would apply to every URL. This service
 *  listens for route changes and rewrites, per page:
 *
 *    • <title>, <meta name="description">, <meta name="robots">
 *    • <link rel="canonical"> + <link rel="alternate" hreflang>
 *    • Open Graph (og:*) and Twitter/X Card (twitter:*) tags
 *    • JSON-LD: WebPage subtype, BreadcrumbList, ImageObject, Service,
 *      Person (founder), ContactPage→LocalBusiness, DonateAction, FAQPage
 *
 *  It runs both in the browser and during build-time prerendering (the
 *  server platform provides DOCUMENT), so every prerendered HTML file ships
 *  its own correct tags — crawlers and social scrapers that do not execute
 *  JavaScript still see them. It writes only to <head>; the UI is untouched.
 * ────────────────────────────────────────────────────────────────────────────
 */
import { Injectable, inject, DOCUMENT, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { FOUNDER, SECTIONS, SEO_DEFAULT, SITE, SITE_URL, resolveSeo, routeKey, type SeoEntry } from './seo-data';
import { LASTMOD } from './seo-lastmod.generated';

const SEO_DEFAULT_DESCRIPTION = SEO_DEFAULT.description;

/** The one host whose pages may be indexed (see isNonLiveHost). */
const LIVE_HOST = new URL(SITE_URL).hostname;

/** Development hosts: not reachable by crawlers, so they keep the normal tags. */
const LOCAL_HOSTS = /^(localhost|127\.0\.0\.1|\[::1\]|.+\.local)$/i;

/** All share images are generated at exactly this size (scripts/optimize-images.mjs). */
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Subscribe once to route changes and refresh all head tags per page. */
  init(): void {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.apply(e.urlAfterRedirects));
    // If the first navigation already finished before init() ran, apply now.
    if (this.router.navigated) this.apply(this.router.url);
  }

  /** Resolve metadata for the URL and write every head tag. */
  apply(url: string): void {
    const entry = resolveSeo(url);
    const canonical = this.absolute(entry.canonicalPath ?? this.canonicalPath(url));
    const image = this.absolute(entry.ogImage ?? SITE.defaultOgImage);
    const imageAlt = entry.ogImageAlt ?? `${entry.breadcrumb ?? SITE.name} — ${SITE.name}`;
    const ogDescription = entry.ogDescription ?? entry.description;
    const twitterDescription = entry.twitterDescription ?? ogDescription;

    // ── Title, description, robots ─────────────────────────────────────────
    this.title.setTitle(entry.title);
    this.setName('description', entry.description);
    this.setName(
      'robots',
      entry.noindex || this.isNonLiveHost()
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    // ── Canonical + language alternates (single-language site: self + x-default)
    this.setLink('canonical', canonical);
    this.setLink('alternate', canonical, 'en-IN');
    this.setLink('alternate', canonical, 'x-default');

    // ── Open Graph ─────────────────────────────────────────────────────────
    this.setProp('og:title', entry.title);
    this.setProp('og:description', ogDescription);
    this.setProp('og:url', canonical);
    this.setProp('og:type', entry.ogType ?? 'website');
    this.setProp('og:image', image);
    this.setProp('og:image:secure_url', image);
    this.setProp('og:image:type', 'image/jpeg');
    this.setProp('og:image:width', String(OG_WIDTH));
    this.setProp('og:image:height', String(OG_HEIGHT));
    this.setProp('og:image:alt', imageAlt);
    this.setProp('og:site_name', SITE.name);
    this.setProp('og:locale', SITE.locale);

    // ── Twitter / X Card ───────────────────────────────────────────────────
    this.setName('twitter:card', 'summary_large_image');
    this.setName('twitter:title', entry.title);
    this.setName('twitter:description', twitterDescription);
    this.setName('twitter:image', image);
    this.setName('twitter:image:alt', imageAlt);
    if (SITE.twitterHandle) {
      this.setName('twitter:site', SITE.twitterHandle);
      this.setName('twitter:creator', SITE.twitterHandle);
    }

    // ── LCP hint: preload this page's above-the-fold header image ──────────
    this.setHeroPreload(entry.heroImage);

    // ── Structured data ────────────────────────────────────────────────────
    this.setJsonLd(this.buildGraph(url, entry, canonical, image, imageAlt));
  }

  /**
   * True when the page is being viewed on a public host that is not the live
   * domain — staging (stg.bhagavadkarma.org) or any other copy of the site.
   * Local development hosts are excluded: they are not reachable by crawlers.
   *
   * Staging is kept out of search by public/.htaccess, which serves
   * robots-staging.txt and an "X-Robots-Tag: noindex" header on that host. This
   * is the second line of defence for crawlers that execute JavaScript: if the
   * server config is ever missing on a copy of the site, the page still says
   * noindex. It is browser-only on purpose — during prerendering there is no
   * real host, and writing noindex into the static files would hide the live
   * site from Google.
   */
  private isNonLiveHost(): boolean {
    if (!this.isBrowser) return false;
    const host = this.doc.defaultView?.location?.hostname;
    if (!host || LOCAL_HOSTS.test(host)) return false;
    return host !== LIVE_HOST && host !== `www.${LIVE_HOST}`;
  }

  /**
   * The header banner is a CSS background, which the browser normally finds
   * only after the stylesheet is applied. A <link rel="preload"> in the
   * (prerendered) <head> starts that download immediately — usually the
   * biggest single Largest Contentful Paint improvement on interior pages.
   */
  private setHeroPreload(href: string | undefined): void {
    let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="preload"][data-hero]');
    if (!href) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'preload');
      link.setAttribute('as', 'image');
      link.setAttribute('type', 'image/webp');
      link.setAttribute('fetchpriority', 'high');
      link.setAttribute('data-hero', '');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  // ── head helpers ──────────────────────────────────────────────────────────

  private setName(name: string, content: string): void {
    if (this.meta.getTag(`name="${name}"`)) this.meta.updateTag({ name, content });
    else this.meta.addTag({ name, content });
  }

  private setProp(property: string, content: string): void {
    if (this.meta.getTag(`property="${property}"`)) this.meta.updateTag({ property, content });
    else this.meta.addTag({ property, content });
  }

  /** Create or update a <link rel> (optionally keyed by hreflang). */
  private setLink(rel: string, href: string, hreflang?: string): void {
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
    let link = this.doc.head.querySelector<HTMLLinkElement>(selector);
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', rel);
      if (hreflang) link.setAttribute('hreflang', hreflang);
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  /** Replace the per-page JSON-LD block (identified by its id). */
  private setJsonLd(graph: unknown): void {
    const id = 'seo-jsonld';
    let script = this.doc.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = this.doc.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      this.doc.head.appendChild(script);
    }
    script.textContent = JSON.stringify(graph);
  }

  // ── JSON-LD builders ──────────────────────────────────────────────────────

  private buildGraph(url: string, entry: SeoEntry, canonical: string, image: string, imageAlt: string): object {
    const key = routeKey(url);
    const org = { '@id': `${SITE_URL}/#organization` };
    const dateModified = LASTMOD[key];

    const page: Record<string, unknown> = {
      '@type': entry.pageType ?? 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: entry.title,
      description: entry.description,
      inLanguage: SITE.language,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: org,
      publisher: org,
      breadcrumb: { '@id': `${canonical}#breadcrumb` },
      primaryImageOfPage: { '@id': `${canonical}#primaryimage` },
    };
    if (dateModified) page['dateModified'] = dateModified;

    const graph: object[] = [
      ...this.entityGraph(),
      page,
      {
        '@type': 'ImageObject',
        '@id': `${canonical}#primaryimage`,
        url: image,
        contentUrl: image,
        width: OG_WIDTH,
        height: OG_HEIGHT,
        caption: imageAlt,
      },
      this.breadcrumb(entry, canonical),
    ];

    // Service offered by the organisation (bookable wellness services).
    if (entry.service) {
      graph.push({
        '@type': 'Service',
        '@id': `${canonical}#service`,
        name: entry.service.name,
        serviceType: entry.service.serviceType,
        description: entry.description,
        url: canonical,
        image,
        provider: org,
        areaServed: { '@type': 'Country', name: 'India' },
        availableChannel: {
          '@type': 'ServiceChannel',
          serviceUrl: `${SITE_URL}/appointment`,
          servicePhone: SITE.telephone,
        },
      });
      page['mainEntity'] = { '@id': `${canonical}#service` };
    }

    // Founder profile (Person entity — strongest E-E-A-T / AI-citation signal).
    if (key === 'our-guru') {
      graph.push({
        '@type': 'Person',
        '@id': FOUNDER.id,
        name: FOUNDER.name,
        honorificPrefix: FOUNDER.honorificPrefix,
        alternateName: [...FOUNDER.alternateName],
        sameAs: [...FOUNDER.sameAs],
        description: FOUNDER.description,
        image: FOUNDER.image,
        url: canonical,
        jobTitle: 'Founder and Spiritual Guide',
        worksFor: org,
        award: [...FOUNDER.award],
        knowsAbout: [...FOUNDER.knowsAbout],
        subjectOf: FOUNDER.subjectOf.map((u) => ({ '@type': 'CreativeWork', url: u })),
      });
      page['mainEntity'] = { '@id': FOUNDER.id };
    }

    if (key === 'who-we-are') page['mainEntity'] = org;
    if (key === 'contact') page['mainEntity'] = { '@id': `${SITE_URL}/#localbusiness` };

    // Donation page: machine-readable "donate" action on the organisation.
    if (key === 'donation') {
      page['potentialAction'] = {
        '@type': 'DonateAction',
        name: 'Donate to Bhagavad Karma',
        recipient: org,
        target: canonical,
      };
    }

    // FAQPage — only when the page has a real, visible Q&A section.
    if (entry.faq?.length) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: entry.faq.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      });
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }

  /**
   * Site-wide entity definitions, emitted on every page and referenced by @id:
   * the organisation (NGO), the website and the physical location
   * (LocalBusiness). One definition, generated from seo-data.ts, so the NAP
   * (name, address, phone) can never drift between pages.
   */
  private entityGraph(): object[] {
    const address = {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    };
    const logo = {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: SITE.logo,
      contentUrl: SITE.logo,
      width: 512,
      height: 512,
      caption: SITE.name,
    };

    const organization: Record<string, unknown> = {
      '@type': 'NGO',
      '@id': `${SITE_URL}/#organization`,
      name: SITE.name,
      legalName: SITE.legalName,
      alternateName: SITE.legalName,
      url: `${SITE_URL}/`,
      logo,
      image: { '@id': `${SITE_URL}/#logo` },
      description: SEO_DEFAULT_DESCRIPTION,
      email: SITE.email,
      telephone: SITE.telephone,
      address,
      areaServed: { '@type': 'Country', name: 'India' },
      foundingLocation: SITE.foundingLocation,
      founder: { '@type': 'Person', '@id': FOUNDER.id, name: FOUNDER.name, url: `${SITE_URL}/our-guru` },
      knowsAbout: [...SITE.knowsAbout],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: SITE.telephone,
        email: SITE.email,
        contactType: 'customer support',
        areaServed: 'IN',
        availableLanguage: ['en', 'kn', 'ta', 'hi', 'ml'],
      },
    };
    if (SITE.sameAs.length) organization['sameAs'] = [...SITE.sameAs];

    const localBusiness: Record<string, unknown> = {
      '@type': 'LocalBusiness',
      '@id': `${SITE_URL}/#localbusiness`,
      name: SITE.name,
      image: SITE.defaultOgImage,
      logo: { '@id': `${SITE_URL}/#logo` },
      url: `${SITE_URL}/`,
      telephone: SITE.telephone,
      email: SITE.email,
      address,
      hasMap: SITE.mapUrl,
      parentOrganization: { '@id': `${SITE_URL}/#organization` },
    };
    if (SITE.sameAs.length) localBusiness['sameAs'] = [...SITE.sameAs];
    if (SITE.local.geo) {
      localBusiness['geo'] = { '@type': 'GeoCoordinates', ...SITE.local.geo };
    }
    if (SITE.local.openingHours.length) {
      localBusiness['openingHoursSpecification'] = SITE.local.openingHours.map((h) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: h.days,
        opens: h.opens,
        closes: h.closes,
      }));
    }
    if (SITE.local.priceRange) localBusiness['priceRange'] = SITE.local.priceRange;

    const website = {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE.name,
      alternateName: SITE.legalName,
      inLanguage: SITE.language,
      publisher: { '@id': `${SITE_URL}/#organization` },
      // No SearchAction: the site has no search feature (and Google retired the
      // sitelinks search box in 2024), so declaring one would be inaccurate.
    };

    return [organization, website, localBusiness];
  }

  /**
   * Home → single crumb; interior pages → Home ▸ [Section ▸] Page.
   * Every crumb carries an `item` URL (required by Google for all but the last).
   */
  private breadcrumb(entry: SeoEntry, canonical: string): object {
    const items: object[] = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }];
    const section = entry.section ? SECTIONS[entry.section] : undefined;
    const sectionUrl = section ? this.absolute(section.path) : undefined;
    if (section && sectionUrl !== canonical) {
      items.push({ '@type': 'ListItem', position: items.length + 1, name: section.name, item: sectionUrl });
    }
    if (entry.breadcrumb && canonical !== `${SITE_URL}/`) {
      items.push({ '@type': 'ListItem', position: items.length + 1, name: entry.breadcrumb, item: canonical });
    }
    return { '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`, itemListElement: items };
  }

  // ── url helpers ───────────────────────────────────────────────────────────

  /** Trailing-slash-free path without query/fragment ("/" for home). */
  private canonicalPath(url: string): string {
    const key = routeKey(url);
    return key ? `/${key}` : '/';
  }

  /** Turn a relative path into an absolute https URL. */
  private absolute(src: string): string {
    if (/^https?:\/\//i.test(src)) return src;
    return `${SITE_URL}${src.startsWith('/') ? src : '/' + src}`;
  }
}
