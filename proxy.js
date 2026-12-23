// Counts crawler visits (see lib/crawlerHits.js). The matcher only lets this run for
// known crawler user agents, so visitors never wait on it or add to function usage.
import { NextResponse } from 'next/server'
import { crawlerName, captureCrawlerHit } from './lib/crawlerHits'

// The live site only, so previews and *.vercel.app addresses don't count.
const LIVE_HOST = 'www.talirecorderlessons.com'

export function proxy(request, event) {
  const userAgent = request.headers.get('user-agent')
  const agent = crawlerName(userAgent)
  if (agent && request.headers.get('host') === LIVE_HOST) {
    event.waitUntil(captureCrawlerHit(agent, request.nextUrl.pathname, userAgent))
  }
  return NextResponse.next()
}

// Next reads this at build time, so it has to be written out literally.
export const config = {
  matcher: [
    {
      // Pages and text files (llms.txt, *.md, sitemap, robots, RSS), not assets or the API.
      source: '/((?!api/|_next/|img/|fonts/|.*\\.(?:png|jpe?g|gif|svg|webp|avif|ico|css|js|map|mp3|mp4|pdf|woff2?|ttf)$).*)',
      has: [
        {
          type: 'header',
          key: 'user-agent',
          value: '.*(GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai|PerplexityBot|Perplexity-User|MistralAI-User|DuckAssistBot|GoogleOther|Googlebot|bingbot|Applebot|Amazonbot|meta-externalagent|CCBot|Bytespider).*',
        },
      ],
    },
  ],
}
