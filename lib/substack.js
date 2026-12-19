// Older Substack posts. The RSS feed only carries the ~20 newest posts, so
// anything older used to vanish from the site on the next deploy. Substack's
// public archive endpoints list every free post; we use them to add the posts
// the feed no longer includes. Everything here is best effort: on any failure
// we return what we have and the site falls back to feed-only behaviour.
//
// CommonJS so both Next pages and the prebuild script (scripts/generate-llms.js)
// can require it.

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const MAX_ARCHIVE_POSTS = 300;

function titleToSlug(title) {
  return (
    'substack-' +
    title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  );
}

function substackOrigin() {
  const feed = process.env.SUBSTACK_RSS_URL || 'https://talirecorder.substack.com/feed';
  try {
    return new URL(feed).origin;
  } catch (e) {
    return 'https://talirecorder.substack.com';
  }
}

async function getJson(url, retries = 2) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) {
        // Include a snippet of the body: a bare "400 Bad Request" in a build log says nothing.
        const body = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
        throw new Error(`${res.status} ${res.statusText}${body ? ` - ${body}` : ''}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (i < retries) await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastErr;
}

async function getText(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/xml,text/xml,*/*' }, signal: controller.signal });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

// Pull <loc> values out of a sitemap or sitemap index.
function parseSitemapLocs(xml) {
  const locs = [];
  const re = /<loc>\s*([^<\s]+)\s*<\/loc>/g;
  let m;
  while ((m = re.exec(xml))) locs.push(m[1].replace(/&amp;/g, '&'));
  return locs;
}

// Post slugs ("/p/<slug>") listed by the sitemap, following one level of sitemap index.
async function fetchSitemapSlugs(origin) {
  const slugs = [];
  const seen = new Set();
  const add = (url) => {
    const m = /\/p\/([^/?#]+)\/?$/.exec(url);
    if (m && !seen.has(m[1])) {
      seen.add(m[1]);
      slugs.push(m[1]);
    }
  };
  // /sitemap.xml 404s on this publication in production, so also look at robots.txt and other common paths.
  const candidates = [];
  try {
    const robots = await getText(`${origin}/robots.txt`);
    console.log(`[substack] robots.txt: ${robots.replace(/\s+/g, ' ').slice(0, 300)}`);
    for (const m of robots.matchAll(/^\s*Sitemap:\s*(\S+)/gim)) candidates.push(m[1]);
  } catch (err) {
    console.log(`[substack] robots.txt: ${err.message}`);
  }
  for (const path of ['/sitemap.xml', '/sitemap_index.xml', '/sitemap-index.xml', '/sitemap/posts.xml']) {
    candidates.push(`${origin}${path}`);
    candidates.push(`${origin.replace(/^http:/, 'https:')}${path}`);
  }
  let root = null;
  for (const url of [...new Set(candidates)]) {
    try {
      root = parseSitemapLocs(await getText(url));
      console.log(`[substack] sitemap ${url}: ${root.length} urls`);
      if (root.length > 0) break;
    } catch (err) {
      console.log(`[substack] sitemap ${url}: ${err.message}`);
    }
  }
  if (!root) throw new Error('no sitemap found');
  const children = [];
  for (const loc of root) (/\/p\/[^/]+\/?$/.test(loc) ? add : (u) => children.push(u))(loc);
  for (const child of children.slice(0, 20)) {
    try {
      parseSitemapLocs(await getText(child)).forEach(add);
    } catch (err) {
      console.warn(`[substack] sitemap ${child} failed: ${err.message}`);
    }
  }
  return slugs;
}

// Entries (same shape as the archive's) for posts the sitemap lists but `knownApiSlugs` lacks.
async function fetchSitemapEntries(origin, knownApiSlugs) {
  let slugs;
  try {
    slugs = await fetchSitemapSlugs(origin);
  } catch (err) {
    console.warn(`[substack] sitemap unavailable: ${err.message}`);
    return [];
  }
  const missing = slugs.filter((s) => !knownApiSlugs.has(s)).slice(0, MAX_ARCHIVE_POSTS);
  console.log(`[substack] sitemap lists ${slugs.length} posts, ${missing.length} not in the archive page`);
  const out = [];
  for (let i = 0; i < missing.length; i += 4) {
    const batch = await Promise.all(
      missing.slice(i, i + 4).map(async (slug) => {
        try {
          const post = await getJson(`${origin}/api/v1/posts/${encodeURIComponent(slug)}`, 1);
          if (!post || !post.title || !post.body_html) return null;
          if (post.audience && post.audience !== 'everyone') return null; // never republish paywalled posts
          return {
            slug: titleToSlug(post.title),
            apiSlug: slug,
            title: post.title,
            date: post.post_date || '',
            image: post.cover_image || null,
            link: post.canonical_url || `${origin}/p/${slug}`,
            post,
          };
        } catch (err) {
          console.warn(`[substack] sitemap post "${slug}" skipped: ${err.message}`);
          return null;
        }
      })
    );
    out.push(...batch.filter(Boolean));
  }
  return out;
}

// Diagnostic (remove once pagination is fixed): log which other ways of reaching older posts Substack accepts.
let probed = false;
async function probeArchivePaging(origin, last) {
  if (probed) return;
  probed = true;
  const before = encodeURIComponent(last.date || '');
  const https = origin.replace(/^http:/, 'https:');
  const extra = [`${https}/sitemap.xml`, 'https://substack.com/sitemap.xml'];
  console.log(`[substack] probe origin ${origin}, last post ${last.apiSlug} ${last.date}`);
  const variants = [
    '/api/v1/archive?sort=new&limit=26', '/api/v1/archive?sort=new&limit=30', '/api/v1/archive?sort=new&limit=40',
    '/api/v1/archive?sort=new&limit=49', '/api/v1/archive?sort=new&limit=100', '/api/v1/archive?sort=new&limit=200',
    '/api/v1/archive?sort=new&limit=25&offset=24', '/api/v1/archive?sort=new&limit=1&offset=1',
    '/api/v1/archive?sort=old&limit=25', '/api/v1/archive?sort=new&limit=25&type=newsletter',
    '/api/v1/archive?sort=new&limit=25&search=a', `/api/v1/archive?sort=new&limit=25&before=${before}&offset=25`,
    '/api/v1/archive?sort=new&limit=25&after=2021-08-02T08%3A00%3A00.000Z',
    '/api/v1/archive?sort=new&limit=25&last_post_date=2021-08-02T08%3A00%3A00.000Z',
    '/archive?sort=new&page=2', '/archive', '/sitemap.xml', '/sitemap/2021', '/sitemap/2022',
  ];
  variants.push(...extra);
  for (const v of variants) {
    try {
      const res = await fetch(`${v.startsWith('http') ? '' : origin}${v}`, { headers: { 'User-Agent': UA, Accept: '*/*' } });
      const text = await res.text();
      let info = `${text.length} bytes`;
      try {
        const j = JSON.parse(text);
        const list = Array.isArray(j) ? j : j && j.posts;
        if (Array.isArray(list)) info = `${list.length} items, first "${list[0] && list[0].slug}", last "${list[list.length - 1] && list[list.length - 1].slug}" ${list[list.length - 1] && list[list.length - 1].post_date}`;
      } catch (e) {
        const links = (text.match(/\/p\/[a-z0-9-]+/g) || []);
        if (links.length) info += `, ${new Set(links).size} /p/ links`;
      }
      console.log(`[substack] probe ${v}: ${res.status} ${info}${res.ok ? '' : ` - ${text.replace(/\s+/g, ' ').slice(0, 90)}`}`);
    } catch (e) {
      console.log(`[substack] probe ${v}: ${String(e.message).slice(0, 90)}`);
    }
  }
}

let indexCache = { at: 0, entries: null };

// Every free post Substack lists: [{ slug, apiSlug, title, date, image, link }]
async function fetchArchiveIndex() {
  if (indexCache.entries && Date.now() - indexCache.at < 5 * 60 * 1000) return indexCache.entries;
  const origin = substackOrigin();
  const entries = [];
  let size = 25;
  let offset = 0;
  let failure = null;
  while (offset < MAX_ARCHIVE_POSTS) {
    let page;
    try {
      // Substack now rejects an explicit offset=0 ("Invalid value"), so leave offset out of the first page.
      const query = `sort=new&limit=${size}${offset > 0 ? `&offset=${offset}` : ''}`;
      const raw = await getJson(`${origin}/api/v1/archive?${query}`);
      // Substack now wraps the list as { posts: [...] }; it used to return the bare array.
      page = Array.isArray(raw) ? raw : raw && Array.isArray(raw.posts) ? raw.posts : raw;
    } catch (err) {
      // A smaller page size is accepted by Substack when the larger one is refused.
      if (size > 12 && entries.length === 0 && /^400/.test(err.message)) {
        size = 12;
        continue;
      }
      failure = err;
      break;
    }
    if (!Array.isArray(page) || page.length === 0) {
      // Say what came back: an empty list and a non-list response need different fixes.
      console.log(`[substack] archive page at offset ${offset}: ${Array.isArray(page) ? 'empty list' : `not a list (${typeof page}: ${JSON.stringify(page).slice(0, 160)})`}`);
      break;
    }
    if (offset === 0) {
      const audiences = {};
      for (const p of page) audiences[p && p.audience] = (audiences[p && p.audience] || 0) + 1;
      console.log(`[substack] first archive page: ${page.length} items, audience counts ${JSON.stringify(audiences)}`);
    }
    for (const p of page) {
      if (!p || !p.title || !p.slug) continue;
      if (p.audience && p.audience !== 'everyone') continue; // never republish paywalled posts
      entries.push({
        slug: titleToSlug(p.title),
        apiSlug: p.slug,
        title: p.title,
        date: p.post_date || '',
        image: p.cover_image || null,
        link: p.canonical_url || `${origin}/p/${p.slug}`,
      });
    }
    // Substack rejects every offset > 0 now ("Invalid value"), so the archive endpoint only
    // ever gives the newest page; older posts come from the sitemap below.
    break;
  }
  if (failure) {
    // Keep whatever pages did load rather than dropping every older post.
    console.warn(`[substack] archive fetch stopped at offset ${offset} (${entries.length} posts kept):`, failure.message);
    if (entries.length === 0) return indexCache.entries || [];
  }
  // The archive endpoint no longer pages (offset > 0 is rejected), so everything past the
  // first page comes from the sitemap, which lists every post.
  const fromSitemap = await fetchSitemapEntries(origin, new Set(entries.map((e) => e.apiSlug)));
  if (fromSitemap.length === 0 && entries.length > 0) await probeArchivePaging(origin, entries[entries.length - 1]);
  entries.push(...fromSitemap);
  console.log(`[substack] archive index: ${entries.length} free posts (${fromSitemap.length} from sitemap)`);
  indexCache = { at: Date.now(), entries };
  return entries;
}

const bodyCache = new Map();

// Fetch one post's HTML and return it in the same shape the RSS parser gives
// ({ title, link, pubDate, isoDate, content, enclosureUrl }), or null.
async function fetchArchiveItem(entry) {
  if (bodyCache.has(entry.slug)) return bodyCache.get(entry.slug);
  try {
    const post = entry.post || (await getJson(`${substackOrigin()}/api/v1/posts/${encodeURIComponent(entry.apiSlug)}`));
    if (!post || !post.body_html || (post.audience && post.audience !== 'everyone')) return null;
    const item = {
      title: entry.title,
      link: entry.link,
      pubDate: entry.date,
      isoDate: entry.date,
      content: post.body_html,
      enclosureUrl: post.cover_image || entry.image,
    };
    bodyCache.set(entry.slug, item);
    return item;
  } catch (err) {
    console.warn(`[substack] could not fetch archive post "${entry.title}":`, err.message);
    return null;
  }
}

// Posts that exist on Substack but are missing from `knownSlugs` (the RSS set).
async function fetchOlderPosts(knownSlugs) {
  const known = new Set(knownSlugs);
  const seen = new Set();
  const missing = (await fetchArchiveIndex()).filter((e) => {
    if (known.has(e.slug) || seen.has(e.slug)) return false;
    seen.add(e.slug);
    return true;
  });
  const items = [];
  for (let i = 0; i < missing.length; i += 4) {
    const batch = await Promise.all(missing.slice(i, i + 4).map(fetchArchiveItem));
    items.push(...batch.filter(Boolean));
  }
  return items;
}

async function findOlderPost(slug) {
  const entry = (await fetchArchiveIndex()).find((e) => e.slug === slug);
  return entry ? fetchArchiveItem(entry) : null;
}

module.exports = { parseSitemapLocs, titleToSlug, fetchArchiveIndex, fetchOlderPosts, findOlderPost };
