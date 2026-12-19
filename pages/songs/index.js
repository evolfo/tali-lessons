import React from 'react'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { Container } from 'semantic-ui-react'
import { BreadcrumbSchema } from '../../components/StructuredData'
import { seoTitle } from '../../lib/seoTitle'
import { songs, distinctNotes } from '../../data/songs'

const SITE = 'https://www.talirecorderlessons.com'
const URL = `${SITE}/songs`
const TITLE = 'Easy Recorder Songs with Fingerings'
const DESCRIPTION =
  'Public-domain songs for beginner recorder players, each with fingering diagrams for the notes you need and the tune written out note by note.'

const Songs = () => (
  <>
    <NextSeo
      {...seoTitle(TITLE)}
      description={DESCRIPTION}
      canonical={URL}
      openGraph={{ url: URL, title: TITLE, description: DESCRIPTION, type: 'website', images: [{ url: `${SITE}/img/recorders.jpg`, width: 1200, height: 630, alt: 'Recorders of different sizes' }] }}
    />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Recorder songs', url: '/songs' }]} />
    <Container style={{ marginTop: '6rem', marginBottom: '4rem', maxWidth: '900px' }}>
      <h1 style={{ fontSize: '2.8rem', marginBottom: '1rem' }}>Easy Recorder Songs with Fingerings</h1>
      <p style={{ fontSize: '1.2rem', lineHeight: 1.8, color: '#333' }}>
        Well-known public-domain tunes for beginners. Each page shows the fingering for every note you need and the
        tune note by note. Need a note that is not here? Use the{' '}
        <Link href="/recorder-fingering-chart">free fingering chart</Link>.
      </p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {songs.map((s) => (
          <li key={s.slug} style={{ margin: '1.25rem 0', paddingBottom: '1.25rem', borderBottom: '1px solid #e9ecef' }}>
            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>
              <Link href={`/songs/${s.slug}`}>{s.title} on recorder</Link>
            </h2>
            <p style={{ margin: '.4rem 0 0', fontSize: '1.05rem', lineHeight: 1.7 }}>
              {s.blurb} Uses {distinctNotes(s).length} notes: {distinctNotes(s).join(', ')}.
            </p>
          </li>
        ))}
      </ul>
    </Container>
  </>
)

export async function getStaticProps() {
  return { props: {} }
}

export default Songs
