const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const config = require('../next.config')

test('both blog routes explicitly trace the build-time Substack snapshot without losing existing includes', () => {
  const includes = config.outputFileTracingIncludes
  assert.ok(includes['/blog']?.includes('./data/substack-archive.json'))
  assert.ok(includes['/blog/\\[slug\\]']?.includes('./data/substack-archive.json'))
  assert.ok(includes['/api/webhooks/stripe']?.includes('./private/sheet-music/**/*'))
})

test('archive lookup and list recover an older article from the snapshot when the live archive is empty', (t) => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'tali-archive-test-'))
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }))
  fs.mkdirSync(path.join(fixture, 'data'))
  const article = {
    title: 'Synthetic older lesson article',
    content: '<p>A fictional practice reminder.</p>',
  }
  fs.writeFileSync(path.join(fixture, 'data/substack-archive.json'), JSON.stringify([article]))

  // A separate process is necessary: the snapshot path is resolved at module
  // load time. No real Substack requests or user content are used.
  const child = spawnSync(process.execPath, ['-e', `
    const assert = require('node:assert/strict')
    global.fetch = async (url) => {
      assert.equal(new URL(url).pathname, '/api/v1/archive')
      return new Response('[]', { status: 200 })
    }
    const { titleToSlug, findOlderPost, fetchOlderPosts } = require(${JSON.stringify(require.resolve('../lib/substack'))})
    const article = ${JSON.stringify(article)}
    const slug = titleToSlug(article.title)
    ;(async () => {
      assert.deepEqual(await findOlderPost(slug), article)
      assert.deepEqual(await fetchOlderPosts([]), [article])
      assert.deepEqual(await fetchOlderPosts([slug]), [])
      assert.equal(await findOlderPost('substack-not-found'), null)
    })().catch((err) => { console.error(err); process.exitCode = 1 })
  `], { cwd: fixture, encoding: 'utf8', env: { SUBSTACK_RSS_URL: 'https://example.invalid/feed' } })
  assert.equal(child.status, 0, child.stderr || child.stdout)
})
