import React from "react"
import { NextSeo } from 'next-seo';
import { seoTitle } from '../lib/seoTitle'
import StoreContent from '../components/StoreContent'
import { ServiceSchema, BreadcrumbSchema } from '../components/StructuredData';
import { ogImages } from '../lib/pageMeta'

// This class is for the Ecwid bundles
class BookBundle extends React.Component {
  render() {
    return (
      <>
        <NextSeo
          {...seoTitle("Recorder Lesson Bundles & Sheet Music")}
          description="Book online recorder lessons with Tali Rubinstein. Individual lessons and discounted packages available. Also browse original sheet music compositions."
          canonical="https://www.talirecorderlessons.com/book-bundle"
          openGraph={{
            url: 'https://www.talirecorderlessons.com/book-bundle',
            title: 'Book Online Recorder Lessons & Sheet Music',
            description: 'Individual lessons starting at $95. Package discounts up to 10% off. Original sheet music by Tali Rubinstein.',
            images: ogImages('book-bundle', 'Book Recorder Lessons with Tali Rubinstein'),
          }}
        />
        <ServiceSchema />
        <BreadcrumbSchema items={[
          { name: 'Home', url: '/' },
          { name: 'Book Lessons & Sheet Music', url: '/book-bundle' }
        ]} />
        <StoreContent />
      </>
    );
  }
}

export async function getStaticProps() {
  return { props: {} }
}

export default BookBundle;