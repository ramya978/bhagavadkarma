/**
 * DEPRECATED — superseded by scripts/generate-seo-files.mjs.
 *
 * The old generator only wrote sitemap.xml, stamped every URL with today's
 * date and could not notice when a route had no SEO metadata (which is how
 * /environment-protection, /livelihood-for-all, /rural-self-sufficiency,
 * /agriculture-development and /de-addiction-programs ended up serving the
 * generic home-page title). The new script generates sitemap.xml, llms.txt
 * and per-page dateModified from git, and fails the build on drift.
 *
 * This stub is kept so existing habits/CI calls keep working.
 */
await import('./generate-seo-files.mjs');
