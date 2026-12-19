import React from 'react'
import { NextSeo } from 'next-seo'
import Link from 'next/link'
import { Container } from 'semantic-ui-react'
import { PersonSchema, ServiceSchema } from '../components/StructuredData'
import { serializeJsonLd } from '../lib/jsonld'
import { faqs } from '../data/faq'
import styles from '../styles/Faq.module.css'

const FAQ = () => {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }

  return (
    <>
      <NextSeo
        title="Recorder Lessons FAQ & Beginner Tips"
        description="Lesson costs, the best beginner recorders, how long it takes to learn, and whether online lessons work. Answers from recorder teacher Tali Rubinstein."
        canonical="https://www.talirecorderlessons.com/faq"
        openGraph={{
          url: 'https://www.talirecorderlessons.com/faq',
          title: 'Recorder Lessons FAQ | Common Questions Answered',
          description: 'Everything you need to know about learning recorder: lesson costs, best instruments for beginners, learning timeline, and expert teaching approaches.',
          images: [
            {
              url: 'https://www.talirecorderlessons.com/img/about1.jpg',
              width: 1200,
              height: 630,
              alt: 'Tali Rubinstein Recorder Teacher',
            }
          ],
          type: 'website',
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />

      <PersonSchema />
      <ServiceSchema />

      <Container className={styles.page}>
        <h1 className={styles.title}>
          Recorder Lessons FAQ
        </h1>
        <p className={styles.subtitle}>
          Common questions about learning recorder, answered by professional teacher Tali Rubinstein
        </p>

        {/* Table of Contents */}
        <nav aria-label="On this page" className={styles.toc}>
          <h2 >Quick Navigation</h2>
          <div className={styles.navGrid}>
            <div>
              <h3 >Getting Started</h3>
              <ul className="faq-nav-list" >
                <li><a href="#cost">How much do lessons cost?</a></li>
                <li><a href="#best-recorder">Best recorder for beginners</a></li>
                <li><a href="#timeline">How long to learn?</a></li>
                <li><a href="#difficulty">Is recorder hard to learn?</a></li>
              </ul>
            </div>
            <div>
              <h3 >Learning Approach</h3>
              <ul className="faq-nav-list" >
                <li><a href="#adults">Can adults learn recorder?</a></li>
                <li><a href="#read-music">Do I need to read music?</a></li>
                <li><a href="#age">What age to start?</a></li>
                <li><a href="#online">Are online lessons effective?</a></li>
              </ul>
            </div>
            <div>
              <h3 >Practice & Style</h3>
              <ul className="faq-nav-list" >
                <li><a href="#practice">How often to practice?</a></li>
                <li><a href="#styles">What music styles?</a></li>
                <li><a href="#equipment">What equipment needed?</a></li>
                <li><a href="#transfer">Do skills transfer?</a></li>
              </ul>
            </div>
          </div>
        </nav>

        {/* FAQ Content */}
        <div className={styles.content}>

          {/* Question 1 */}
          <div id="cost" className={styles.section}>
            <h2 >
              How much do recorder lessons cost?
            </h2>
            
            <div className={styles.callout}>
              <h3 >
                Tali Rubinstein's Lesson Pricing
              </h3>
              <div className="table-scroll"><table >
                <thead>
                  <tr>
                    <th>Lesson Package</th>
                    <th>Duration</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Single Lesson</td>
                    <td>45 minutes</td>
                    <td><strong>$95</strong></td>
                  </tr>
                  <tr>
                    <td>Single Lesson</td>
                    <td>60 minutes</td>
                    <td><strong>$105</strong></td>
                  </tr>
                  <tr>
                    <td>5-Lesson Package</td>
                    <td>60 minutes each</td>
                    <td><strong>$498.75</strong> (5% savings)</td>
                  </tr>
                  <tr>
                    <td>10-Lesson Package</td>
                    <td>60 minutes each</td>
                    <td><strong>$976.50</strong> (7% savings)</td>
                  </tr>
                  <tr>
                    <td>20-Lesson Package</td>
                    <td>60 minutes each</td>
                    <td><strong>$1,890</strong> (10% savings)</td>
                  </tr>
                </tbody>
              </table></div>
            </div>

            <p >
              All lessons are conducted online via video call. Tali offers <strong>45-minute and 60-minute lessons</strong>, 
              with lesson packages providing increasing discounts for larger commitments. <Link href="/book-bundle">View all packages and book your lesson</Link>.
            </p>

            {/* General Market Pricing section removed per request */}
          </div>

          {/* Question 2 */}
          <div id="best-recorder" className={styles.section}>
            <h2 >
              What is the best recorder for beginners?
            </h2>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Recorder Model</th>
                  <th>Price</th>
                  <th>Best For</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Yamaha YRS-23</strong></td>
                  <td>$20-25</td>
                  <td>Budget-conscious beginners, kids</td>
                </tr>
                <tr>
                  <td><strong>Aulos 203 Robin</strong></td>
                  <td>$20-30</td>
                  <td>Warm tone, very durable</td>
                </tr>
                <tr>
                  <td><strong>Mollenhauer Student</strong></td>
                  <td>$60-100</td>
                  <td>Adults, serious students, wooden option</td>
                </tr>
                <tr>
                  <td><strong>Zen-On 2300</strong></td>
                  <td>$25-35</td>
                  <td>Excellent quality-to-price ratio</td>
                </tr>
              </tbody>
            </table></div>
            <div className={styles.callout}>
              <p >
                <strong>Recommendation:</strong> Start with a <strong>soprano (descant) recorder in C</strong>.
                Plastic recorders are ideal for beginners - they're affordable, durable, and sound good.
                Wooden recorders offer warmer tone but require more care and maintenance.
              </p>
            </div>
          </div>

          {/* Question 3 */}
          <div id="timeline" className={styles.section}>
            <h2 >
              How long does it take to learn recorder?
            </h2>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Time Period</th>
                  <th>What You Can Play</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1-2 weeks</strong></td>
                  <td>First notes, very simple melodies (Hot Cross Buns, Mary Had a Little Lamb)</td>
                </tr>
                <tr>
                  <td><strong>2-3 months</strong></td>
                  <td>Folk songs, easy classical pieces, basic music reading</td>
                </tr>
                <tr>
                  <td><strong>6-12 months</strong></td>
                  <td>Intermediate baroque pieces, chromatic notes, simple ornamentation</td>
                </tr>
                <tr>
                  <td><strong>1-2 years</strong></td>
                  <td>Advanced repertoire (Handel sonatas, Bach), complex techniques</td>
                </tr>
                <tr>
                  <td><strong>2+ years</strong></td>
                  <td>Professional-level performance, virtuosic pieces, advanced ornamentation</td>
                </tr>
              </tbody>
            </table></div>
            <p >
              <strong>Key factor:</strong> Consistent daily practice (15-30 minutes) dramatically accelerates progress.
              Students who practice daily advance 3-4 times faster than those practicing sporadically.
            </p>
          </div>

          {/* Question 4 */}
          <div id="difficulty" className={styles.section}>
            <h2 >
              Is recorder hard to learn?
            </h2>
            <p >
              <strong>No, the recorder is one of the easiest instruments to start.</strong> Here's why:
            </p>
            <ol >
              <li><strong>Immediate sound:</strong> You can produce your first notes in minutes, unlike instruments that take weeks to make a pleasant sound (violin, oboe, brass instruments).</li>
              <li><strong>Simple fingerings:</strong> Basic notes use straightforward finger patterns that are easy to memorize.</li>
              <li><strong>Affordable start:</strong> Quality beginner instruments cost $20-30, removing financial barriers.</li>
              <li><strong>Quick progress:</strong> Most students play recognizable melodies within 2-3 weeks.</li>
              <li><strong>Portable:</strong> Easy to practice anywhere, anytime.</li>
            </ol>
            <div className={styles.callout}>
              <p >
                <strong>However:</strong> While <em>starting</em> is easy, <em>mastering</em> the recorder requires dedication.
                Advanced baroque ornamentation, virtuosic technique, and professional-level performance take years of practice -
                just like any serious instrument.
              </p>
            </div>
          </div>

          {/* Question 5 */}
          <div id="adults" className={styles.section}>
            <h2 >
              Can adults learn recorder?
            </h2>
            <p >
              <strong>Absolutely! Adults often learn recorder faster than children.</strong> Here's why the recorder is perfect for adult learners:
            </p>
            <ul >
              <li><strong>Better focus:</strong> Adults can concentrate for longer periods and practice more efficiently.</li>
              <li><strong>Faster comprehension:</strong> Music theory and concepts click more quickly for adult learners.</li>
              <li><strong>Quick satisfaction:</strong> Many adults play recognizable songs within their first month.</li>
              <li><strong>Beautiful repertoire:</strong> Baroque and Renaissance music offers sophisticated, rewarding pieces.</li>
              <li><strong>Low pressure:</strong> Learn at your own pace without performance anxiety.</li>
              <li><strong>Brain benefits:</strong> Learning music as an adult improves memory, coordination, and cognitive function.</li>
            </ul>
            <p >
              Many of my students are adults in their 40s, 50s, 60s, and beyond who are discovering music for the first time
              or returning after decades away. It's never too late to start!
            </p>
          </div>

          {/* Question 6 */}
          <div id="read-music" className={styles.section}>
            <h2 >
              Do I need to read music to learn recorder?
            </h2>
            <p >
              <strong>No prior music reading required!</strong> Recorder lessons teach music reading alongside playing technique.
            </p>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Timeline</th>
                  <th>Reading Level</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Week 1-2</td>
                  <td>Finger charts, note names (B, A, G)</td>
                </tr>
                <tr>
                  <td>Month 1-2</td>
                  <td>Simple staff notation, basic rhythms</td>
                </tr>
                <tr>
                  <td>Month 3-6</td>
                  <td>Standard notation, all notes, rhythm variations</td>
                </tr>
                <tr>
                  <td>6+ months</td>
                  <td>Fluent sight-reading, dynamics, articulation</td>
                </tr>
              </tbody>
            </table></div>
            <p >
              Learning to read music <em>while</em> learning recorder is actually easier than learning notation separately.
              You immediately apply what you learn, making it stick faster.
            </p>
          </div>

          {/* Question 7 */}
          <div id="age" className={styles.section}>
            <h2 >
              What age should you start recorder lessons?
            </h2>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Age Range</th>
                  <th>Recommended?</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Under 7</td>
                  <td>Usually too young</td>
                  <td>Hand coordination and attention span still developing</td>
                </tr>
                <tr>
                  <td>7-8</td>
                  <td>Possible</td>
                  <td>Depends on individual child's maturity and interest</td>
                </tr>
                <tr>
                  <td><strong>8-17</strong></td>
                  <td><strong>Ideal</strong></td>
                  <td>Good coordination, focus, follows instructions well</td>
                </tr>
                <tr>
                  <td><strong>18+</strong></td>
                  <td><strong>Excellent</strong></td>
                  <td>Adults learn efficiently, never too late to start!</td>
                </tr>
              </tbody>
            </table></div>
            <div className={styles.callout}>
              <p >
                <strong>Bottom line:</strong> Age 8+ is ideal for children. Adults can start at any age -
                I have students in their 60s and 70s who are thriving!
              </p>
            </div>
          </div>

          {/* Question 8 */}
          <div id="online" className={styles.section}>
            <h2 >
              Are online recorder lessons effective?
            </h2>
            <p >
              <strong>Yes! Online recorder lessons are highly effective - often more so than in-person.</strong> Here's why:
            </p>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Advantage</th>
                  <th>Why It Works</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Clear fingering view</td>
                  <td>Camera angle shows fingers up close, clearer than in-person</td>
                </tr>
                <tr>
                  <td>Session recording</td>
                  <td>Review lessons anytime for perfect practice reference</td>
                </tr>
                <tr>
                  <td>Scheduling flexibility</td>
                  <td>No commute, easier to fit into busy schedules</td>
                </tr>
                <tr>
                  <td>Access to specialists</td>
                  <td>Learn from expert teachers anywhere in the world</td>
                </tr>
                <tr>
                  <td>Comfortable environment</td>
                  <td>Learn from home, less performance anxiety</td>
                </tr>
                <tr>
                  <td>Digital resources</td>
                  <td>Easy sharing of sheet music, backing tracks, exercises</td>
                </tr>
              </tbody>
            </table></div>
            <p >
              Many students actually <em>prefer</em> online lessons. The sound quality is excellent with modern microphones,
              and the visual clarity often surpasses in-person instruction.
            </p>
          </div>

          {/* Question 9 */}
          <div id="practice" className={styles.section}>
            <h2 >
              How often should I practice recorder?
            </h2>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Level</th>
                  <th>Daily Practice</th>
                  <th>Weekly Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Beginner</td>
                  <td>15-20 minutes</td>
                  <td>1.75-2.3 hours</td>
                </tr>
                <tr>
                  <td>Intermediate</td>
                  <td>20-30 minutes</td>
                  <td>2.3-3.5 hours</td>
                </tr>
                <tr>
                  <td>Advanced</td>
                  <td>30-60 minutes</td>
                  <td>3.5-7 hours</td>
                </tr>
                <tr>
                  <td>Professional</td>
                  <td>1-2+ hours</td>
                  <td>7-14+ hours</td>
                </tr>
              </tbody>
            </table></div>
            <div className={styles.callout}>
              <p >
                <strong>Key Principle:</strong> Consistency beats duration. Daily 15-minute sessions are FAR more effective
                than one weekly 90-minute marathon. Your brain and muscle memory develop through regular, spaced repetition.
              </p>
            </div>
            <p >
              <strong>Practice tips:</strong>
            </p>
            <ul >
              <li>Same time each day builds habit</li>
              <li>Quality over quantity - focused practice beats mindless repetition</li>
              <li>Start slow, increase gradually</li>
              <li>Break practice into sections (technique, pieces, sight-reading)</li>
              <li>Take breaks if frustrated - come back fresh</li>
            </ul>
          </div>

          {/* Question 10 */}
          <div id="styles" className={styles.section}>
            <h2 >
              What styles of music can you play on recorder?
            </h2>
            <p >
              The recorder is surprisingly versatile! Here's what you can play:
            </p>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Music Style</th>
                  <th>Examples</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Baroque</strong></td>
                  <td>Handel sonatas, Bach partita, Telemann fantasias, Vivaldi concerti</td>
                </tr>
                <tr>
                  <td><strong>Renaissance</strong></td>
                  <td>Dance music, consort pieces, van Eyck divisions</td>
                </tr>
                <tr>
                  <td><strong>Folk & Traditional</strong></td>
                  <td>Irish jigs, Scottish reels, English folk songs, American traditional</td>
                </tr>
                <tr>
                  <td><strong>Jazz</strong></td>
                  <td>Standards, improvisation, bebop (with specialized instruction)</td>
                </tr>
                <tr>
                  <td><strong>Latin</strong></td>
                  <td>Bossa nova, samba, tango, son montuno</td>
                </tr>
                <tr>
                  <td><strong>Contemporary Classical</strong></td>
                  <td>20th/21st century compositions, extended techniques</td>
                </tr>
                <tr>
                  <td><strong>Pop Arrangements</strong></td>
                  <td>Movie themes, popular songs adapted for recorder</td>
                </tr>
                <tr>
                  <td><strong>World Music</strong></td>
                  <td>Klezmer, flamenco, Celtic, Asian traditional</td>
                </tr>
              </tbody>
            </table></div>
            <p >
              The recorder's baroque repertoire alone provides a lifetime of beautiful, challenging music.
              But modern players are expanding the instrument's range into jazz, contemporary classical, and popular music.
            </p>
          </div>

          {/* Additional Questions */}
          <div id="equipment" className={styles.section}>
            <h2 >
              What equipment do I need for recorder lessons?
            </h2>
            <div className="table-scroll"><table >
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Cost</th>
                  <th>Required?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Recorder (soprano)</td>
                  <td>$20-100</td>
                  <td>Required</td>
                </tr>
                <tr>
                  <td>Music stand</td>
                  <td>$15-40</td>
                  <td>Recommended</td>
                </tr>
                <tr>
                  <td>Metronome app</td>
                  <td>Free</td>
                  <td>Recommended</td>
                </tr>
                <tr>
                  <td>For online lessons: Computer/tablet with camera</td>
                  <td>N/A</td>
                  <td>Required for online</td>
                </tr>
              </tbody>
            </table></div>
            <p >
              <strong>Total startup cost:</strong> $40-150 for everything you need to begin.
            </p>
          </div>

          <div id="transfer" >
            <h2 >
              Do recorder skills transfer to other instruments?
            </h2>
            <p >
              <strong>Yes! Recorder builds fundamental musical skills that transfer beautifully to other instruments:</strong>
            </p>
            <ul >
              <li><strong>Music reading:</strong> Treble clef reading transfers directly to flute, violin, oboe</li>
              <li><strong>Breath control:</strong> Essential foundation for all wind instruments</li>
              <li><strong>Finger dexterity:</strong> Helps with woodwinds, piano, guitar</li>
              <li><strong>Ear training:</strong> Pitch recognition benefits all instruments</li>
              <li><strong>Music theory:</strong> Applies universally to any instrument</li>
              <li><strong>Rhythm skills:</strong> Transfers to all music-making</li>
            </ul>
            <p >
              Many professional flutists, oboists, and clarinetists started on recorder. It's an excellent foundation instrument
              for children who may want to switch to band instruments later.
            </p>
          </div>

        </div>

        {/* CTA Section */}
        <div className={styles.cta}>
          <h2>Ready to Start Your Recorder Journey?</h2>
          <p>
            Get personalized instruction from professional teacher Tali Rubinstein.
            Book your first lesson today and start making music!
          </p>
          <Link href="/book-bundle" className={styles.button}>
            Book Your First Lesson
          </Link>
        </div>

      </Container>
    </>
  )
}

export async function getStaticProps() {
  return { props: {} }
}

export default FAQ
