const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { modifiedFor } = require('./lib/pageMeta');
const { fetchArchiveIndex } = require('./lib/substack');

// Real dates only: local blog posts use their front-matter date, Substack posts their
// publish date from the archive, site pages the content date in lib/pageMeta.js.
// Anything without a known date gets no <lastmod>: stamping every URL with the build
// time on each deploy claims "everything changed today" and teaches crawlers to ignore
// the field.
const postDates = {};
const postsDir = path.join(__dirname, 'posts');
for (const file of fs.readdirSync(postsDir)) {
  if (!file.endsWith('.md')) continue;
  const { data } = matter(fs.readFileSync(path.join(postsDir, file), 'utf8'));
  if (data.date) postDates['/blog/' + file.replace(/\.md$/, '')] = new Date(data.date).toISOString();
}

// Substack publish dates by URL path, fetched once per build. If Substack cannot be
// reached the posts simply get no lastmod.
let substackDates
const getSubstackDates = () => {
  if (!substackDates) {
    substackDates = fetchArchiveIndex()
      .then((entries) => Object.fromEntries(entries.filter((e) => e.date).map((e) => ['/blog/' + e.slug, new Date(e.date).toISOString()])))
      .catch(() => ({}))
  }
  return substackDates
}

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://www.talirecorderlessons.com',
  generateRobotsTxt: true,
  autoLastmod: false,
  changefreq: undefined,
  priority: undefined,
  transform: async (config, loc) => ({
    loc,
    lastmod: postDates[loc] || modifiedFor(loc) || (await getSubstackDates())[loc],
  }),
  // Every free Substack post, even if the build-time page generation could not reach Substack
  // (rate limit, timeout) and prerendered only some of them. Their pages still render on first
  // request (fallback: 'blocking'), but they should be in the sitemap either way. Duplicates of
  // prerendered pages are removed by next-sitemap.
  additionalPaths: async (config) => {
    try {
      const entries = await fetchArchiveIndex()
      return Promise.all(entries.map((e) => config.transform(config, '/blog/' + e.slug)))
    } catch {
      return []
    }
  },
  exclude: ['/api/*', '/success', '/checkout', '/book-bundle-lesson'],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/success', '/checkout'],
      },
      // Explicit allow rules for AI crawlers/answer engines, so LLM-based
      // search (ChatGPT, Claude, Perplexity, Google AI Overviews, etc.)
      // can fetch and cite this site. `*` already allows everything below,
      // but naming these explicitly avoids any bot defaulting to caution
      // when it can't find itself listed.
      { userAgent: 'GPTBot', allow: '/' },
      { userAgent: 'ChatGPT-User', allow: '/' },
      { userAgent: 'OAI-SearchBot', allow: '/' },
      { userAgent: 'ClaudeBot', allow: '/' },
      { userAgent: 'Claude-Web', allow: '/' },
      { userAgent: 'Claude-User', allow: '/' },
      { userAgent: 'Claude-SearchBot', allow: '/' },
      { userAgent: 'Bingbot', allow: '/' },
      { userAgent: 'anthropic-ai', allow: '/' },
      { userAgent: 'PerplexityBot', allow: '/' },
      { userAgent: 'Perplexity-User', allow: '/' },
      { userAgent: 'Google-Extended', allow: '/' },
      { userAgent: 'GoogleOther', allow: '/' },
      { userAgent: 'CCBot', allow: '/' },
      { userAgent: 'cohere-ai', allow: '/' },
      { userAgent: 'Amazonbot', allow: '/' },
      { userAgent: 'Applebot-Extended', allow: '/' },
      { userAgent: 'meta-externalagent', allow: '/' },
      { userAgent: 'Bytespider', allow: '/' },
    ],
  },
  // Generate sitemap during build
  generateIndexSitemap: false,
}
