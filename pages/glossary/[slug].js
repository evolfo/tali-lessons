import React from 'react'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { Container } from 'semantic-ui-react'
import { BreadcrumbSchema, PERSON_ID } from '../../components/StructuredData'
import { serializeJsonLd } from '../../lib/jsonld'
import { seoTitle } from '../../lib/seoTitle'
import { glossaryTerms } from '../../data/glossary'
import { getGlossaryTerm, glossaryDescription } from '../../lib/glossary'

const SITE = 'https://www.talirecorderlessons.com'
const SET_URL = `${SITE}/glossary`

const GlossaryTerm = ({ slug }) => {
  const t = getGlossaryTerm(slug)
  const url = `${SET_URL}/${t.slug}`
  const description = glossaryDescription(t)
  // Other terms from the same category, then fill up from the rest of the list.
  const sameCategory = glossaryTerms.filter((o) => o.category === t.category && o.slug !== t.slug)
  const related = sameCategory.slice(0, 4)

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    '@id': url,
    name: t.term,
    description: t.definition,
    url,
    inLanguage: 'en',
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      '@id': SET_URL,
      name: 'Recorder Glossary',
      url: SET_URL,
    },
    publisher: { '@id': PERSON_ID, '@type': 'Person', name: 'Tali Rubinstein' },
  }

  return (
    <>
      <NextSeo
        {...seoTitle(`${t.term}: Recorder Glossary`)}
        description={description}
        canonical={url}
        openGraph={{
          url,
          title: t.term,
          description,
          type: 'article',
          images: [{ url: `${SITE}/img/recorders.jpg`, width: 1200, height: 630, alt: 'Recorders of different sizes' }],
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Glossary', url: '/glossary' },
          { name: t.term, url: `/glossary/${t.slug}` },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />

      <Container style={{ marginTop: '6rem', marginBottom: '4rem', maxWidth: '760px' }}>
        <p style={{ marginBottom: '0.5rem' }}>
          <Link href="/glossary">&larr; Recorder glossary</Link>
        </p>
        <p style={{ color: '#666', margin: 0 }}>{t.category}</p>
        <h1 style={{ fontSize: '2.6rem', margin: '0.25rem 0 1.5rem' }}>{t.term}</h1>
        <p style={{ fontSize: '1.3rem', lineHeight: 1.8, color: '#333' }}>{t.definition}</p>
        {t.learnMore && (
          <p style={{ fontSize: '1.1rem' }}>
            Learn more: <Link href={t.learnMore.href}>{t.learnMore.label}</Link>
          </p>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-terms" style={{ marginTop: '3rem' }}>
            <h2 id="related-terms" style={{ fontSize: '1.5rem' }}>More {t.category.toLowerCase()} terms</h2>
            <ul style={{ lineHeight: 2 }}>
              {related.map((o) => (
                <li key={o.slug}>
                  <Link href={`/glossary/${o.slug}`}>{o.term}</Link>
                </li>
              ))}
            </ul>
            <p>
              <Link href="/glossary">See all {glossaryTerms.length} terms</Link>
            </p>
          </section>
        )}

        <div
          style={{
            background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
            padding: '2rem',
            borderRadius: '12px',
            marginTop: '3rem',
            textAlign: 'center',
          }}
        >
          <h2 style={{ fontSize: '1.5rem', marginTop: 0 }}>Learn it hands-on</h2>
          <p style={{ fontSize: '1.1rem' }}>
            Tali Rubinstein teaches online recorder lessons for beginners through advanced players.{' '}
            <Link href="/book-lesson">Book a lesson</Link>
          </p>
        </div>
      </Container>
    </>
  )
}

export async function getStaticPaths() {
  return { paths: glossaryTerms.map((t) => ({ params: { slug: t.slug } })), fallback: false }
}

export async function getStaticProps({ params }) {
  if (!getGlossaryTerm(params.slug)) return { notFound: true }
  return { props: { slug: params.slug } }
}

export default GlossaryTerm
