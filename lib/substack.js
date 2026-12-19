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
    if (page.length < size) break;
    offset += size;
  }
  if (failure && entries.length > 0 && offset > 0) {
    // Diagnostic: Substack now rejects offset=25 with limit=25. Try a few shapes once and log
    // which are accepted, so the pagination can be fixed from the next production build log.
    const variants = [
      `sort=new&limit=25&offset=${offset}`, `sort=new&limit=12&offset=12`, `sort=new&limit=12&offset=${offset}`,
      `sort=new&offset=${offset}`, `sort=new&limit=10&offset=10`, `sort=new&limit=25&offset=1`,
      `limit=25&offset=${offset}`, `sort=new&limit=50`,
    ];
    for (const q of variants) {
      try {
        const raw = await getJson(`${origin}/api/v1/archive?${q}`, 0);
        const list = Array.isArray(raw) ? raw : raw && raw.posts;
        console.log(`[substack] probe ${q}: OK ${Array.isArray(list) ? list.length : 'non-list'} items, first "${list && list[0] && list[0].slug}"`);
      } catch (e) {
        console.log(`[substack] probe ${q}: ${String(e.message).slice(0, 90)}`);
      }
    }
  }
  if (failure) {
    // Keep whatever pages did load rather than dropping every older post.
    console.warn(`[substack] archive fetch stopped at offset ${offset} (${entries.length} posts kept):`, failure.message);
    if (entries.length === 0) return indexCache.entries || [];
  }
  console.log(`[substack] archive index: ${entries.length} free posts (page size ${size})`);
  indexCache = { at: Date.now(), entries };
  return entries;
}

const bodyCache = new Map();

// Fetch one post's HTML and return it in the same shape the RSS parser gives
// ({ title, link, pubDate, isoDate, content, enclosureUrl }), or null.
async function fetchArchiveItem(entry) {
  if (bodyCache.has(entry.slug)) return bodyCache.get(entry.slug);
  try {
    const post = await getJson(`${substackOrigin()}/api/v1/posts/${encodeURIComponent(entry.apiSlug)}`);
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

module.exports = { titleToSlug, fetchArchiveIndex, fetchOlderPosts, findOlderPost };
