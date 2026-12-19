import React from 'react'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { Container } from 'semantic-ui-react'
import { BreadcrumbSchema, PERSON_ID } from '../../components/StructuredData'
import RecorderDiagram from '../../components/RecorderDiagram'
import { serializeJsonLd } from '../../lib/jsonld'
import { seoTitle } from '../../lib/seoTitle'
import { FINGERINGS, TRANSPOSE_TO_F, fingeringText } from '../../data/fingerings'
import { songs, getSong, distinctNotes } from '../../data/songs'

const SITE = 'https://www.talirecorderlessons.com'

const fingeringFor = (note) => FINGERINGS.find((f) => f.octave === 'low' && f.name === note)

const Song = ({ slug }) => {
  const song = getSong(slug)
  const url = `${SITE}/songs/${song.slug}`
  const notes = distinctNotes(song)
  const title = `${song.title} on Recorder`
  const description = `How to play ${song.title} on soprano or alto recorder: the ${notes.length} notes you need with fingering diagrams, then the tune note by note.`

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': url,
      url,
      name: `${song.title} on recorder: notes and fingerings`,
      description,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE}/#website` },
      author: { '@id': PERSON_ID, '@type': 'Person', name: 'Tali Rubinstein' },
      about: {
        '@type': 'MusicComposition',
        name: song.title,
        ...(song.composer ? { composer: { '@type': 'Person', name: song.composer } } : {}),
      },
    },
  ]

  return (
    <>
      <NextSeo
        {...seoTitle(title)}
        description={description}
        canonical={url}
        openGraph={{
          url,
          title,
          description,
          type: 'article',
          images: [{ url: `${SITE}/img/recorders.jpg`, width: 1200, height: 630, alt: 'Recorders of different sizes' }],
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Recorder songs', url: '/songs' },
          { name: song.title, url: `/songs/${song.slug}` },
        ]}
      />
      {structuredData.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(d) }} />
      ))}

      <Container style={{ marginTop: '6rem', marginBottom: '4rem', maxWidth: '900px' }}>
        <p style={{ marginBottom: '.5rem' }}>
          <Link href="/songs">&larr; All recorder songs</Link>
        </p>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '1rem' }}>{title}</h1>
        <p style={{ fontSize: '1.25rem', lineHeight: 1.8, color: '#333' }}>{song.blurb}</p>

        <dl style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '.4rem 1.25rem', background: '#f4f7fb', border: '1px solid #d6e2f0', borderRadius: 10, padding: '1rem 1.25rem', margin: '1.5rem 0' }}>
          <dt style={{ fontWeight: 700 }}>Level</dt><dd style={{ margin: 0 }}>{song.level}</dd>
          <dt style={{ fontWeight: 700 }}>Notes used</dt><dd style={{ margin: 0 }}>{notes.join(', ')} ({notes.length} notes, all in the low octave)</dd>
          <dt style={{ fontWeight: 700 }}>Origin</dt>
          <dd style={{ margin: 0 }}>{song.composer ? `${song.composer}, ${song.composerNote}` : song.composerNote}. In the public domain.</dd>
        </dl>

        <h2 style={{ fontSize: '1.8rem', marginTop: '2rem' }}>The notes you need</h2>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
          Fingerings are Baroque (English) fingering. They are the same on every recorder, but an alto, which is
          pitched in F, sounds a fourth lower, so the note names change (shown under each diagram). See the{' '}
          <Link href="/recorder-fingering-chart">full fingering chart</Link> for every note.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', margin: '1rem 0' }}>
          {notes.map((n) => {
            const f = fingeringFor(n)
            return (
              <figure key={n} style={{ margin: 0, textAlign: 'center', width: 130 }}>
                <RecorderDiagram holes={f.holes} label={n} width={84} />
                <figcaption>
                  <strong style={{ fontSize: '1.2rem' }}>{n}</strong>
                  <div style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: '.9rem', color: '#555' }}>{fingeringText(f.holes)}</div>
                  <div style={{ fontSize: '.85rem', color: '#555' }}>Alto: {TRANSPOSE_TO_F[n]}</div>
                </figcaption>
              </figure>
            )
          })}
        </div>

        <h2 style={{ fontSize: '1.8rem', marginTop: '2rem' }}>The tune, note by note</h2>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
          Note names for a soprano (or tenor) recorder, one line per phrase. The rhythm is not written out here:
          listen to the tune and match it, or use sheet music.
        </p>
        <ol style={{ fontSize: '1.2rem', lineHeight: 2.2, paddingLeft: '1.5rem' }}>
          {song.phrases.map((p, i) => (
            <li key={i} style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', letterSpacing: '.08em' }}>{p.join(' ')}</li>
          ))}
        </ol>

        <h2 style={{ fontSize: '1.8rem', marginTop: '2rem' }}>Practice notes</h2>
        <ul style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
          {song.tips.map((t) => <li key={t}>{t}</li>)}
          <li>Cover the holes fully with the pads of your fingers, and blow gently: too much breath makes the high notes squeal.</li>
        </ul>

        <div style={{ background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)', padding: '2rem', borderRadius: 12, marginTop: '2.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', marginTop: 0 }}>Want help with technique?</h2>
          <p style={{ fontSize: '1.1rem' }}>
            Tali Rubinstein teaches live online recorder lessons for beginners through advanced players.{' '}
            <Link href="/lessons/beginner-recorder-lessons">Beginner recorder lessons</Link>
          </p>
        </div>
      </Container>
    </>
  )
}

export async function getStaticPaths() {
  return { paths: songs.map((s) => ({ params: { slug: s.slug } })), fallback: false }
}

export async function getStaticProps({ params }) {
  if (!getSong(params.slug)) return { notFound: true }
  return { props: { slug: params.slug } }
}

export default Song
