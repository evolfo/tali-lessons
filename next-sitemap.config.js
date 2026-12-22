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

// Not for any crawler: the API and the checkout flow.
const PRIVATE_PATHS = ['/api/', '/success', '/checkout']

const AI_CRAWLERS = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'Claude-User',
  'Claude-SearchBot',
  'Bingbot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'GoogleOther',
  'CCBot',
  'cohere-ai',
  'Amazonbot',
  'Applebot-Extended',
  'meta-externalagent',
  'Bytespider',
]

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
        disallow: PRIVATE_PATHS,
      },
      // Explicit rules for AI crawlers/answer engines, so LLM-based search
      // (ChatGPT, Claude, Perplexity, Google AI Overviews, etc.) can fetch and
      // cite this site. A bot that finds its own group ignores `*`, so each one
      // needs the private paths repeated.
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: '/', disallow: PRIVATE_PATHS })),
    ],
  },
  // Generate sitemap during build
  generateIndexSitemap: false,
}
