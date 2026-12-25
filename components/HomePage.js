import React from "react";
import { Grid, GridColumn, Header } from "semantic-ui-react";
import Head from "next/head";
import Link from "next/link";
import TestimonialCarousel from "./TestimonialCarousel";
import elements from "../utilities/carousel-elements";
import LessonButton from "../components/LessonButton";
import AccessibleEmbed from "../components/AccessibleEmbed";
import { PERSON_ID, ORGANIZATION_ID } from "./StructuredData";
import { testimonials } from "../data/testimonials";
import LessonPaths from "./LessonPaths";
import LessonPricing from "./LessonPricing";
import { serializeJsonLd } from "../lib/jsonld";

const HomePage = () => {
  return (
    <>
      {/* Video Schema for homepage videos */}
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              name: 'Tali Rubinstein Performance Videos',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  item: {
                    '@type': 'VideoObject',
                    name: 'Tali Rubinstein on Nickelodeon - Recorder Performance',
                    description: 'Watch Tali Rubinstein perform recorder on Nickelodeon, showcasing her unique style and incredible technique.',
                    thumbnailUrl: 'https://www.talirecorderlessons.com/img/placeholder-nick.jpg',
                    contentUrl: 'https://www.youtube.com/watch?v=AUeUZdfiuJ0',
                    embedUrl: 'https://www.youtube.com/embed/AUeUZdfiuJ0',
                    uploadDate: '2019-01-01',
                    publisher: {
                      '@id': PERSON_ID,
                      '@type': 'Person',
                      name: 'Tali Rubinstein',
                    },
                  },
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  item: {
                    '@type': 'VideoObject',
                    name: 'Tali Rubinstein ULAB Performance - Recorder',
                    description: 'Tali Rubinstein performs at ULAB, demonstrating recorder versatility in modern music.',
                    thumbnailUrl: 'https://www.talirecorderlessons.com/img/placeholder-ulab.jpg',
                    contentUrl: 'https://www.youtube.com/watch?v=6YTo9RjX6j8',
                    embedUrl: 'https://www.youtube.com/embed/6YTo9RjX6j8',
                    uploadDate: '2019-01-01',
                    publisher: {
                      '@id': PERSON_ID,
                      '@type': 'Person',
                      name: 'Tali Rubinstein',
                    },
                  },
                },
              ],
            }),
          }}
        />
      </Head>
      {/* Student testimonials as Review markup. Real, named and visible in the carousel.
          Deliberately no reviewRating/AggregateRating: no third-party review source exists yet. */}
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              '@context': 'https://schema.org',
              '@graph': testimonials.map((t) => ({
                '@type': 'Review',
                reviewBody: t.quote,
                author: { '@type': 'Person', name: t.author },
                itemReviewed: { '@id': ORGANIZATION_ID },
              })),
            }),
          }}
        />
      </Head>
      <Grid id="main-background">
        <GridColumn className="tablet-display-none" computer={8}></GridColumn>
        <GridColumn tablet={16} computer={8} className="main-about-text">
          <Header as="h1" className="centered-text">
            Online Recorder Lessons with&nbsp;Tali
          </Header>
          <p className="centered-text">
            Private, live Zoom lessons for children and adults, from first notes to advanced playing.
          </p>
          <p className="centered-text">
            Learn Baroque music or explore jazz with <Link href="/about">Tali Rubinstein</Link>, a recorder performer and Berklee graduate.
          </p>
          <LessonButton />
        </GridColumn>
      </Grid>
      <LessonPaths variant="home" />
      <LessonPricing />
      <Grid id="tutorial-videos">
        <Header as="h2" className="main-about-text video-header">
          See Tali in Action
        </Header>
        <GridColumn tablet={16} computer={8}>
          <div className="">
            <AccessibleEmbed
              youtubeId="AUeUZdfiuJ0"
              placeholder="/img/placeholder-nick.jpg"
              title="Tali Rubinstein performing recorder on Nickelodeon"
            />
          </div>
        </GridColumn>
        <GridColumn tablet={16} computer={8}>
          <div className="">
            <AccessibleEmbed
              youtubeId="6YTo9RjX6j8"
              placeholder="/img/placeholder-ulab.jpg"
              title="Tali Rubinstein ULAB recorder performance"
            />
          </div>
        </GridColumn>
      </Grid>
      <Grid centered id="testimonials">
        <div className="testimonial-background-color">
          <Header as="h2" className="main-about-text testimonials-header">
            Testimonials
          </Header>
          <GridColumn className="testimonials-text" computer={12} tablet={16}>
            <TestimonialCarousel elements={elements} duration={9000} />
          </GridColumn>
        </div>
      </Grid>
    </>
  );
};

export default HomePage;
