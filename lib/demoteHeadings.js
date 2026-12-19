// The blog page already renders the post title as its one <h1>. Substack post bodies can
// carry their own <h1>, which gave those pages two. Turn any body <h1> into an <h2>.
export function demoteH1(html) {
  if (!html) return html
  return html.replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2')
}
