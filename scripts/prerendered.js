// Finds the HTML that `next build` prerendered, for the postbuild scripts.
const fs = require('fs');
const path = require('path');

// Returns [{ file, rel }] where rel is the page path like "blog/cmuse.html".
function walk(dir, suffix, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'api' ? [] : walk(p, suffix, base);
    if (!e.name.endsWith(suffix)) return [];
    return [{ file: p, rel: path.relative(base, p).slice(0, -suffix.length).replace(/\\/g, '/') + '.html' }];
  });
}

// On Vercel, Next's adapter moves the prerendered HTML out of server/pages into
// output/functions/<route>.prerender-fallback.html, so read both layouts.
const pageFiles = (nextDir) => [
  ...walk(path.join(nextDir, 'server', 'pages'), '.html'),
  ...walk(path.join(nextDir, 'output', 'functions'), '.prerender-fallback.html'),
];

module.exports = { pageFiles };
