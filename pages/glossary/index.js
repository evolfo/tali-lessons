import React from 'react'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { BreadcrumbSchema, PERSON_ID } from '../../components/StructuredData'
import { serializeJsonLd } from '../../lib/jsonld'
import { GLOSSARY_CATEGORIES, glossaryTerms } from '../../data/glossary'
import styles from '../../styles/Reading.module.css'

const SITE = 'https://www.talirecorderlessons.com'
const PAGE_URL = `${SITE}/glossary`
const TITLE = 'Recorder Glossary: Terms Explained'
const DESCRIPTION =
  'Plain-English definitions of recorder terms: soprano vs alto, Baroque vs German fingering, tonguing, flattement, divisions, basso continuo, and more.'

const Glossary = () => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': PAGE_URL,
    name: 'Recorder Glossary',
    description: DESCRIPTION,
    url: PAGE_URL,
    inLanguage: 'en',
    publisher: { '@id': PERSON_ID, '@type': 'Person', name: 'Tali Rubinstein' },
    hasDefinedTerm: glossaryTerms.map((t) => ({
      '@type': 'DefinedTerm',
      '@id': `${PAGE_URL}/${t.slug}`,
      name: t.term,
      description: t.definition,
      url: `${PAGE_URL}/${t.slug}`,
      inDefinedTermSet: PAGE_URL,
    })),
  }

  return (
    <>
      <NextSeo
        title={TITLE}
        description={DESCRIPTION}
        canonical={PAGE_URL}
        openGraph={{
          url: PAGE_URL,
          title: TITLE,
          description: DESCRIPTION,
          type: 'website',
          images: [
            {
              url: `${SITE}/img/recorders.jpg`,
              width: 1200,
              height: 630,
              alt: 'Recorders of different sizes',
            },
          ],
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Glossary', url: '/glossary' },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />

      <div className={`${styles.page} ${styles.wide}`}>
        <h1 className={styles.centerTitle}>Recorder Glossary</h1>
        <p className={styles.subtitle}>
          Recorder terms, instrument types, and techniques in plain English.
        </p>

        <nav aria-label="Glossary categories" className={styles.toc}>
          <h2>Jump to a category</h2>
          <ul>
            {GLOSSARY_CATEGORIES.map((category) => (
              <li key={category}>
                <a href={`#category-${category.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{category}</a>
              </li>
            ))}
          </ul>
        </nav>

        {GLOSSARY_CATEGORIES.map((category) => (
          <section
            key={category}
            id={`category-${category.toLowerCase().replace(/[^a-z]+/g, '-')}`}
            className={styles.category}
          >
            <h2>{category}</h2>
            {glossaryTerms
              .filter((t) => t.category === category)
              .map((t) => (
                <article key={t.slug} id={t.slug} className={styles.term}>
                  <h3>
                    <Link href={`/glossary/${t.slug}`}>{t.term}</Link>
                  </h3>
                  <p>{t.definition}</p>
                  {t.learnMore && (
                    <p>
                      Learn more: <Link href={t.learnMore.href}>{t.learnMore.label}</Link>
                    </p>
                  )}
                </article>
              ))}
          </section>
        ))}

        <div className={styles.cta}>
          <h2>Want to put these terms into practice?</h2>
          <p>
            Learn them hands-on in online recorder lessons with Tali Rubinstein, or read the{' '}
            <Link href="/faq">recorder lessons FAQ</Link> for costs, instruments, and learning timelines.
          </p>
          <Link href="/book-lesson" className={styles.button}>Book a lesson</Link>
        </div>
      </div>
    </>
  )
}

export async function getStaticProps() {
  return { props: {} }
}

export default Glossary
