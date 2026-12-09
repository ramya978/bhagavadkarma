/**
 * ────────────────────────────────────────────────────────────────────────────
 *  optimize-images.mjs — convert new PNG/JPG uploads to optimised WebP
 * ────────────────────────────────────────────────────────────────────────────
 *  Usage:
 *    npm run images:optimize            → report only (what would change)
 *    npm run images:optimize -- --write → convert, and move originals to
 *                                          archive/image-masters/
 *
 *  Rules (same as the 2026 SEO pass):
 *    • file names: lowercase words joined by hyphens, describing the picture
 *      (e.g. farmer-training-field-session.webp) — the script warns otherwise
 *    • photos → WebP quality 80; images with real transparency → WebP q88
 *    • icons/ → lossless WebP
 *    • resized to fit 1920 × 2400 px (never enlarged) — larger is never shown
 *    • EXIF orientation applied, metadata stripped
 *
 *  After converting, update the image path in the template/CSS and give the
 *  <img> a descriptive alt text plus width/height attributes (printed below).
 * ────────────────────────────────────────────────────────────────────────────
 */
import { readdirSync, statSync, mkdirSync, renameSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IMAGES = join(ROOT, 'src/assets/images');
const WRITE = process.argv.includes('--write');
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

let found = 0;
for (const file of walk(IMAGES)) {
  const rel = relative(IMAGES, file).replace(/\\/g, '/');
  if (!/^[a-z0-9/._-]+$/.test(rel)) console.warn(`▲ rename to lowercase-hyphenated: ${rel}`);
  const ext = extname(file).toLowerCase();
  if (!['.png', '.jpg', '.jpeg'].includes(ext) || rel.startsWith('Product/') || rel.startsWith('logo/')) continue;
  found++;
  const out = file.slice(0, -ext.length) + '.webp';
  const { isOpaque } = await sharp(file).stats();
  let pipe = sharp(file, { limitInputPixels: false }).rotate().resize({ width: 1920, height: 2400, fit: 'inside', withoutEnlargement: true });
  if (rel.startsWith('icons/')) pipe = pipe.webp({ lossless: true, effort: 6 });
  else if (isOpaque) pipe = pipe.removeAlpha().webp({ quality: 80, effort: 6, smartSubsample: true });
  else pipe = pipe.webp({ quality: 88, alphaQuality: 100, effort: 6 });
  const before = statSync(file).size;
  if (!WRITE) {
    console.log(`• ${rel} (${(before / 1024).toFixed(0)} KB) → ${relative(IMAGES, out).replace(/\\/g, '/')}`);
    continue;
  }
  const info = await pipe.toFile(out);
  const master = join(ROOT, 'archive/image-masters', rel);
  mkdirSync(dirname(master), { recursive: true });
  renameSync(file, master);
  console.log(`✓ ${rel} → ${relative(IMAGES, out).replace(/\\/g, '/')}  ${(before / 1024).toFixed(0)} KB → ${(info.size / 1024).toFixed(0)} KB  width="${info.width}" height="${info.height}"`);
}
console.log(found ? (WRITE ? 'Done. Update references + alt text.' : 'Run with -- --write to convert.') : '✓ No PNG/JPG left to optimise.');
