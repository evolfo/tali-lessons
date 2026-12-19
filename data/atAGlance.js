// "At a glance" fact boxes shown near the top of lesson pages and tools.
//
// REVIEWED_ON is the date someone last checked every fact below against the live
// site (prices against lib/pricing.js / checkout, ages and formats against the page
// text). Change it only after actually re-checking, never to make a page look fresh.
export const REVIEWED_ON = '2026-12-19';

// Plain facts, no marketing. Price and length facts are filled in from lib/pricing.js
// by components/AtAGlance.js so they cannot drift from checkout.
export const lessonFacts = {
  beginner: [
    ['Who it is for', 'Complete beginners and elementary players; no music reading required'],
    ['Format', 'Live one-to-one video lessons over Zoom'],
    ['Instrument', 'Soprano (descant) recorder is the usual first instrument'],
  ],
  kids: [
    ['Who it is for', 'Children, typically starting at age 8 or older'],
    ['Format', 'Live one-to-one video lessons over Zoom; a parent nearby helps at first for ages 8 to 10'],
    ['Instrument', 'Student recorder; Tali recommends one by age and hand size'],
  ],
  baroque: [
    ['Who it is for', 'Intermediate to advanced players who can play scales fluently and read music'],
    ['Format', 'Live one-to-one video lessons over Zoom'],
    ['Repertoire', 'Handel, Telemann, Bach, Vivaldi, ornamentation and historically informed technique'],
  ],
  advanced: [
    ['Who it is for', 'Conservatory students, professional musicians and intermediate players moving up'],
    ['Format', 'Live one-to-one video lessons over Zoom'],
    ['Focus', 'Virtuosic technique, jazz improvisation, repertoire and performance preparation'],
  ],
};

export const toolFacts = {
  fingeringChart: [
    ['Cost', 'Free, no sign-up'],
    ['Instruments', 'Soprano and alto recorder'],
    ['Fingering system', 'Baroque (English)'],
    ['Range', 'Low C up to the highest D, in two octaves'],
    ['Format', 'On-screen chart you can print'],
  ],
};
