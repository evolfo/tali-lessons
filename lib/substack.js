// Older Substack posts. The RSS feed only carries the ~20 newest posts, so
// anything older used to vanish from the site on the next deploy. Substack's
// public archive endpoints list every free post; we use them to add the posts
// the feed no longer includes. Everything here is best effort: on any failure
// we return what we have and the site falls back to feed-only behaviour.
//
// CommonJS so both Next pages and the prebuild script (scripts/generate-llms.js)
// can require it.

const fs = require('fs');
const path = require('path');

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

async function request(url, retries, accept, read) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) {
        if (res.status === 429 && i < retries) {
          // Rate limited (the build's parallel workers share one IP): wait as long as Substack asks, then retry.
          const asked = Number(res.headers.get('retry-after'));
          const wait = Number.isFinite(asked) && asked > 0 ? asked * 1000 : 2500 * (i + 1);
          await new Promise((r) => setTimeout(r, Math.min(wait, 12000)));
          continue;
        }
        // Include a snippet of the body: a bare "400 Bad Request" in a build log says nothing.
        const body = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
        throw new Error(`${res.status} ${res.statusText}${body ? ` - ${body}` : ''}`);
      }
      return await read(res);
    } catch (err) {
      lastErr = err;
      if (i < retries) await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastErr;
}

const getJson = (url, retries = 2) => request(url, retries, 'application/json', (res) => res.json());

// The RSS feed XML (the ~20 newest posts). The prebuild script and every page worker need it, so
// they share one short-lived copy on disk instead of each asking Substack. If Substack refuses,
// an older copy is better than none.
const FEED_TTL_MS = 10 * 60 * 1000;
const feedFile = () => path.join(process.cwd(), '.next', 'cache', 'substack-feed.xml');
async function fetchFeedXml() {
  const url = (process.env.SUBSTACK_RSS_URL || 'https://talirecorder.substack.com/feed').replace(/^http:\/\/(?!localhost)/, 'https://');
  let cached = null;
  try {
    cached = { xml: fs.readFileSync(feedFile(), 'utf8'), age: Date.now() - fs.statSync(feedFile()).mtimeMs };
  } catch (e) {
    /* no copy yet */
  }
  if (cached && cached.age < FEED_TTL_MS) return cached.xml;
  try {
    const xml = await request(url, 5, 'application/rss+xml, application/xml, text/xml, */*', (res) => res.text());
    if (!xml.includes('<rss')) throw new Error('response is not an RSS feed');
    try {
      fs.mkdirSync(path.dirname(feedFile()), { recursive: true });
      fs.writeFileSync(feedFile(), xml);
    } catch (e) {
      /* read-only filesystem at runtime: fine */
    }
    return xml;
  } catch (err) {
    if (!cached) throw err;
    console.warn(`[substack] feed unavailable (${err.message}), using the earlier copy`);
    return cached.xml;
  }
}

const STOP = new Set(['with', 'from', 'that', 'this', 'your', 'have', 'what', 'about', 'into', 'over', 'when', 'will', 'more', 'than', 'then', 'them', 'they', 'were', 'been', 'their', 'there', 'which', 'would', 'could', 'should']);
const SEED_TERMS = ['recorder', 'video', 'new', 'music', 'lesson', 'live', 'album', 'concert', 'baroque', 'jazz', 'tutorial', 'practice', 'bach', 'play'];
const MAX_SEARCHES = 120;

function termsFromTitle(title) {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP.has(w));
}

// Snowball through the archive's search: each term returns up to `size` matching posts.
async function crawlBySearch(origin, size, entries, addPosts) {
  const queue = [];
  const queued = new Set();
  const enqueue = (term) => {
    if (!queued.has(term)) {
      queued.add(term);
      queue.push(term);
    }
  };
  for (const e of entries) termsFromTitle(e.title).forEach(enqueue);
  SEED_TERMS.forEach(enqueue);
  const start = entries.length;
  let searches = 0;
  let failures = 0;
  while (queue.length > 0 && searches < MAX_SEARCHES && failures < 8) {
    const batch = queue.splice(0, 4);
    searches += batch.length;
    const results = await Promise.all(
      batch.map(async (term) => {
        try {
          const raw = await getJson(`${origin}/api/v1/archive?sort=new&limit=${size}&search=${encodeURIComponent(term)}`, 0);
          return Array.isArray(raw) ? raw : raw && Array.isArray(raw.posts) ? raw.posts : [];
        } catch (err) {
          failures++;
          return [];
        }
      })
    );
    for (const list of results) {
      const before = entries.length;
      addPosts(list);
      for (const e of entries.slice(before)) termsFromTitle(e.title).forEach(enqueue);
    }
  }
  console.log(`[substack] search crawl: ${searches} searches, ${entries.length - start} older posts found (${failures} failed)`);
}

let indexCache = { at: 0, entries: null };

// Every free post Substack lists: [{ slug, apiSlug, title, date, image, link }]
async function fetchArchiveIndex() {
  if (indexCache.entries && Date.now() - indexCache.at < 5 * 60 * 1000) return indexCache.entries;
  const origin = substackOrigin();
  const entries = [];
  let size = 25;
  let failure = null;
  let page;
  for (;;) {
    try {
      // The archive API only serves its newest page now: offset (even 0) is rejected, limit is capped at 25.
      const raw = await getJson(`${origin}/api/v1/archive?sort=new&limit=${size}`);
      // Substack wraps the list as { posts: [...] }; it used to return the bare array.
      page = Array.isArray(raw) ? raw : raw && Array.isArray(raw.posts) ? raw.posts : raw;
    } catch (err) {
      // A smaller page size is accepted by Substack when the larger one is refused.
      if (size > 12 && /^400/.test(err.message)) {
        size = 12;
        continue;
      }
      failure = err;
    }
    break;
  }
  const seen = new Set();
  const addPosts = (list) => {
    let added = 0;
    for (const p of list) {
      if (!p || !p.title || !p.slug || seen.has(p.slug)) continue;
      if (p.audience && p.audience !== 'everyone') continue; // never republish paywalled posts
      seen.add(p.slug);
      added++;
      entries.push({
        slug: titleToSlug(p.title),
        apiSlug: p.slug,
        title: p.title,
        date: p.post_date || '',
        image: p.cover_image || null,
        link: p.canonical_url || `${origin}/p/${p.slug}`,
      });
    }
    return added;
  };
  if (Array.isArray(page) && page.length > 0) {
    const audiences = {};
    for (const p of page) audiences[p && p.audience] = (audiences[p && p.audience] || 0) + 1;
    console.log(`[substack] first archive page: ${page.length} items, audience counts ${JSON.stringify(audiences)}`);
    addPosts(page);
    // Older posts: the archive has no paging, no sitemap and no older feed, but its search still works,
    // so look for them by searching for words from the titles we already know (and from what that finds).
    await crawlBySearch(origin, size, entries, addPosts);
  } else if (!failure) {
    console.log(`[substack] first archive page: ${Array.isArray(page) ? 'empty list' : `not a list (${typeof page}: ${JSON.stringify(page).slice(0, 160)})`}`);
  }
  if (failure) {
    console.warn('[substack] archive fetch failed:', failure.message);
    if (entries.length === 0) return indexCache.entries || [];
  }
  console.log(`[substack] archive index: ${entries.length} free posts`);
  indexCache = { at: Date.now(), entries };
  return entries;
}

const bodyCache = new Map();

// The build runs several processes (prebuild script, page-data workers, sitemap) that each need the same
// post bodies; fetching them all from one IP is what triggered Substack's 429s. Share them through a small
// on-disk cache (inside .next/cache, which Vercel also restores between builds). Entries expire after a day.
const DISK_TTL_MS = 24 * 60 * 60 * 1000;
function diskPath(slug) {
  const safe = slug.replace(/[^a-z0-9_-]/gi, '_').slice(0, 120);
  return path.join(process.cwd(), '.next', 'cache', 'substack-posts', `${safe}.json`);
}
function readDisk(slug) {
  try {
    const f = diskPath(slug);
    if (Date.now() - fs.statSync(f).mtimeMs > DISK_TTL_MS) return null;
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    return null;
  }
}
function writeDisk(slug, item) {
  try {
    const f = diskPath(slug);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(item));
  } catch (e) {
    /* best effort */
  }
}

// Fetch one post's HTML and return it in the same shape the RSS parser gives
// ({ title, link, pubDate, isoDate, content, enclosureUrl }), or null.
async function fetchArchiveItem(entry) {
  if (bodyCache.has(entry.slug)) return bodyCache.get(entry.slug);
  const cached = readDisk(entry.slug);
  if (cached) {
    bodyCache.set(entry.slug, cached);
    return cached;
  }
  try {
    const post = entry.post || (await getJson(`${substackOrigin()}/api/v1/posts/${encodeURIComponent(entry.apiSlug)}`, 5));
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
    writeDisk(entry.slug, item);
    return item;
  } catch (err) {
    console.warn(`[substack] could not fetch archive post "${entry.title}":`, err.message);
    return null;
  }
}

// The prebuild script (scripts/generate-llms.js) saves every older post it managed to fetch here. The
// page's hourly regeneration runs on a fresh serverless instance where Substack may rate-limit us again;
// whatever it cannot fetch live comes from this snapshot, so a regeneration never drops posts.
const SNAPSHOT_FILE = path.join(process.cwd(), 'data', 'substack-archive.json');
function readSnapshot() {
  try {
    const list = JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8'));
    return Array.isArray(list) ? list.filter((i) => i && i.title && i.content) : [];
  } catch (e) {
    return [];
  }
}
function writeSnapshot(items) {
  if (!items.length) return;
  try {
    fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(items));
  } catch (e) {
    console.warn('[substack] could not write snapshot:', e.message);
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
  for (let i = 0; i < missing.length; i += 2) {
    const batch = await Promise.all(missing.slice(i, i + 2).map(fetchArchiveItem));
    items.push(...batch.filter(Boolean));
  }
  // Fill gaps (rate-limited fetches, or an archive index that failed) from the build-time snapshot.
  const have = new Set(items.map((i) => titleToSlug(i.title)));
  let restored = 0;
  for (const snap of readSnapshot()) {
    const slug = titleToSlug(snap.title);
    if (known.has(slug) || have.has(slug)) continue;
    have.add(slug);
    items.push(snap);
    restored++;
  }
  if (restored) console.log(`[substack] restored ${restored} older posts from the build snapshot`);
  return items;
}

async function findOlderPost(slug) {
  const entry = (await fetchArchiveIndex()).find((e) => e.slug === slug);
  const live = entry ? await fetchArchiveItem(entry) : null;
  return live || readSnapshot().find((i) => titleToSlug(i.title) === slug) || null;
}

module.exports = { fetchFeedXml, titleToSlug, fetchArchiveIndex, fetchOlderPosts, findOlderPost, writeSnapshot };
