/**
 * ────────────────────────────────────────────────────────────────────────────
 *  generate-seo-files.mjs  —  build-time SEO file generator (runs on prebuild)
 * ────────────────────────────────────────────────────────────────────────────
 *  Single sources of truth:
 *    • src/app/app.routes.ts          → which public URLs exist
 *    • src/app/services/seo-data.ts   → metadata for each URL
 *
 *  Generates (never edit these by hand):
 *    1. public/sitemap.xml                          — indexable pages only
 *    2. public/llms.txt                             — AI-crawler site guide
 *    3. src/app/services/seo-lastmod.generated.ts   — per-page dateModified
 *
 *  Guards (the build FAILS instead of silently shipping stale SEO):
 *    • every non-redirect route must have an entry in SEO_ROUTES
 *    • every SEO_ROUTES key must still be a real route
 *
 *  "lastmod" is the real date the page's component folder was last committed
 *  (git log), not today's date — search engines distrust sitemaps whose every
 *  lastmod changes on each deploy.
 *
 *  Usage:  node scripts/generate-seo-files.mjs
 * ────────────────────────────────────────────────────────────────────────────
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const ROUTES_FILE = resolve(ROOT, 'src/app/app.routes.ts');
const SEO_DATA_FILE = resolve(ROOT, 'src/app/services/seo-data.ts');
const SITEMAP_FILE = resolve(ROOT, 'public/sitemap.xml');
const LLMS_FILE = resolve(ROOT, 'public/llms.txt');
const LASTMOD_FILE = resolve(ROOT, 'src/app/services/seo-lastmod.generated.ts');

const { SITE, SITE_URL, SECTIONS, FOUNDER, SEO_ROUTES } = await import(pathToFileURL(SEO_DATA_FILE).href);

/** Concrete values for parameterised routes (only used if they are indexable). */
const PARAM_SUBSTITUTIONS = { 'store/:category': ['store/skincare'] };

/** Crawl hints. Google ignores changefreq/priority; Bing and others still read them. */
const HINTS = {
  '': { changefreq: 'weekly', priority: '1.0' },
  'our-guru': { changefreq: 'monthly', priority: '0.9' },
  'who-we-are': { changefreq: 'monthly', priority: '0.9' },
  appointment: { changefreq: 'monthly', priority: '0.9' },
  donation: { changefreq: 'monthly', priority: '0.9' },
  contact: { changefreq: 'monthly', priority: '0.8' },
  news: { changefreq: 'weekly', priority: '0.8' },
  member: { changefreq: 'monthly', priority: '0.7' },
  sitemap: { changefreq: 'monthly', priority: '0.3' },
};
const SECTION_HINT = {
  services: { changefreq: 'monthly', priority: '0.8' },
  initiatives: { changefreq: 'monthly', priority: '0.7' },
  actForGood: { changefreq: 'monthly', priority: '0.7' },
  about: { changefreq: 'monthly', priority: '0.8' },
};
const DEFAULT_HINT = { changefreq: 'monthly', priority: '0.6' };

// ── 1. Parse routes: path + the component file each one lazy-loads ──────────
function parseRoutes(source) {
  const routes = [];
  for (const line of source.split('\n')) {
    if (/^\s*\/\//.test(line)) continue;
    const path = /path\s*:\s*['"]([^'"]*)['"]/.exec(line)?.[1];
    if (path === undefined) continue;
    const redirect = /redirectTo/.test(line);
    const importPath = /import\(\s*['"]([^'"]+)['"]\s*\)/.exec(line)?.[1];
    routes.push({ path, redirect, importPath });
  }
  return routes;
}

// ── 2. Last commit date of a page's component folder ─────────────────────────
function gitLastmod(importPath) {
  if (!importPath) return undefined;
  const dir = resolve(ROOT, 'src/app', dirname(importPath.replace(/^\.\//, '')));
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', dir], { cwd: ROOT, encoding: 'utf8' }).trim();
    return out || undefined;
  } catch {
    return undefined; // git unavailable (e.g. CI without history) → omit
  }
}

const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function main() {
  const routes = parseRoutes(readFileSync(ROUTES_FILE, 'utf8'));
  const pages = routes.filter((r) => !r.redirect && r.path !== '**');

  // Guards — fail loudly on drift between routes and SEO metadata.
  const missing = pages.filter((r) => !r.path.includes(':') && !SEO_ROUTES[r.path]).map((r) => r.path);
  const known = new Set(routes.map((r) => r.path));
  const orphaned = Object.keys(SEO_ROUTES).filter(
    (k) => k !== '**' && !known.has(k) && !Object.values(PARAM_SUBSTITUTIONS).flat().includes(k)
  );
  if (missing.length || orphaned.length) {
    if (missing.length) console.error(`✗ Routes without an SEO_ROUTES entry: ${missing.join(', ')}`);
    if (orphaned.length) console.error(`✗ SEO_ROUTES keys that are no longer routes: ${orphaned.join(', ')}`);
    console.error('  Fix src/app/services/seo-data.ts so every page has unique metadata.');
    process.exit(1);
  }

  // Expand params and attach metadata + lastmod.
  const today = new Date().toISOString().slice(0, 10);
  const lastmod = {};
  const entries = [];
  for (const r of pages) {
    const paths = r.path.includes(':') ? PARAM_SUBSTITUTIONS[r.path] ?? [] : [r.path];
    for (const p of paths) {
      const seo = SEO_ROUTES[p];
      const date = gitLastmod(r.importPath) ?? today;
      lastmod[p] = date;
      entries.push({ path: p, seo, lastmod: date });
    }
  }

  // ── sitemap.xml ────────────────────────────────────────────────────────────
  const hint = (e) => HINTS[e.path] ?? SECTION_HINT[e.seo.section] ?? DEFAULT_HINT;
  const indexable = entries
    .filter((e) => !e.seo.noindex && !e.seo.canonicalPath)
    .sort((a, b) => Number(hint(b).priority) - Number(hint(a).priority) || a.path.localeCompare(b.path));

  const urls = indexable
    .map((e) => {
      const h = hint(e);
      const loc = e.path === '' ? `${SITE_URL}/` : `${SITE_URL}/${e.path}`;
      return [
        '  <url>',
        `    <loc>${xmlEscape(loc)}</loc>`,
        `    <lastmod>${e.lastmod}</lastmod>`,
        `    <changefreq>${h.changefreq}</changefreq>`,
        `    <priority>${h.priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  writeFileSync(
    SITEMAP_FILE,
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<!-- Auto-generated by scripts/generate-seo-files.mjs from app.routes.ts + seo-data.ts. Do not edit by hand. -->',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      urls,
      '</urlset>',
      '',
    ].join('\n'),
    'utf8'
  );

  // ── seo-lastmod.generated.ts ───────────────────────────────────────────────
  const lastmodBody = Object.entries(lastmod)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  ${JSON.stringify(k)}: '${v}',`)
    .join('\n');
  writeFileSync(
    LASTMOD_FILE,
    [
      '/**',
      ' * AUTO-GENERATED by scripts/generate-seo-files.mjs — do not edit by hand.',
      ' * Route key → date the page component was last committed (YYYY-MM-DD).',
      ' * Used for JSON-LD `dateModified` so AI engines and Google see genuine freshness.',
      ' */',
      'export const LASTMOD: Record<string, string> = {',
      lastmodBody,
      '};',
      '',
    ].join('\n'),
    'utf8'
  );

  // ── llms.txt ───────────────────────────────────────────────────────────────
  const groupOrder = ['about', 'services', 'actForGood', 'initiatives', undefined];
  const groupTitle = {
    about: 'About the organisation',
    services: 'Spiritual wellness services',
    actForGood: 'Act for Good (seva)',
    initiatives: 'Social impact initiatives',
    undefined: 'Get involved',
  };
  const byGroup = new Map();
  for (const e of indexable) {
    if (e.path === '' || e.path === 'sitemap') continue;
    const g = e.seo.section;
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g).push(e);
  }
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.name} (${SITE.legalName}) is a charitable organisation in Bangalore, Karnataka, India,`,
    '> founded by the Himalayan monk Swami Bhadraanand. It promotes spiritual awareness, holistic',
    '> wellness, education and social welfare through spiritual wellness services (Aura Mechanism,',
    '> Mystic Kriya, Inner Hush counselling, Yogic Elements, Vedic Food, Little Diamonds), seva such',
    '> as Annadanam (Feed a Monk), and social-impact initiatives in agriculture, de-addiction,',
    '> environment protection, livelihoods and rural self-sufficiency.',
    '',
    'This file follows the llms.txt convention: it points AI assistants and answer engines to the',
    'pages that best answer questions about the organisation, so they can cite it accurately.',
    '',
    '## Key facts',
    `- Official name: ${SITE.name} (legal name: ${SITE.legalName})`,
    `- Founder and spiritual guide: ${FOUNDER.honorificPrefix} ${FOUNDER.name} — ${SITE_URL}/our-guru`,
    `- Founder awards: ${FOUNDER.award.join('; ')}`,
    `- Address: ${SITE.address.street}, ${SITE.address.locality} ${SITE.address.postalCode}, ${SITE.address.region}, India`,
    `- Phone: ${SITE.telephone.replace(/-/g, ' ')} · Email: ${SITE.email}`,
    `- Website: ${SITE_URL}/`,
    ...(SITE.sameAs.length ? [`- Official profiles: ${SITE.sameAs.join(' · ')}`] : []),
    '',
  ];
  for (const g of groupOrder) {
    const list = byGroup.get(g);
    if (!list?.length) continue;
    lines.push(`## ${groupTitle[g]}`);
    for (const e of list) {
      lines.push(`- [${e.seo.breadcrumb ?? e.path}](${SITE_URL}/${e.path}): ${e.seo.description}`);
    }
    lines.push('');
  }
  lines.push(
    '## Sitemaps',
    `- [XML sitemap](${SITE_URL}/sitemap.xml)`,
    `- [HTML sitemap](${SITE_URL}/sitemap)`,
    '',
    `<!-- Auto-generated by scripts/generate-seo-files.mjs on build. Section entry points: ${Object.values(SECTIONS)
      .map((s) => s.path)
      .join(', ')} -->`,
    ''
  );
  writeFileSync(LLMS_FILE, lines.join('\n'), 'utf8');

  console.log(
    `✓ SEO files generated: sitemap.xml (${indexable.length} URLs), llms.txt, seo-lastmod.generated.ts (${
      entries.length
    } pages; ${entries.length - indexable.length} noindex/canonicalised excluded)`
  );
}

main();
