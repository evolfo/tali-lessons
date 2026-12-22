// Records visits from search and AI crawlers in PostHog. Crawlers don't run JavaScript,
// so Google Analytics never sees them; proxy.js calls this on the server instead.
// Only the crawler's name, user agent and the page path are sent: nothing about people.

// [text to look for in the user agent, name to report]. Keep in step with the matcher
// in proxy.js (tests/crawlerHits.test.js fails if they differ).
const CRAWLERS = [
  ['GPTBot', 'GPTBot'],
  ['OAI-SearchBot', 'OAI-SearchBot'],
  ['ChatGPT-User', 'ChatGPT-User'],
  ['ClaudeBot', 'ClaudeBot'],
  ['Claude-User', 'Claude-User'],
  ['Claude-SearchBot', 'Claude-SearchBot'],
  ['anthropic-ai', 'anthropic-ai'],
  ['PerplexityBot', 'PerplexityBot'],
  ['Perplexity-User', 'Perplexity-User'],
  ['MistralAI-User', 'MistralAI-User'],
  ['DuckAssistBot', 'DuckAssistBot'],
  ['GoogleOther', 'GoogleOther'],
  ['Googlebot', 'Googlebot'],
  ['bingbot', 'Bingbot'],
  ['Applebot', 'Applebot'],
  ['Amazonbot', 'Amazonbot'],
  ['meta-externalagent', 'Meta-ExternalAgent'],
  ['CCBot', 'CCBot'],
  ['Bytespider', 'Bytespider'],
];

const crawlerName = (userAgent) => (userAgent && CRAWLERS.find(([token]) => userAgent.includes(token))?.[1]) || null;

function buildEvent(agent, pathname, userAgent, apiKey) {
  return {
    api_key: apiKey,
    // Not "crawler_hit": the PostHog project is shared with another site that uses that name.
    event: 'tali_crawler_hit',
    distinct_id: `tali-crawler:${agent}`,
    properties: {
      agent,
      path: pathname,
      $pathname: pathname,
      $host: 'www.talirecorderlessons.com',
      // PostHog's own bot classification reads this.
      $raw_user_agent: userAgent.slice(0, 512),
      $process_person_profile: false,
      $geoip_disable: true,
      $lib: 'tali-proxy',
    },
  };
}

// Never throws: measurement must not affect the page. Does nothing until
// POSTHOG_CRAWLER_KEY is set (production only).
async function captureCrawlerHit(agent, pathname, userAgent) {
  const apiKey = process.env.POSTHOG_CRAWLER_KEY;
  if (!apiKey) return;
  const host = process.env.POSTHOG_HOST || 'https://us.i.posthog.com';
  try {
    const res = await fetch(new URL('/i/v0/e/', host), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(buildEvent(agent, pathname, userAgent, apiKey)),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) console.warn('[crawlerHits] capture rejected', { agent, pathname, status: res.status });
  } catch (error) {
    console.warn('[crawlerHits] capture failed', { agent, pathname, error: error.message });
  }
}

module.exports = { CRAWLERS, crawlerName, buildEvent, captureCrawlerHit };
