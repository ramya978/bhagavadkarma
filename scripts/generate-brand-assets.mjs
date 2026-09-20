/**
 * ────────────────────────────────────────────────────────────────────────────
 *  generate-brand-assets.mjs — logo PNG, favicons, app icons, social share cards
 * ────────────────────────────────────────────────────────────────────────────
 *  Run after changing the logo, a page banner or a page title:
 *      npm run brand:assets
 *
 *  Outputs
 *    public/favicon.svg                 adaptive (dark/light tab) SVG favicon
 *    public/favicon-32x32.png           PNG favicon fallback
 *    public/apple-touch-icon.png        180×180 iOS home-screen icon (no transparency)
 *    public/icon-192.png, icon-512.png  PWA / Android maskable icons
 *    src/assets/images/logo/bhagavad-karma-logo-512.png   Organization schema logo
 *    src/assets/images/og/<page>.jpg    1200×630 Open Graph / X cards (< 200 KB)
 *
 *  Why: social networks (WhatsApp, Facebook, LinkedIn, X) do not render SVG
 *  og:image files, and Google's Organization logo guidelines ask for a raster
 *  image of at least 112×112 px. The previous share image was the SVG logo, so
 *  shared links showed no preview picture.
 * ────────────────────────────────────────────────────────────────────────────
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'src');
const PUBLIC = resolve(ROOT, 'public');
const LOGO_SVG = readFileSync(resolve(SRC, 'assets/images/logo/bhagavad-karma-logo.svg'), 'utf8');
const { SEO_ROUTES, SEO_DEFAULT } = await import(pathToFileURL(resolve(SRC, 'app/services/seo-data.ts')).href);

const BRAND_DARK = '#05281D'; // --accent-color
const BRAND_GOLD = '#AEA17E'; // --accent-secondary-color
const LIGHT = '#FAF9FA'; // --secondary-color

/** Logo SVG recoloured (the source uses a single .cls-1 fill). */
const logo = (fill) => Buffer.from(LOGO_SVG.replace(/\.cls-1\{fill:[^}]+\}/, `.cls-1{fill:${fill};}`));

/** Square icon: logo centred on a solid background at `scale` of the side. */
async function squareIcon(size, bg, fill, scale, out) {
  const h = Math.round(size * scale);
  const mark = await sharp(logo(fill)).resize({ height: h }).png().toBuffer();
  const { width: w } = await sharp(mark).metadata();
  const base = bg
    ? sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    : sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
  await base.composite([{ input: mark, left: Math.round((size - w) / 2), top: Math.round((size - h) / 2) }]).png({ compressionLevel: 9 }).toFile(out);
}

// ── Icons ───────────────────────────────────────────────────────────────────
mkdirSync(resolve(SRC, 'assets/images/logo'), { recursive: true });
await squareIcon(512, '#FFFFFF', BRAND_DARK, 0.82, resolve(SRC, 'assets/images/logo/bhagavad-karma-logo-512.png'));
await squareIcon(32, null, BRAND_DARK, 0.94, resolve(PUBLIC, 'favicon-32x32.png'));
await squareIcon(180, BRAND_DARK, '#FFFFFF', 0.68, resolve(PUBLIC, 'apple-touch-icon.png'));
await squareIcon(192, BRAND_DARK, '#FFFFFF', 0.6, resolve(PUBLIC, 'icon-192.png'));
await squareIcon(512, BRAND_DARK, '#FFFFFF', 0.6, resolve(PUBLIC, 'icon-512.png'));
writeFileSync(
  resolve(PUBLIC, 'favicon.svg'),
  LOGO_SVG.replace(/<style>[^<]*<\/style>/, `<style>.cls-1{fill:${BRAND_DARK};}@media (prefers-color-scheme:dark){.cls-1{fill:${LIGHT};}}</style>`)
);

// ── Social share cards ──────────────────────────────────────────────────────
/** Page → background image (under src/assets) + short card title. */
const CARDS = {
  'bhagavad-karma-og-default': ['images/banners/wisdom-lotus-meditation-banner.webp', 'Spiritual Wellness & Seva', 'Bangalore · India'],
  home: ['images/gallery/home/chakra-meditation-sunset-lake.webp', 'Recognize Your Soul, Transform Your Life', 'Spiritual wellness charity · Bangalore'],
  'who-we-are': ['images/banners/who-we-are-banner.webp'],
  'our-guru': ['images/gallery/our-guru/swami-bhadraanand-himalayan-monk.webp', 'Swami Bhadraanand', 'Founder & spiritual guide'],
  wisdom: ['images/banners/wisdom-lotus-meditation-banner.webp'],
  'aura-mechanism': ['images/gallery/services/aura-mechanism/auric-forecast-cosmic-vision.webp'],
  'mystic-kriya': ['images/banners/mystic-kriya-banner.webp'],
  'little-diamonds': ['images/banners/little-diamonds-child-wellness-banner.webp'],
  'inner-hush': ['images/banners/inner-hush-meditation-banner.webp'],
  'yogic-elements': ['images/banners/yogic-elements-himalayan-yoga-banner.webp'],
  'vedic-food': ['images/banners/vedic-food-sattvic-banner.webp'],
  'maha-vashya': ['images/banners/maha-vashya-shakthi-banner.webp'],
  'emotional-wellness': ['images/banners/emotional-wellness-banner.webp'],
  'physical-wellness': ['images/gallery/services/group-yoga-class-ashram.webp'],
  'spiritual-wellness': ['images/gallery/services/hands-holding-prayer-mala.webp'],
  'therapeutic-wellness': ['images/gallery/services/outdoor-evening-group-meditation.webp'],
  'feed-a-monk': ['images/banners/feed-a-monk-annadanam-banner.webp'],
  'the-vision-in-action-of-bhagavad-karma': ['images/banners/vision-in-action-banner.webp'],
  'support-for-dharma-samrakshana': ['images/banners/dharma-samrakshana-banner.webp'],
  'pancha-anga-karma-vruksham': ['images/banners/pancha-anga-karma-vruksham-banner.webp'],
  'agriculture-development': ['images/banners/agriculture-development-banner.webp'],
  'de-addiction-programs': ['images/banners/de-addiction-programs-banner.webp'],
  'environment-protection': ['images/banners/environment-protection-banner.webp'],
  'farmer-support': ['images/banners/farmer-support-banner.webp'],
  'livelihood-for-all': ['images/banners/livelihood-for-all-banner.webp'],
  'rural-self-sufficiency': ['images/banners/rural-self-sufficiency-banner.webp'],
  'community-well-being': ['images/banners/community-well-being-banner.webp'],
  news: ['images/news/swami-bhadraanand-siddha-purusha-newsperseconds.webp', 'News & Media Coverage'],
  contact: ['images/banners/contact-us-banner.webp', 'Contact Us', 'New Airport Road, Bangalore'],
  appointment: ['images/banners/book-appointment-banner.webp', 'Book an Appointment'],
  member: ['images/banners/become-a-member-banner.webp', 'Become a Member'],
  donation: ['images/gallery/act-for-good/community-gathering-sacred-tree.webp', 'Donate & Support Seva'],
};

const SECTION_LABEL = { about: 'About Us', services: 'Spiritual Wellness Services', actForGood: 'Act for Good', initiatives: 'Social Impact Initiatives' };
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Greedy word wrap by an approximate average glyph width. */
function wrap(text, fontSize, maxWidth, maxLines) {
  const avg = fontSize * 0.5;
  const maxChars = Math.floor(maxWidth / avg);
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if ((line + ' ' + word).trim().length > maxChars && line) { lines.push(line); line = word; }
    else line = (line + ' ' + word).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

async function card(key, [bgRel, titleOverride, subtitleOverride]) {
  const seo = key === 'home' || key.startsWith('bhagavad') ? SEO_DEFAULT : SEO_ROUTES[key];
  const title = titleOverride ?? seo?.breadcrumb ?? 'Bhagavad Karma';
  const subtitle = subtitleOverride ?? SECTION_LABEL[seo?.section] ?? 'Bhagavad Karma';
  const W = 1200, H = 630;

  const bg = await sharp(resolve(SRC, 'assets', bgRel)).resize(W, H, { fit: 'cover', position: 'attention' }).modulate({ brightness: 0.9 }).toBuffer();
  const mark = await sharp(logo('#FFFFFF')).resize({ height: 104 }).png().toBuffer();
  const fontSize = title.length > 30 ? 58 : 68;
  const lines = wrap(title, fontSize, 700, 3);
  const titleY = 330 - ((lines.length - 1) * fontSize * 1.1) / 2;
  const tspans = lines.map((l, i) => `<tspan x="72" dy="${i === 0 ? 0 : fontSize * 1.1}">${xml(l)}</tspan>`).join('');

  const overlay = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${BRAND_DARK}" stop-opacity="0.94"/>
      <stop offset="0.55" stop-color="${BRAND_DARK}" stop-opacity="0.62"/>
      <stop offset="1" stop-color="${BRAND_DARK}" stop-opacity="0.08"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <text x="150" y="112" font-family="Georgia, 'Times New Roman', serif" font-size="30" letter-spacing="6" fill="#FFFFFF">BHAGAVAD KARMA</text>
  <text x="72" y="${titleY}" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" fill="#FFFFFF">${tspans}</text>
  <rect x="72" y="486" width="64" height="3" fill="${BRAND_GOLD}"/>
  <text x="72" y="530" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="${BRAND_GOLD}">${xml(subtitle)}</text>
  <text x="72" y="578" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#FFFFFF" fill-opacity="0.85">bhagavadkarma.org</text>
</svg>`);

  const out = resolve(SRC, 'assets/images/og', `${key}.jpg`);
  mkdirSync(dirname(out), { recursive: true });
  await sharp(bg).composite([{ input: overlay }, { input: mark, left: 72, top: 52 }]).jpeg({ quality: 82, mozjpeg: true, chromaSubsampling: '4:2:0' }).toFile(out);
  return out;
}

let n = 0;
for (const [key, spec] of Object.entries(CARDS)) {
  await card(key, spec);
  n++;
}
console.log(`✓ brand assets: logo PNG, 5 icons, favicon.svg, ${n} share cards`);
