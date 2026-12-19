import React from 'react'
import { formatUSD, singleLessons } from '../lib/pricing'
import { REVIEWED_ON } from '../data/atAGlance'

// Short fact box for people and answer engines: a definition list of plain facts plus
// the date they were last checked. With `lesson`, price and lesson length are added
// from lib/pricing.js (the same data checkout charges from).
const box = {
  maxWidth: '1000px', margin: '0 auto 2rem', padding: '1.25rem 1.5rem', background: 'var(--surface)',
  border: '1px solid var(--line)', borderRadius: '8px',
}
const row = { display: 'flex', flexWrap: 'wrap', gap: '.1rem 1.25rem', marginBottom: '.5rem' }

const formatDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

const AtAGlance = ({ title = 'At a glance', facts, lesson = false }) => {
  const rows = lesson
    ? [
        ['Lesson length', singleLessons.map((l) => `${l.minutes} minutes`).join(' or ')],
        ['Price', singleLessons.map((l) => `${formatUSD(l.price)} for ${l.minutes} minutes`).join(', ') + '; packages of 5, 10 or 20 lessons cost less per lesson'],
        ...facts,
      ]
    : facts
  return (
    <aside aria-label={title} style={box}>
      <h2 style={{ fontSize: '1.3rem', margin: '0 0 .75rem' }}>{title}</h2>
      <dl style={{ margin: 0 }}>
        {rows.map(([label, value]) => (
          <div key={label} style={row}>
            <dt style={{ fontWeight: 700, color: 'var(--ink)', flex: '0 0 11rem' }}>{label}</dt>
            <dd style={{ margin: 0, flex: '1 1 16rem' }}>{value}</dd>
          </div>
        ))}
      </dl>
      <p style={{ margin: '.9rem 0 0', fontSize: '.9rem', color: 'var(--muted)' }}>
        Last reviewed: <time dateTime={REVIEWED_ON}>{formatDate(REVIEWED_ON)}</time>
      </p>
    </aside>
  )
}

export default AtAGlance
