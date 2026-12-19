// Search results cut titles off after ~60 characters. next-seo's global titleTemplate
// ("%s | Tali Recorder Lessons") adds 24, so a long page title would push the whole
// thing over. For those pages, drop the brand suffix and keep the page's own title
// (the site name is still in og:site_name and the structured data).
const SUFFIX = ' | Tali Recorder Lessons'
export const SEO_TITLE_MAX = 60

export function seoTitle(title) {
  return title.length + SUFFIX.length <= SEO_TITLE_MAX ? { title } : { title, titleTemplate: '%s' }
}

export const SEO_DESCRIPTION_MIN = 70
export const SEO_DESCRIPTION_MAX = 160

// Prefer the post's description; fall back to its excerpt when the description is too
// short to be a useful snippet. Never longer than 160 characters.
export function seoDescription({ description, excerpt }) {
  const d = (description || '').trim()
  const e = (excerpt || '').trim()
  const pick = d.length >= SEO_DESCRIPTION_MIN || !e ? d || e : e
  return pick.length > SEO_DESCRIPTION_MAX ? pick.slice(0, SEO_DESCRIPTION_MAX - 3).replace(/\s+\S*$/, '') + '...' : pick
}
