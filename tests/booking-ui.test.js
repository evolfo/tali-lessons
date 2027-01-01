const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { parse } = require('node-html-parser')
const { pageFiles } = require('../scripts/prerendered')

const root = path.join(__dirname, '..')
const nextDir = process.env.SEO_CHECK_NEXT_DIR || path.join(root, '.next')
const files = pageFiles(nextDir)
const doc = slug => {
  const rel = `${slug}.html`
  const result = files.find(file => file.rel === rel)
  assert.ok(result, `Missing prerendered page: ${rel}`)
  return parse(fs.readFileSync(result.file, 'utf8'))
}
const money = value => Number(value.replace(/[^0-9.]/g, ''))

// Verify the actual prerendered markup, not text found in a source file.
test('single lesson booking offers both real lesson products and keeps the bundle option', () => {
  const booking = doc('book-lesson')
  const store = doc('book-bundle')
  const heading = booking.querySelector('main h1')
  assert.ok(heading && !heading.classList.contains('sr-only'))
  assert.equal(booking.querySelectorAll('main h1').length, 1)
  assert.equal(booking.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://www.talirecorderlessons.com/book-lesson')
  for (const id of ['lesson45_1', 'lesson60_1']) {
    const option = booking.querySelector(`main a[href="/product/${id}"]`)
    assert.ok(option, `Missing single lesson link: ${id}`)
    const details = store.querySelector(`main a[href="/product/${id}"]`)
    assert.ok(details, `Missing matching store product: ${id}`)
    const price = option.querySelector('.booking-option-price')
    const storePrice = details.querySelector('.product-card-price')
    assert.ok(price && storePrice)
    assert.equal(money(price.text), money(storePrice.text), 'Displayed prices must agree with the product listing')
  }
  assert.ok(booking.querySelector('main a[href="/book-bundle"]'))
})

test('store cards keep the product detail link and Add to Cart as separate controls', () => {
  const store = doc('book-bundle')
  const cards = store.querySelectorAll('main .product-card')
  assert.ok(cards.length >= 5, 'Expected lesson and package cards')
  for (const card of cards) {
    assert.notEqual(card.tagName, 'A', 'Card wrapper must not be an anchor around the cart button')
    const links = card.querySelectorAll('a[href]')
    const buttons = card.querySelectorAll('button')
    assert.equal(links.length, 1)
    assert.equal(buttons.length, 1)
    assert.match(links[0].getAttribute('href'), /^\/product\//)
    assert.equal(links[0].querySelectorAll('button, a').length, 0, 'Product detail link must not contain another interactive control')
    assert.match(buttons[0].getAttribute('aria-label'), /^Add to Cart/)
  }
  assert.equal(store.querySelectorAll('main a button, main button a').length, 0)
  assert.doesNotMatch(store.querySelector('main').text, /The prices listed are for 5-lesson bundles/)
})

test('the shared booking entry point leads to the lesson chooser, not directly to the mixed store', () => {
  for (const slug of ['book-lesson', 'book-bundle']) {
    const page = doc(slug)
    assert.equal(page.querySelector('header a.lesson-button').getAttribute('href'), '/book-lesson')
    assert.ok(page.querySelector('header a[href="/book-bundle"]'), 'Store still has its separate navigation link')
  }
})
