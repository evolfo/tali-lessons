#!/usr/bin/env node
/**
 * Builds styles/semantic-lite.css: the Semantic UI CSS every page loads, with the rules
 * nothing in this repo can use removed (the full set was ~258 KB, about 94% unused on a
 * typical page). Same components, same order as before, so the cascade is unchanged.
 *
 * Run by hand after adding a Semantic component or class to the global set:
 *   npm run build:semantic
 * and commit the result. Not part of `next build`, so deploys stay deterministic.
 *
 * A class is kept if its word appears anywhere in the source (components, pages, templates,
 * contexts, App.scss) or is in the safelist below, which covers the class names
 * semantic-ui-react computes from props and that never appear literally in the source.
 */
const fs = require('fs')
const path = require('path')
const { PurgeCSS } = require('purgecss')

const ROOT = path.join(__dirname, '..')
const SEMANTIC = path.join(ROOT, 'node_modules', 'semantic-ui-css', 'components')
const SITE = path.join(ROOT, 'styles', 'semantic-site.css')

// Same order as the imports that used to live in pages/_app.js.
const FILES = [
  path.join(SEMANTIC, 'reset.min.css'),
  SITE,
  ...['button', 'card', 'container', 'grid', 'header', 'image', 'label', 'list', 'menu', 'segment'].map((c) =>
    path.join(SEMANTIC, `${c}.min.css`)
  ),
]

// Words semantic-ui-react derives from props and writes into class names, so they are
// not found as literal strings in the source: columns={2} -> "two column", textAlign
// -> "center aligned", width={8} -> "eight wide", state props -> "active", "loading"...
const NUMBER_WORDS = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen'.split(' ')
const PAIRS = ['left', 'right', 'center', 'justified', 'top', 'middle', 'bottom'].map((a) => `${a} aligned`)
  .concat(['left floated', 'right floated'], NUMBER_WORDS.map((n) => `${n} wide`), ['left attached', 'right attached', 'top attached', 'bottom attached'])
// Sub-components add their own class (Card.Meta -> "meta", Grid.Row -> "row", List.Item -> "item").
const DERIVED = [
  'aligned', 'wide', 'column', 'row', 'floated', 'active', 'disabled', 'loading', 'visible', 'hidden',
  'content', 'header', 'meta', 'description', 'extra', 'item', 'items', 'cards', 'card', 'image', 'images', 'icon', 'label',
  'labels', 'list', 'segment', 'segments', 'menu', 'button', 'buttons', 'container', 'grid', 'sub', 'text',
]

// Prose in the source ("large", "small", "left", "text"...) would keep most rules alive if every
// word counted. Only count words that can be class names: the contents of string literals that
// look like class lists (no sentence punctuation) and JSX attribute names (<Grid stackable>).
function extractClassWords(src) {
  const words = new Set()
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*?)\1/g)) {
    const lit = m[2]
    if (lit.length > 120 || /[.,:;!?()]\s/.test(lit)) continue // sentences, not class lists
    const parts = lit.split(/[^A-Za-z0-9_-]+/).filter(Boolean)
    for (const w of parts) words.add(w)
    // Semantic also has attribute selectors on pairs of words: .ui[class*="center aligned"]
    for (let i = 0; i < parts.length - 1; i++) words.add(`${parts[i]} ${parts[i + 1]}`)
  }
  for (const m of src.matchAll(/<[A-Z][\w.]*((?:\s+[\w-]+(?:=(?:\{[^}]*\}|"[^"]*"|'[^']*'))?)*)/g)) {
    for (const a of m[1].matchAll(/\s([A-Za-z][\w-]*)/g)) words.add(a[1])
  }
  return [...words]
}

// Semantic also targets combinations through attribute selectors, e.g.
// .ui.grid > [class*="eight wide computer"].column. Keep such a selector when every word in
// its value is a known class word (so "eight wide computer" survives, "facebook" never does).
function attributeValues(known) {
  const out = new Set()
  for (const f of FILES) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/\[class[*^$|~]?="([^"]+)"\]/g)) {
      const value = m[1]
      if (value.split(/\s+/).every((w) => known.has(w))) out.add(value)
    }
  }
  return [...out]
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : []
  })
}

async function main() {
  const known = new Set([...NUMBER_WORDS, ...DERIVED])
  for (const d of ['components', 'pages', 'templates', 'contexts']) {
    for (const file of walk(path.join(ROOT, d))) extractClassWords(fs.readFileSync(file, 'utf8')).forEach((w) => known.add(w))
  }
  const values = attributeValues(known)
  const detailed = (words) => ({ attributes: { names: ['class'], values: [...words, ...values] }, classes: words, ids: [], tags: [], undetermined: words })
  const result = await new PurgeCSS().purge({
    content: ['components', 'pages', 'templates', 'contexts'].flatMap((d) => [
      path.join(ROOT, d, '**', '*.js'),
    ]).concat(path.join(ROOT, 'styles', 'App.scss')),
    extractors: [{ extractor: (content) => detailed(extractClassWords(content)), extensions: ['js'] },
                 { extractor: (content) => content.split(/[^A-Za-z0-9_-]+/).filter(Boolean), extensions: ['scss'] }],
    css: FILES.map((f) => ({ raw: fs.readFileSync(f, 'utf8'), name: path.basename(f) })),
    safelist: { standard: [...NUMBER_WORDS, ...DERIVED, ...PAIRS, 'html', 'body'] },
    keyframes: false,
    fontFace: false,
    variables: false,
  })
  const css = result.map((r) => r.css).join('\n')
  const header = '/* GENERATED by scripts/build-semantic-lite.js (npm run build:semantic). Do not edit by hand. */\n'
  fs.writeFileSync(path.join(ROOT, 'styles', 'semantic-lite.css'), header + css)
  const before = FILES.reduce((n, f) => n + fs.statSync(f).size, 0)
  console.log(`[semantic-lite] ${Math.round(before / 1024)} KB -> ${Math.round(Buffer.byteLength(css) / 1024)} KB`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
