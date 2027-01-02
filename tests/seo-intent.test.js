const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { parse } = require('node-html-parser')
const { pageFiles } = require('../scripts/prerendered')
const { SITE_URL } = require('../lib/pageMeta')

const root = path.join(__dirname, '..')
const nextDir = process.env.SEO_CHECK_NEXT_DIR || path.join(root, '.next')
const files = pageFiles(nextDir)
const adult = '/lessons/adult-recorder-lessons'
const fileFor = (rel) => {
  const result = files.find((file) => file.rel === rel)
  assert.ok(result, `Missing prerendered page: ${rel}`)
  return parse(fs.readFileSync(result.file, 'utf8'))
}
const home = () => fileFor('index.html')
const adultPage = () => fileFor('lessons/adult-recorder-lessons.html')
const schemas = (doc) => doc.querySelectorAll('script[type="application/ld+json"]').map((node) => JSON.parse(node.rawText))
const canonical = (doc, wanted) => {
  const links = doc.querySelectorAll('link[rel="canonical"]')
  assert.deepEqual(links.map((link) => link.getAttribute('href')), [SITE_URL + wanted])
  assert.equal(doc.querySelectorAll('h1').length, 1)
}
const link = (doc, url) => assert.ok(doc.querySelector(`main a[href="${url}"]`), `Missing main-content link to ${url}`)

test('home makes private lesson intent, adult pathway and free resources explicit in server HTML', () => {
  const doc = home()
  canonical(doc, '/')
  assert.match(doc.querySelector('h1').text, /Online Recorder Lessons with\s+Tali/)
  for (const href of [adult, '/recorder-fingering-chart', '/book-lesson', '/about']) link(doc, href)
  assert.ok(doc.querySelector('footer a[href="' + adult + '"]'))
  const html = doc.toString()
  assert.ok(html.indexOf('id="lesson-paths-heading"') < html.indexOf('id="tutorial-videos"'))
  assert.ok(html.indexOf('id="lesson-pricing-heading"') < html.indexOf('id="tutorial-videos"'))
  // The homepage does not show a FAQ. Its structured data must not advertise
  // invisible questions or answers. The real /faq page retains its own markup.
  assert.equal(schemas(doc).some((schema) => schema['@type'] === 'FAQPage'), false)
  const faq = fileFor('faq.html')
  assert.equal(schemas(faq).some((schema) => schema['@type'] === 'FAQPage'), true)
})

test('adult page is a real canonical page with relevant choices, booking paths and visible price offers', () => {
  const doc = adultPage()
  canonical(doc, adult)
  assert.equal(doc.querySelector('h1').text.trim(), 'Online Recorder Lessons for Adults')
  for (const href of ['/lessons/beginner-recorder-lessons', '/lessons/baroque-recorder-lessons', '/lessons/advanced-recorder-lessons',
    '/recorder-fingering-chart', '/book-lesson', '/book-bundle', '/faq', '/about', '/contact']) link(doc, href)
  assert.match(doc.querySelector('main').text, /Returning after a break/)
  assert.match(doc.querySelector('main').text, /soprano or alto recorder/i)
  assert.equal(doc.querySelectorAll('main blockquote').length, 0, 'Do not invent adult-specific testimonials')
  const service = schemas(doc).find((item) => item['@type'] === 'Service')
  const visiblePrices = doc.querySelector('main').text.replace(/,/g, '')
  assert.ok(service.hasOfferCatalog.itemListElement.length > 0)
  for (const offer of service.hasOfferCatalog.itemListElement) {
    assert.equal(offer.priceCurrency, 'USD')
    assert.ok(visiblePrices.includes('$' + String(Number(offer.price))), 'Missing visible price ' + offer.price)
  }
  const ogImage = doc.querySelector('meta[property="og:image"]').getAttribute('content')
  assert.equal(ogImage, SITE_URL + '/og/adult-recorder-lessons.png')
  assert.ok(fs.existsSync(path.join(root, 'public', 'og', 'adult-recorder-lessons.png')))
})

test('adult pathway is present in generated sitemap and AI-readable equivalents', () => {
  const sitemap = fs.readFileSync(path.join(root, 'public', 'sitemap.xml'), 'utf8')
  for (const route of [adult, '/lessons/beginner-recorder-lessons', '/faq', '/book-lesson']) {
    assert.equal(sitemap.split('<loc>' + SITE_URL + route + '</loc>').length - 1, 1, 'Sitemap route ' + route)
  }
  assert.ok(!sitemap.includes('<loc>' + SITE_URL + '/checkout</loc>'))
  assert.ok(fs.readFileSync(path.join(root, 'public', 'llms.txt'), 'utf8').includes(SITE_URL + adult))
  const aiInfo = JSON.parse(fs.readFileSync(path.join(root, 'public', 'ai-info.json'), 'utf8'))
  assert.ok(aiInfo.lesson_specializations.some((page) => page.url === SITE_URL + adult))
  const markdown = fs.readFileSync(path.join(root, 'public', adult + '.md'), 'utf8')
  assert.match(markdown, /Online Recorder Lessons for Adults/)
})
test('recorder model guidance agrees across FAQ, beginner lesson, schema and AI-readable answers', () => {
  const faq = fileFor('faq.html')
  const beginner = fileFor('lessons/beginner-recorder-lessons.html')
  const question = 'What is the best recorder for beginners?'
  const beginnerQuestion = 'What recorder should I buy as a beginner?'
  const answerFor = (doc, q) => schemas(doc).find((schema) => schema['@type'] === 'FAQPage')
    .mainEntity.find((item) => item.name === q).acceptedAnswer.text
  const normalized = (text) => text.replace(/\s+/g, ' ').trim()
  const answer = answerFor(faq, question)
  assert.match(answer, /Yamaha YRS-24B and Aulos 205A Robin use Baroque fingering/)
  assert.match(answer, /Yamaha YRS-23 uses German fingering/)
  assert.match(answer, /Aulos 203A Alouette is a discontinued Baroque model/)
  assert.match(answer, /Mollenhauer Student 1042 uses Baroque fingering, while Student 1003 uses German fingering/)
  assert.match(answer, /ask your teacher before replacing it/)
  assert.equal(answerFor(beginner, beginnerQuestion), answer)
  const faqDetails = faq.querySelector('details#best-recorder')
  const beginnerDetails = beginner.querySelectorAll('details').find((item) => item.querySelector('summary')?.text.trim() === beginnerQuestion)
  assert.ok(faqDetails && beginnerDetails)
  for (const details of [faqDetails, beginnerDetails]) {
    assert.ok(normalized(details.text).includes(answer), 'The machine-readable answer is visible on both pages')
    assert.ok(details.querySelector('a[href="/recorder-fingering-chart"]'))
  }
  assert.ok(beginnerDetails.querySelector('a[href="/faq#best-recorder"]'))
  const rows = faqDetails.querySelectorAll('tbody tr')
  const models = Object.fromEntries(rows.map((row) => {
    const cells = row.querySelectorAll('th, td')
    assert.ok(cells[0].querySelector('a[href^="https://"]'), 'Each model links to the manufacturer')
    return [cells[0].text.trim(), cells[1].text.trim()]
  }))
  assert.deepEqual(models, {
    'Yamaha YRS-24B': 'Baroque',
    'Yamaha YRS-23': 'German',
    'Aulos 205A Robin': 'Baroque',
    'Aulos 203A Alouette': 'Baroque',
    'Mollenhauer Student 1042': 'Baroque',
    'Mollenhauer Student 1003': 'German',
  })
  assert.match(rows.find((row) => row.text.includes('203A')).text, /Discontinued/)
  const aiInfo = JSON.parse(fs.readFileSync(path.join(root, 'public', 'ai-info.json'), 'utf8'))
  assert.equal(aiInfo.frequently_asked_questions.find((item) => item.question === question).answer, answer)
  assert.ok(fs.readFileSync(path.join(root, 'public', 'llms-full.txt'), 'utf8').split('\n').includes(answer))
})

test('primary desktop navigation preserves its routes and identifies only the exact current page', () => {
  const routes = ['/', '/about', '/tutorials', '/blog', '/book-bundle', '/contact']
  const navigation = (doc) => {
    const nav = doc.querySelector('header nav.hide-header[aria-label="Main"]')
    assert.ok(nav, 'Missing desktop main navigation landmark')
    assert.deepEqual(nav.querySelectorAll('a.desktop-nav-link').map(link => link.getAttribute('href')), routes)
    assert.ok(nav.querySelector('a.lesson-button'), 'Booking CTA must remain available')
    assert.ok(nav.querySelector('button.cart-button'), 'Shopping bag must remain available')
    return nav
  }

  for (const route of routes) {
    const file = route === '/' ? 'index.html' : route.slice(1) + '.html'
    const nav = navigation(fileFor(file))
    assert.deepEqual(nav.querySelectorAll('a[aria-current="page"]').map(link => link.getAttribute('href')), [route])
    assert.deepEqual(nav.querySelectorAll('a.desktop-nav-link.active').map(link => link.getAttribute('href')), [route])
  }

  const lessonNav = navigation(adultPage())
  assert.equal(lessonNav.querySelectorAll('a[aria-current]').length, 0)
  const blogPost = files.find(file => /^blog\/.+\.html$/.test(file.rel))
  assert.ok(blogPost, 'Expected a prerendered blog article')
  const blogNav = navigation(fileFor(blogPost.rel))
  assert.equal(blogNav.querySelectorAll('a[aria-current]').length, 0, 'A blog index link is not the article itself')
  assert.deepEqual(blogNav.querySelectorAll('a.desktop-nav-link.active').map(link => link.getAttribute('href')), ['/blog'])
})
