// Clean-up for newsletter HTML imported from Substack.
const { decodeHTML } = require('entities');

// Old posts were written in Mailchimp and still carry its template tags, e.g. *|IF:REWARDS|*.
const stripMergeTags = (html) => String(html || '').replace(/\*\|[A-Z0-9_:]+\|\*/g, '');

// One line of plain text, for descriptions and excerpts. Block boundaries become spaces so
// that the last word of a heading does not run into the first word of the next paragraph.
const postPlainText = (html) =>
  decodeHTML(
    stripMergeTags(html)
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|li|blockquote|figcaption)>/gi, ' ')
      .replace(/<[^>]*>/g, ''),
  )
    .replace(/\s+/g, ' ')
    .trim();

module.exports = { stripMergeTags, postPlainText };
