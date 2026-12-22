import React from 'react'

import '../styles/lato.css'
import '../styles/App.scss'
// Semantic UI styles for the header, footer and Semantic components: reset + site + button,
// card, container, grid, header, image, label, list, menu, segment, with every rule the
// code cannot use removed (258 KB -> ~86 KB). Generated: `npm run build:semantic`.
// The cart modal, loader and message styles load with the components that use them.
import '../styles/semantic-lite.css'

import Script from 'next/script'
import Head from 'next/head'
import { SITE_URL, markdownPathFor } from '../lib/pageMeta'
import { useRouter } from 'next/router'
import { DefaultSeo } from "next-seo"
import nextSeoConfig from '../next-seo.config'
import { CartProvider } from '../contexts/CartContext'
import { CartModalProvider } from '../contexts/CartModalContext'
import { WebSiteSchema, PageModifiedSchema } from '../components/StructuredData'

import MainHeader from '../templates/MainHeader'
import Footer from '../templates/Footer'

// Google Analytics 4. Set NEXT_PUBLIC_GA_MEASUREMENT_ID (e.g. G-ABC123XYZ4) in the
// hosting environment to enable it; with no ID nothing is loaded. GA4's enhanced
// measurement records client-side route changes automatically. See docs/analytics.md.
const GA_ID = /^G-[A-Z0-9]{6,}$/.test(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '')
  ? process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  : null

export default function App({ Component, pageProps }) {
   const router = useRouter()
   // The 404 page renders under whatever URL was requested, so go by the route name for it.
   const markdownPath = router.pathname === '/404' || router.pathname === '/_error' ? null : markdownPathFor(router.asPath)
   return (
     <>
     {GA_ID && (
       <>
         <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
         <Script id="ga4-init" strategy="lazyOnload">
           {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
         </Script>
       </>
     )}
     <CartProvider>
       <CartModalProvider>
         <div id="app">
             <MainHeader />
             <DefaultSeo {...nextSeoConfig} />
             {markdownPath && (
               <Head>
                 <link key="markdown" rel="alternate" type="text/markdown" href={SITE_URL + markdownPath} />
               </Head>
             )}
             <WebSiteSchema />
             <PageModifiedSchema path={router.asPath} />
             <main id="main" className="big-container">
                <Component {...pageProps} />
             </main>
             <Footer />
         </div>
       </CartModalProvider>
     </CartProvider>
     </>
   )
}