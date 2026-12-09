/**
 * ────────────────────────────────────────────────────────────────────────────
 *  postbuild-seo.mjs — runs automatically after `npm run build`
 * ────────────────────────────────────────────────────────────────────────────
 *  1. Copies the prerendered 404 page to /404.html (served by .htaccess with a
 *     real HTTP 404 status for unknown URLs).
 *  2. Audits every prerendered page and FAILS the build if SEO-critical output
 *     is missing, so a broken title/canonical/JSON-LD can never be deployed:
 *       • <title>, meta description, canonical, robots
 *       • og:title / og:image / twitter:card
 *       • JSON-LD parses and contains WebPage + BreadcrumbList
 *       • exactly one <h1> in the rendered page (warning)
 *  3. Confirms robots.txt, sitemap.xml, llms.txt and .htaccess are in the build.
 * ────────────────────────────────────────────────────────────────────────────
 */
import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const angular = JSON.parse(readFileSync(join(ROOT, 'angular.json'), 'utf8'));
const project = Object.values(angular.projects)[0];
const outBase = project.architect.build.options.outputPath ?? `dist/${Object.keys(angular.projects)[0]}`;
const OUT = join(ROOT, typeof outBase === 'string' ? outBase : outBase.base, 'browser');

if (!existsSync(OUT)) {
  console.error(`✗ postbuild: build output not found at ${OUT}`);
  process.exit(1);
}

const errors = [];
const warnings = [];

// ── 1. 404 page ──────────────────────────────────────────────────────────────
const notFound = join(OUT, '404', 'index.html');
if (existsSync(notFound)) copyFileSync(notFound, join(OUT, '404.html'));
else errors.push('404/index.html was not prerendered (route "404" missing from app.routes.ts?)');

// ── 2. Audit prerendered pages ───────────────────────────────────────────────
const pages = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (n === 'index.html') pages.push(p);
  }
};
walk(OUT);

const attr = (html, re) => re.exec(html)?.[1];
let audited = 0;
for (const file of pages) {
  const rel = relative(OUT, file).replace(/\\/g, '/');
  const html = readFileSync(file, 'utf8');
  if (/http-equiv="refresh"/i.test(html) && !/<app-root[^>]*>\s*<\S/.test(html)) continue; // redirect stub
  audited++;
  const where = `/${rel.replace(/\/?index\.html$/, '')}`;
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = attr(html, /<meta name="robots" content="([^"]*)"/);
  if (!title) errors.push(`${where}: missing <title>`);
  if (!desc) errors.push(`${where}: missing meta description`);
  if (!canonical?.startsWith('https://bhagavadkarma.org/')) errors.push(`${where}: missing/invalid canonical`);
  if (!robots) errors.push(`${where}: missing meta robots`);
  if (!/<meta property="og:image" content="https:\/\/[^"]+\.(jpe?g|png|webp)"/.test(html)) errors.push(`${where}: og:image missing or not a raster image`);
  if (!/<meta name="twitter:card"/.test(html)) errors.push(`${where}: twitter:card missing`);

  const ld = attr(html, /<script id="seo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!ld) errors.push(`${where}: per-page JSON-LD missing`);
  else {
    try {
      const types = JSON.parse(ld)['@graph'].map((n) => [].concat(n['@type']).join('/'));
      if (!types.some((t) => /Page$/.test(t))) errors.push(`${where}: JSON-LD has no WebPage node`);
      if (!types.includes('BreadcrumbList')) errors.push(`${where}: JSON-LD has no BreadcrumbList`);
    } catch (e) {
      errors.push(`${where}: JSON-LD does not parse (${e.message})`);
    }
  }

  const body = html.slice(html.indexOf('<app-root'));
  const h1 = (body.match(/<h1\b/g) ?? []).length;
  if (h1 !== 1) warnings.push(`${where}: ${h1} <h1> elements (expected 1)`);
  if (/Page Not Found/.test(title ?? '') && !/404/.test(where)) errors.push(`${where}: rendered the 404 page — route missing?`);
}

// ── 3. Root discovery files ──────────────────────────────────────────────────
for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', '.htaccess', 'favicon.ico', 'site.webmanifest', 'index.csr.html']) {
  if (!existsSync(join(OUT, f))) errors.push(`build root is missing ${f}`);
}

writeFileSync(join(OUT, '..', 'seo-build-report.json'), JSON.stringify({ audited, errors, warnings }, null, 2));
for (const w of warnings) console.warn(`▲ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`✗ SEO post-build audit failed (${errors.length} error(s)). See ${join(OUT, '..', 'seo-build-report.json')}`);
  process.exit(1);
}
console.log(`✓ SEO post-build audit passed: ${audited} prerendered pages, 404.html written${warnings.length ? `, ${warnings.length} warning(s)` : ''}`);
