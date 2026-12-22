// Run with: npm run test:crawlers
const test = require('node:test');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { CRAWLERS, crawlerName, buildEvent } = require('../lib/crawlerHits');

test('the proxy matcher lists exactly the crawlers we name', () => {
  const proxy = fs.readFileSync(path.join(__dirname, '..', 'proxy.js'), 'utf8');
  const listed = proxy.match(/value: '\.\*\(([^)]+)\)\.\*'/)[1].split('|');
  assert.deepStrictEqual(listed.sort(), CRAWLERS.map(([token]) => token).sort());
});

test('crawlers are recognised from real user agents, people are not', () => {
  assert.strictEqual(crawlerName('Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)'), 'GPTBot');
  assert.strictEqual(crawlerName('Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'), 'Bingbot');
  assert.strictEqual(crawlerName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15'), null);
  assert.strictEqual(crawlerName(null), null);
});

test('the event carries no person data', () => {
  const event = buildEvent('GPTBot', '/faq', 'GPTBot/1.2', 'phc_test');
  assert.strictEqual(event.event, 'tali_crawler_hit');
  assert.strictEqual(event.properties.$process_person_profile, false);
  assert.strictEqual(event.properties.$geoip_disable, true);
  assert.ok(!('$ip' in event.properties));
});
