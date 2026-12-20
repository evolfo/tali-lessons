# Google Business Profile: setup checklist

A Business Profile can only be created and verified by the account owner (Google asks for a
video or phone verification), so this is a copy-and-paste checklist, not something code can do.
Everything below comes from the site's own data so the profile matches the pages.

## Why bother
Google shows a Business Profile panel for searches on the business name, and it feeds "recorder
lessons online" / "recorder teacher" results and AI answers that cite Google's business data.
An online teacher qualifies as a **service-area business** (no public street address).

## Create it
1. https://business.google.com -> "Add your business" -> name: `Tali Recorder Lessons`
2. Type: **Service-area business** (hide the street address; add the home address privately for
   verification only). Service area: United States, or "Worldwide" if Google allows it for the
   chosen category; otherwise list the main states/countries students come from.
3. Primary category: **Music instructor**. Additional: **Music school**, **Musician**
   (only add ones that apply; do not add "Recorder maker" or retail categories).
4. Website: `https://www.talirecorderlessons.com` (use the www canonical).
5. Phone: optional; the site's public contact is the form and `info@talirecorder.com`.
6. Hours: "By appointment" (lessons are booked online).

## Description (750 characters max; this is 493)
> Online recorder lessons for adults and children with Tali Rubinstein, a professional recorder
> player, composer and educator and Berklee College of Music graduate. Live one-to-one video
> lessons over Zoom, 45 or 60 minutes, for complete beginners through conservatory level:
> technique, tone, breathing, articulation, music reading, Baroque repertoire and jazz
> improvisation. Book a single lesson or save with a package. Free recorder fingering chart,
> glossary and video tutorials on the website.

## Services (prices come from `data/products.js`; update both together)
| Service | Description | Price |
|---|---|---|
| 45 minute lesson | Live one-to-one recorder lesson over Zoom | $95 |
| 60 minute lesson | Live one-to-one recorder lesson over Zoom | $105 |
| 5 x 60 minute lessons | Lesson package | $498.75 |
| 10 x 60 minute lessons | Lesson package | $976.50 |
| 20 x 60 minute lessons | Lesson package | $1,890 |

## Links and attributes
- Appointment link: `https://www.talirecorderlessons.com/book-lesson`
- Add the product/service pages as "Products": beginner, kids, Baroque and advanced lesson pages.
- Attributes: "Online classes", "Online appointments". Photos: Tali teaching (not the generated
  social cards), 5+ photos; logo from `public/img/logo.png`.

## After it is verified
1. Add the profile's `https://g.page/...` or Maps URL to `profiles` in `data/site.js` (it feeds
   `llms.txt`, `ai-info.json`) and to `sameAs` in `components/StructuredData.js`.
2. Ask a few current students for Google reviews (a direct review link is under "Ask for
   reviews"). Only then consider `AggregateRating` markup, from real Google reviews, never invented.
3. Post a Google "update" when a new blog post or lesson option goes live (optional).
4. Keep name, website and description identical to the site; inconsistent details hurt.

## Do not
- Do not buy or exchange reviews, and do not use a keyword-stuffed name such as "Best Recorder
  Lessons Online" (Google suspends profiles for it).
- Do not list a physical address that is not a place students can visit.
