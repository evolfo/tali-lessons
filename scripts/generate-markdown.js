#!/usr/bin/env node
/**
 * Writes a Markdown copy of every prerendered content page to public/<path>.md
 * ("/faq" -> "/faq.md", "/" -> "/index.md"), so AI assistants and answer engines
 * can read a page without its navigation, scripts and styling.
 *
 * The text comes from the HTML that was just built, so it cannot drift from what
 * visitors see. Runs in `postbuild`; the files are git-ignored.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { parse } = require('node-html-parser');
const { NodeHtmlMarkdown } = require('node-html-markdown');
const { SITE_URL, markdownPathFor } = require('../lib/pageMeta');

const ROOT = path.join(__dirname, '..');
const PAGES = path.join(ROOT, '.next', 'server', 'pages');

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith('.html')) yield full;
  }
}

// The fingering chart's note cards are drawings inside buttons, which the conversion
// drops, so write the same data out as a table.
function fingeringTable() {
  const src = fs.readFileSync(path.join(ROOT, 'data', 'fingerings.js'), 'utf8')
    .replace(/^export (const|function) /gm, '$1 ');
  const sandbox = {};
  vm.runInNewContext(`${src}\nresult = { FINGERINGS, TRANSPOSE_TO_F, fingeringText };`, sandbox);
  const { FINGERINGS, TRANSPOSE_TO_F, fingeringText } = sandbox.result;
  const name = (f, rename) => [f.name, f.alt].filter(Boolean).map(rename).join(' / ');
  return [
    '## Written fingerings (Baroque)',
    '',
    '0 is the thumb hole and 1-7 are the finger holes from the top. A number means the hole is covered, a dash means open, and ½ means half covered (pinched thumb, or one hole of a double pair).',
    '',
    '| Soprano or tenor note | Alto, bass or sopranino note | Octave | Fingering |',
    '| --- | --- | --- | --- |',
    ...FINGERINGS.map((f) => `| ${name(f, (n) => n)} | ${name(f, (n) => TRANSPOSE_TO_F[n] || n)} | ${f.octave} | ${fingeringText(f.holes)} |`),
  ].join('\n');
}
const APPENDIX = { '/recorder-fingering-chart': fingeringTable };

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function toMarkdown(html, route) {
  const doc = parse(html);
  const main = doc.querySelector('main');
  if (!main) return null;
  // Controls and decoration carry no content.
  main.querySelectorAll('script, style, noscript, svg, iframe, img, picture, button, input, select, form').forEach((el) => el.remove());
  main.querySelectorAll('.social-share').forEach((el) => el.remove());
  // Accordion questions are <summary> elements: keep each on its own line.
  main.querySelectorAll('summary').forEach((el) => el.replaceWith(`<h3>${el.text.trim()}</h3>`));
  for (const a of main.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (href.startsWith('/') && !href.startsWith('//')) a.setAttribute('href', SITE_URL + href);
    else if (href.startsWith('#')) a.setAttribute('href', SITE_URL + (route === '/' ? '/' : route) + href);
    // Links that only wrapped an image are now empty.
    if (!a.text.trim()) {
      a.remove();
      continue;
    }
    // Card links hold a title and a description as separate elements: keep them apart.
    const parts = a.childNodes.filter((n) => n.text.trim());
    if (parts.length > 1 && parts.every((n) => n.nodeType === 1)) {
      a.set_content(escapeHtml(parts.map((n) => n.text.trim()).join(': ')));
    }
    // Neighbouring links (button rows) must not run together.
    a.insertAdjacentHTML('afterend', ' ');
  }

  let body = NodeHtmlMarkdown.translate(main.innerHTML).trim();
  if (!body) return null;
  if (APPENDIX[route]) body += `\n\n${APPENDIX[route]()}`;
  const title = doc.querySelector('title')?.text.trim();
  const description = doc.querySelector('meta[name="description"]')?.getAttribute('content');
  const canonical = SITE_URL + (route === '/' ? '/' : route);
  return [
    title ? `> ${title}` : null,
    description ? `> ${description}` : null,
    `> Source: ${canonical}`,
    '',
    body,
    '',
  ].filter((line) => line !== null).join('\n');
}

let written = 0;
for (const file of htmlFiles(PAGES)) {
  const rel = path.relative(PAGES, file).replace(/\\/g, '/').replace(/\.html$/, '');
  const route = rel === 'index' ? '/' : '/' + rel;
  const target = markdownPathFor(route);
  if (!target) continue;
  const markdown = toMarkdown(fs.readFileSync(file, 'utf8'), route);
  if (!markdown) continue;
  const out = path.join(ROOT, 'public', target);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, markdown);
  written++;
}

if (written === 0) {
  console.error('[markdown] ERROR: no pages converted');
  process.exit(1);
}
console.log(`[markdown] wrote ${written} pages to public/**/*.md`);
