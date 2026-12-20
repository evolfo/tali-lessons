#!/usr/bin/env node
/**
 * Build-time SEO metadata guard. Reads the prerendered HTML Next.js just built
 * and fails the build when an indexable page has:
 *   - no <title>, or one over 60 characters
 *   - no meta description, or one under 70 / over 160 characters
 *   - no canonical link, or a canonical that is not an absolute talirecorderlessons.com URL
 *   - not exactly one <h1>
 *   - an og:image under /og/ that does not exist in public/
 * These are the limits SEO audit tools (OpenSEO, Ahrefs, Screaming Frog) flag, so a
 * regression is caught on the PR instead of in a crawl weeks later.
 *
 * Pages that are not meant to be indexed (robots noindex) are skipped.
 * Pages whose text comes from outside this repo (the Substack posts under
 * /blog/substack-*) only warn: we do not control their titles.
 *
 * Run: node scripts/check-seo-metadata.js  (wired as `postbuild`, and `npm run test:seo`)
 * Needs a finished `next build` (reads .next/server/pages).
 */
const fs = require('fs');
const path = require('path');

const NEXT_DIR = process.env.SEO_CHECK_NEXT_DIR || path.join(__dirname, '..', '.next');
const PAGES_DIR = path.join(NEXT_DIR, 'server', 'pages');
// On Vercel, Next's adapter moves the prerendered HTML out of server/pages into
// output/functions/<route>.prerender-fallback.html, so read both layouts.
const VERCEL_DIR = path.join(NEXT_DIR, 'output', 'functions');
const TITLE_MAX = 60;
const DESC_MIN = 70;
const DESC_MAX = 160;
const SKIP = new Set(['404.html', '500.html', '_error.html']);
// Disallowed in robots.txt and left out of the sitemap, so never shown in search results.
const NOT_INDEXED = new Set(['/checkout', '/success', '/book-bundle-lesson']);

if (!fs.existsSync(PAGES_DIR) && !fs.existsSync(VERCEL_DIR)) {
  console.error(`[seo-check] no build output under ${NEXT_DIR}. Run \`npm run build\` first.`);
  process.exit(2);
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

// Returns [{ file, rel }] where rel is the page path like "blog/cmuse.html".
function walk(dir, suffix, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'api' ? [] : walk(p, suffix, base);
    if (!e.name.endsWith(suffix)) return [];
    return [{ file: p, rel: path.relative(base, p).slice(0, -suffix.length) + '.html' }];
  });
}
const pageFiles = () => [...walk(PAGES_DIR, '.html'), ...walk(VERCEL_DIR, '.prerender-fallback.html')];

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`${name}="([^"]*)"`, 'i'));
  return m ? decode(m[1]) : null;
};

function inspect(html) {
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  const metas = html.match(/<meta\s[^>]*>/gi) || [];
  const links = html.match(/<link\s[^>]*>/gi) || [];
  const desc = metas.map((m) => (attr(m, 'name') === 'description' ? attr(m, 'content') : null)).find((v) => v !== null);
  const robots = metas
    .filter((m) => attr(m, 'name') === 'robots')
    .map((m) => attr(m, 'content') || '')
    .join(',');
  const canonical = links
    .map((l) => (attr(l, 'rel') === 'canonical' ? attr(l, 'href') : null))
    .find((v) => v !== null);
  const h1s = (html.match(/<h1[\s>]/gi) || []).length;
  const ogImage = metas.map((m) => (attr(m, 'property') === 'og:image' ? attr(m, 'content') : null)).find((v) => v !== null);
  return { title: title ? decode(title).trim() : null, desc, robots, canonical, h1s, ogImage };
}

const errors = [];
const warnings = [];
let checked = 0;

for (const { file, rel } of pageFiles().sort((a, b) => a.rel.localeCompare(b.rel))) {
  if (SKIP.has(rel)) continue;
  const route = '/' + rel.replace(/\.html$/, '').replace(/(^|\/)index$/, '');
  const info = inspect(fs.readFileSync(file, 'utf8'));
  if (/noindex/i.test(info.robots) || NOT_INDEXED.has(route)) continue;
  checked++;

  const external = route.startsWith('/blog/substack-');
  const problems = [];
  if (!info.title) problems.push('missing <title>');
  else if (info.title.length > TITLE_MAX) problems.push(`title is ${info.title.length} chars (max ${TITLE_MAX}): "${info.title}"`);
  if (info.desc == null) problems.push('missing meta description');
  else if (info.desc.length < DESC_MIN) problems.push(`description is ${info.desc.length} chars (min ${DESC_MIN}): "${info.desc}"`);
  else if (info.desc.length > DESC_MAX) problems.push(`description is ${info.desc.length} chars (max ${DESC_MAX}): "${info.desc}"`);
  if (!info.canonical) problems.push('missing canonical link');
  else if (!/^https:\/\/www\.talirecorderlessons\.com(\/|$)/.test(info.canonical)) problems.push(`canonical is not an absolute site URL: ${info.canonical}`);
  // A generated social image (public/og/*.png) must exist, or shares show a broken image.
  const og = (info.ogImage || '').match(/^https:\/\/www\.talirecorderlessons\.com(\/og\/[\w-]+\.png)$/);
  if (og && !fs.existsSync(path.join(__dirname, '..', 'public', og[1]))) problems.push(`og:image points to a missing file: ${info.ogImage}`);
  if (info.h1s !== 1) problems.push(`has ${info.h1s} <h1> elements (want exactly 1)`);

  for (const p of problems) (external ? warnings : errors).push(`${route}: ${p}`);
}

console.log(`[seo-check] checked ${checked} indexable pages`);
if (checked === 0) {
  // A guard that checks nothing is worse than no guard: it reports OK. Fail loudly and
  // say what the build output looks like so the page location can be fixed.
  const root = NEXT_DIR;
  const found = [];
  (function scan(dir, depth) {
    if (depth > 6 || found.length >= 15) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) scan(p, depth + 1);
      else if (e.name.endsWith('.html') && found.length < 15) found.push(path.relative(root, p));
    }
  })(root, 0);
  console.error(`[seo-check] ERROR no prerendered pages found in ${PAGES_DIR}`);
  console.error(`[seo-check] build dir contains: ${fs.readdirSync(root).join(', ')}`);
  console.error(`[seo-check] sample .html files under .next: ${found.join(', ') || '(none)'}`);
  process.exit(1);
}
for (const w of warnings) console.warn(`[seo-check] warning ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`[seo-check] ERROR ${e}`);
  console.error(`[seo-check] ${errors.length} problem(s). Fix the page metadata above.`);
  process.exit(1);
}
console.log('[seo-check] OK');
