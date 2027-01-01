import React from 'react'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { Container } from 'semantic-ui-react'
import { BreadcrumbSchema, PERSON_ID } from '../components/StructuredData'
import LessonPricing from '../components/LessonPricing'
import { FaqAccordion, FaqItem } from '../components/FaqAccordion'
import { serializeJsonLd } from '../lib/jsonld'
import { seoTitle } from '../lib/seoTitle'

const SITE = 'https://www.talirecorderlessons.com'
const PAGE_URL = `${SITE}/how-to-choose-online-recorder-teacher`
const TITLE = 'How to Choose a Recorder Teacher'
const DESCRIPTION =
  'How to pick an online recorder teacher: compare private lessons, group classes, apps and free videos, plus the questions to ask any teacher before you book.'

// Generic comparison of kinds of instruction. Deliberately about categories, not named
// companies or products, and only about what each format can and cannot do.
const OPTIONS = [
  {
    name: 'Live one-to-one lessons with a recorder teacher',
    feedback: 'A person watches and hears you play and corrects hands, breath and tonguing as it happens.',
    pace: 'Set around you.',
    cost: 'Paid per lesson or per package.',
    best: 'Building good technique from the start, preparing a piece, or fixing a specific problem.',
  },
  {
    name: 'Group classes or recorder ensembles',
    feedback: 'Some feedback from a leader, shared among everyone in the group.',
    pace: 'Set by the group.',
    cost: 'Usually lower per session than private lessons.',
    best: 'Playing with others and learning ensemble skills, ideally alongside some one-to-one teaching.',
  },
  {
    name: 'Apps and structured online courses',
    feedback: 'Pre-recorded material cannot respond to what you do. Some apps listen and score pitch and timing, but cannot see your hands, posture or breathing.',
    pace: 'Set by you.',
    cost: 'Often a subscription or one-off fee.',
    best: 'Self-motivated learners who want structure and daily practice prompts.',
  },
  {
    name: 'Free video tutorials',
    feedback: 'None. You compare yourself to what you see and hear.',
    pace: 'Set by you.',
    cost: 'Free.',
    best: 'Trying the instrument, learning a single fingering or piece, or supplementing lessons.',
  },
]

const QUESTIONS = [
  {
    q: 'Do they teach recorder specifically?',
    a: 'The recorder has its own technique: thumb hole and half-holing, breath control, tonguing, and fingerings that differ between Baroque and German systems. A teacher who plays and teaches the recorder itself will notice problems a general music teacher may not.',
  },
  {
    q: 'Do they play the music you want to play?',
    a: 'Folk songs, Baroque sonatas, jazz and contemporary music call for different skills. Ask what repertoire they teach, and look for recordings or videos of them playing.',
  },
  {
    q: 'Is the price and lesson length stated up front?',
    a: 'You should be able to see what a lesson costs, how long it lasts, and what a package changes before you book.',
  },
  {
    q: 'Can you start with a single lesson?',
    a: 'Buying one lesson first lets you check the fit before committing to a larger package.',
  },
  {
    q: 'Is it live video, and does the camera show your hands?',
    a: 'Fingering and hand position are hard to judge from a wide shot. Ask how the teacher handles camera angles and what you need on your side: a device with a camera, a stable connection and a music stand.',
  },
  {
    q: 'Do they teach your age group and level?',
    a: 'Teaching a seven-year-old, an adult beginner and a conservatory student are different skills. Check the teacher says who they teach.',
  },
]

const HowToChoose = () => {
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': PAGE_URL,
      url: PAGE_URL,
      name: 'How to choose an online recorder teacher',
      description: DESCRIPTION,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE}/#website` },
      author: { '@id': PERSON_ID, '@type': 'Person', name: 'Tali Rubinstein' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: QUESTIONS.map((x) => ({
        '@type': 'Question',
        name: x.q,
        acceptedAnswer: { '@type': 'Answer', text: x.a },
      })),
    },
  ]

  return (
    <>
      <NextSeo
        {...seoTitle(TITLE)}
        description={DESCRIPTION}
        canonical={PAGE_URL}
        openGraph={{
          url: PAGE_URL,
          title: TITLE,
          description: DESCRIPTION,
          type: 'article',
          images: [{ url: `${SITE}/img/recorders.jpg`, width: 1200, height: 630, alt: 'Recorders of different sizes' }],
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'How to choose an online recorder teacher', url: '/how-to-choose-online-recorder-teacher' },
        ]}
      />
      {structuredData.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(d) }} />
      ))}

      <Container style={{ marginTop: '6rem', marginBottom: '4rem', maxWidth: '900px' }}>
        <h1 style={{ fontSize: '2.8rem', marginBottom: '1rem' }}>How to Choose an Online Recorder Teacher</h1>
        <p style={{ fontSize: '1.25rem', lineHeight: 1.8, color: '#333' }}>
          <strong>Short answer:</strong> choose a teacher who plays and teaches the recorder itself, gives you live
          one-to-one feedback on video, states the price and lesson length up front, and plays the music you want to
          learn. Start with a single lesson before buying a package.
        </p>

        <h2 style={{ fontSize: '1.9rem', marginTop: '2.5rem' }}>Your options compared</h2>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
          There are four common ways to learn the recorder online. This compares what each kind of instruction can
          and cannot do, not any particular company or product.
        </p>
        <div style={{ overflowX: 'auto' }} role="region" aria-label="Comparison of lesson options" tabIndex={0}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
            <caption style={{ captionSide: 'bottom', textAlign: 'left', padding: '.5rem 0', color: '#555', fontSize: '.95rem' }}>
              General characteristics of each format. Individual teachers, apps and courses vary.
            </caption>
            <thead>
              <tr>
                {['Format', 'Feedback on your playing', 'Pace', 'Cost', 'Best for'].map((h) => (
                  <th key={h} scope="col" style={{ padding: '.7rem', textAlign: 'left', background: '#f4f7fb', borderBottom: '2px solid #d6e2f0' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {OPTIONS.map((o) => (
                <tr key={o.name} style={{ verticalAlign: 'top' }}>
                  <th scope="row" style={{ padding: '.7rem', textAlign: 'left', borderBottom: '1px solid #e9ecef' }}>{o.name}</th>
                  <td style={{ padding: '.7rem', borderBottom: '1px solid #e9ecef' }}>{o.feedback}</td>
                  <td style={{ padding: '.7rem', borderBottom: '1px solid #e9ecef' }}>{o.pace}</td>
                  <td style={{ padding: '.7rem', borderBottom: '1px solid #e9ecef' }}>{o.cost}</td>
                  <td style={{ padding: '.7rem', borderBottom: '1px solid #e9ecef' }}>{o.best}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.7, marginTop: '1.25rem' }}>
          These are not either/or. Many players take live lessons for technique and use free videos and ensembles
          for extra practice and fun.
        </p>

        <h2 style={{ fontSize: '1.9rem', marginTop: '2.5rem' }}>Questions to ask any teacher</h2>
        <FaqAccordion>
          {QUESTIONS.map((x) => (
            <FaqItem key={x.q} question={x.q}>
              <p style={{ fontSize: '1.05rem' }}>{x.a}</p>
            </FaqItem>
          ))}
        </FaqAccordion>

        <h2 style={{ fontSize: '1.9rem', marginTop: '2.5rem' }}>How lessons with Tali Rubinstein work</h2>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
          Tali Rubinstein is a professional recorder player, composer and educator and a Berklee College of Music
          graduate. She teaches live one-to-one recorder lessons over Zoom for beginners through advanced players,
          including <Link href="/lessons/kids-recorder-lessons">children</Link>,{' '}
          <Link href="/lessons/baroque-recorder-lessons">Baroque</Link> and{' '}
          <Link href="/lessons/advanced-recorder-lessons">advanced</Link> students. Prices are below, and you can
          start with a single lesson.
        </p>
      </Container>

      <LessonPricing heading="Lesson prices" />

      <Container style={{ marginBottom: '4rem', maxWidth: '900px' }}>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
          Still deciding what to buy first? See{' '}
          <Link href="/recorder-fingering-chart">the free fingering chart</Link>, the{' '}
          <Link href="/faq">recorder lessons FAQ</Link>, or the <Link href="/glossary">recorder glossary</Link>.
        </p>
      </Container>
    </>
  )
}

export async function getStaticProps() {
  return { props: {} }
}

export default HowToChoose
