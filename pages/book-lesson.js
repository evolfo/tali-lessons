import React from 'react'
import NextImage from 'next/image'
import Link from 'next/link'
import { NextSeo } from 'next-seo'
import { ServiceSchema, BreadcrumbSchema } from '../components/StructuredData'
import { ogImages } from '../lib/pageMeta'
import { formatUSD, singleLessons } from '../lib/pricing'

const BookLesson = () => (
  <>
      <NextSeo
        title="Book an Online Recorder Lesson"
        description="Book a single 45 or 60 minute online recorder lesson with Tali Rubinstein, or save up to 10% with a lesson bundle. All skill levels welcome."
        canonical="https://www.talirecorderlessons.com/book-lesson"
        openGraph={{
          url: 'https://www.talirecorderlessons.com/book-lesson',
          title: 'Book an Online Recorder Lesson | Tali Rubinstein',
          description: 'Book a single online recorder lesson or save with a discounted lesson bundle. Personalized instruction for all skill levels.',
          images: ogImages('book-lesson', 'Book an online recorder lesson with Tali Rubinstein'),
        }}
      />
      <ServiceSchema />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Book a Lesson', url: '/book-lesson' }
      ]} />
      <section id="book-lesson" className="booking-page" aria-labelledby="booking-title">
        <div className="booking-intro">
          <h1 id="booking-title">Book a recorder lesson</h1>
          <p>Private, live online lessons with Tali Rubinstein. Choose a single lesson or save with a lesson bundle.</p>
        </div>

        <div className="booking-layout">
          <section className="booking-single" aria-labelledby="single-lesson-title">
            <h2 id="single-lesson-title">Book a single lesson</h2>
            <p>Lessons can be 45 or 60 minutes long.</p>
            <ul className="booking-options">
              {singleLessons.map(lesson => (
                <li key={lesson.id}>
                  <Link href={`/product/${lesson.id}`} className="booking-option">
                    <span className="booking-option-name">{lesson.minutes}-minute lesson</span>
                    <span className="booking-option-price">{formatUSD(lesson.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <div className="booking-photo">
            <NextImage
              src="/img/recorders.jpg"
              alt="Recorders laid on a wooden surface"
              fill
              priority
              sizes="(max-width: 767px) 100vw, 45vw"
              style={{ objectFit: 'cover' }}
            />
          </div>
        </div>

        <section className="booking-package" aria-labelledby="booking-package-title">
          <div>
            <h2 id="booking-package-title">Purchase a lesson bundle</h2>
            <p>Get up to 10% off!</p>
          </div>
          <Link href="/book-bundle" className="booking-package-link">See lesson packages</Link>
        </section>
      </section>
  </>
)

export async function getStaticProps() {
  return { props: {} }
}

export default BookLesson
