import { glossaryTerms } from '../data/glossary'

export const getGlossaryTerm = (slug) => glossaryTerms.find((t) => t.slug === slug) || null

// Meta description for a term page: the definition itself, padded to the 70-char
// minimum when it is short and trimmed to 160 at a word boundary when it is long.
export function glossaryDescription(term) {
  let d = term.definition.trim()
  if (d.length < 70) d += ' Recorder glossary by Tali Rubinstein.'
  if (d.length > 160) d = d.slice(0, 157).replace(/\s+\S*$/, '') + '...'
  return d
}
