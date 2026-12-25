import React from 'react'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { PersonSchema, ServiceSchema, BreadcrumbSchema } from '../../components/StructuredData'
import LessonPaths from '../../components/LessonPaths'
import LessonPricing from '../../components/LessonPricing'
import { ogImages, SITE_URL } from '../../lib/pageMeta'
import styles from '../../styles/LessonPage.module.css'

const path = '/lessons/adult-recorder-lessons'
const title = 'Recorder Lessons for Adults Online'
const description = 'Start or return to the recorder with private online lessons from Tali Rubinstein. Learn soprano or alto, improve technique, and explore Baroque or jazz.'

export default function AdultRecorderLessons() {
  return (
    <>
      <NextSeo
        title={title}
        description={description}
        canonical={SITE_URL + path}
        openGraph={{
          url: SITE_URL + path,
          title,
          description,
          images: ogImages('adult-recorder-lessons', 'Online recorder lessons for adults with Tali Rubinstein'),
          type: 'website',
        }}
      />
      <PersonSchema />
      <ServiceSchema />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Recorder lessons for adults', url: path },
      ]} />

      <div className={styles.lessonPage}>
        <div className={styles.lessonHero}>
          <div className={styles.lessonHeroContent}>
            <h1>Online Recorder Lessons for Adults</h1>
            <p className={styles.lessonHeroSubtitle}>Start, return, or find a new musical direction.</p>
            <p className={styles.lessonHeroDescription}>
              Private, live video lessons with recorder player and Berklee graduate Tali Rubinstein.
              Make music at your own pace, whether this is your first instrument or one you have played for years.
            </p>
            <Link href="/book-lesson" className={styles.ctaButton}>Book a single lesson</Link>
          </div>
        </div>

        <section className={styles.lessonContent}>
          <div className={styles.container}>
            <h2>Find the right starting point</h2>
            <p>
              Adults arrive at the recorder with very different musical backgrounds. Choosing a goal helps you get more
              out of individual lessons than following a fixed beginner course.
            </p>
            <div className={styles.benefitsGrid}>
              <div className={styles.benefitCard}>
                <h3>New to music?</h3>
                <p>Start with breath, tone, fingering, and reading notation as you play. No previous music reading is required.</p>
                <Link href="/lessons/beginner-recorder-lessons">Explore beginner lessons</Link>
              </div>
              <div className={styles.benefitCard}>
                <h3>Returning after a break?</h3>
                <p>Bring a familiar piece, or start by revisiting basic fingerings and sound. Use the lesson to identify what needs attention rather than repeating everything from the beginning.</p>
                <Link href="/recorder-fingering-chart">Review the free fingering chart</Link>
              </div>
              <div className={styles.benefitCard}>
                <h3>Already play another instrument?</h3>
                <p>Use your existing musical knowledge while working on recorder-specific breath control and articulation. Baroque phrasing and jazz improvisation offer different directions to explore.</p>
                <p><Link href="/lessons/baroque-recorder-lessons">Baroque repertoire</Link> · <Link href="/lessons/advanced-recorder-lessons">Advanced technique and jazz</Link></p>
              </div>
            </div>

            <h2>Bring the instrument you already own</h2>
            <p>
              If you own a soprano or alto recorder, there is no need to start over by buying a different size.
              Pick a comfortable instrument and a musical goal. Soprano uses C fingerings and alto uses F fingerings;
              the <a href="https://americanrecorder.org/frequently_asked_questions.php">American Recorder Society’s guide</a>
              explains the differences in more detail.
            </p>
            <p>
              You can compare the two fingering systems in the <Link href="/recorder-fingering-chart">free chart</Link>.
              If you have not purchased an instrument, <Link href="/contact">ask Tali</Link> for advice before committing to one.
            </p>

            <h2>Make practice fit your life</h2>
            <p>
              A useful starting point is to work on one small musical goal between lessons: a tone that speaks cleanly,
              a difficult transition between notes, or a short phrase you want to play more expressively. Bring what you
              practised and any questions to the next session. The recorder is portable, so a few focused minutes can be a
              practical way to keep music in your week.
            </p>
            <p>
              A lesson takes place over Zoom. You need a recorder, a computer, tablet or phone with a camera and
              microphone, and a reasonably quiet space. Sessions are one-to-one and either 45 or 60 minutes.
              <Link href="/faq"> Read the lesson FAQ</Link> for information on instruments and learning online.
            </p>

            <h2>Meet your teacher</h2>
            <p>
              Tali Rubinstein completed her music degree at Berklee and performs in classical and contemporary styles.
              Her recorder teaching is also featured in <a href="https://www.carnegiehall.org/education/programs/link-up/national-program/fundamentals">Carnegie Hall’s Link Up fundamentals series</a>.
              You can read <Link href="/about">more about Tali’s training and work</Link> or try her <Link href="/tutorials">free recorder tutorials</Link>.
            </p>

            <LessonPricing heading="Prices for private online recorder lessons" />
            <LessonPaths current={path} />
          </div>
        </section>
      </div>
    </>
  )
}

export async function getStaticProps() {
  return { props: {} }
}
