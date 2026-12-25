#!/usr/bin/env node
/**
 * Generates one 1200x630 social-share image per page into public/og/ (runs as
 * `prebuild`, outputs are also committed so they exist if this step is skipped).
 * Uses the satori/resvg renderer that ships inside Next (next/og) and Lato from
 * scripts/fonts, so it needs no extra dependency and renders the same everywhere.
 *
 * Titles come from the same data the pages use (data/glossary.js, data/site.js), so
 * a new glossary term gets its image automatically.
 */
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const ROOT = path.join(__dirname, '..')
const OUT = path.join(ROOT, 'public', 'og')

function loadData(file) {
  const src = fs.readFileSync(path.join(ROOT, 'data', file), 'utf8').replace(/^export const /gm, 'const ')
  const names = [...src.matchAll(/^const (\w+) =/gm)].map((m) => m[1])
  const sandbox = {}
  vm.runInNewContext(`${src}\nresult = { ${names.join(', ')} };`, sandbox)
  return sandbox.result
}

const { glossaryTerms } = loadData('glossary.js')

const PAGES = [
  ['home', 'Online Recorder Lessons with Tali Rubinstein', 'Live one-to-one video lessons for adults and children'],
  ['beginner-recorder-lessons', 'Beginner Recorder Lessons Online', 'Start from scratch, no music reading required'],
  ['adult-recorder-lessons', 'Recorder Lessons for Adults Online', 'Start, return or develop your playing with Tali Rubinstein'],
  ['kids-recorder-lessons', 'Kids Recorder Lessons Online', 'Age-appropriate live lessons for young students'],
  ['baroque-recorder-lessons', 'Baroque Recorder Lessons Online', 'Handel, Bach, Vivaldi, Telemann and ornamentation'],
  ['advanced-recorder-lessons', 'Advanced Recorder Lessons Online', 'Virtuosic technique, jazz improvisation and performance prep'],
  ['faq', 'Recorder Lessons FAQ', 'Costs, which recorder to buy, and how long it takes to learn'],
  ['glossary', 'Recorder Glossary', 'Recorder terms and techniques in plain English'],
  ['recorder-fingering-chart', 'Recorder Fingering Chart', 'Free Baroque fingering chart for soprano and alto, printable'],
  ['tutorials', 'Free Recorder Tutorials', 'Short video lessons on the fundamentals'],
  ['book-lesson', 'Book a Recorder Lesson', 'Single online lessons with Tali Rubinstein'],
  ['book-bundle', 'Lesson Bundles and Sheet Music', 'Save with a lesson package'],
  ['blog', 'Recorder Blog', 'Practice tips, repertoire and news from Tali Rubinstein'],
  ['contact', 'Contact Tali Recorder Lessons', 'Questions about lessons? Get in touch'],
  ...glossaryTerms.map((t) => [`glossary-${t.slug}`, t.term, 'Recorder glossary']),
]

const BRAND = '#1b6ab0'

const h = (type, props, ...children) => ({ type, props: { ...props, children: children.length === 1 ? children[0] : children } })

function card(title, subtitle) {
  const size = title.length > 44 ? 56 : title.length > 28 ? 68 : 80
  return h('div', { style: { width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: BRAND, color: '#fff', padding: '72px 80px', fontFamily: 'Lato' } },
    h('div', { style: { display: 'flex', fontSize: 30, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: '#cfe3f5' } }, 'Tali Recorder Lessons'),
    h('div', { style: { display: 'flex', flexDirection: 'column' } },
      h('div', { style: { display: 'flex', fontSize: size, fontWeight: 700, lineHeight: 1.1 } }, title),
      h('div', { style: { display: 'flex', fontSize: 34, fontWeight: 400, marginTop: 28, color: '#e3eef8', lineHeight: 1.3 } }, subtitle)),
    h('div', { style: { display: 'flex', fontSize: 28, fontWeight: 400, color: '#cfe3f5' } }, 'talirecorderlessons.com'))
}

async function main() {
  const { ImageResponse } = require('next/dist/compiled/@vercel/og')
  const fonts = [
    { name: 'Lato', data: fs.readFileSync(path.join(__dirname, 'fonts', 'lato-latin-400-normal.woff')), weight: 400, style: 'normal' },
    { name: 'Lato', data: fs.readFileSync(path.join(__dirname, 'fonts', 'lato-latin-700-normal.woff')), weight: 700, style: 'normal' },
  ]
  fs.mkdirSync(OUT, { recursive: true })
  const keep = new Set()
  for (const [slug, title, subtitle] of PAGES) {
    const res = new ImageResponse(card(title, subtitle), { width: 1200, height: 630, fonts })
    fs.writeFileSync(path.join(OUT, `${slug}.png`), Buffer.from(await res.arrayBuffer()))
    keep.add(`${slug}.png`)
  }
  // Remove images for pages that no longer exist.
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png') && !keep.has(f)) fs.unlinkSync(path.join(OUT, f))
  console.log(`[og] wrote ${keep.size} images to public/og`)
}

main().catch((e) => {
  console.error('[og] failed:', e.message)
  process.exit(1)
})
