# Approved decisions

Approved on 4 December 2026 from the [plan](plan/index.html). Every decision stands as recommended there, except number 22 (hosting), which you changed.

| No. | Decision | Approved |
|---|---|---|
| 1 | Hero headline | "I help small businesses and students get custom software, built end to end." |
| 2 | Progress line | A 2px yellow line slides under the active link as you scroll or click, in the header and the footer; the active link also turns bold. |
| 3 | Contact section | The reference layout (two columns, numbered questions, form card) on the normal page background; no yellow band. |
| 4 | "From" prices | Portfolio ₱5,000 · Business website ₱30,000 · Custom software ₱50,000 · Capstone or thesis ₱25,000. |
| 5 | Budget options | Under ₱10,000 · ₱10,000 to ₱30,000 · ₱30,000 to ₱50,000 · ₱50,000 and above · Not sure yet. |
| 6 | Fees | Minimum project fee ₱2,000; rush delivery (deadline under 2 weeks) +25%. |
| 7 | Currency | ₱ on the site; US dollar quotes for clients abroad. |
| 8 | Payment terms | Under ₱30,000: 50/50. ₱30,000 and up: 40/30/30. Two revision rounds per milestone. Work pauses when a payment is 7 days late. Ownership on final payment, portfolio rights kept. 30 days of bug fixes. Everything built so far if I can't finish. GCash, Maya, bank transfer; Wise or PayPal abroad. |
| 9 | Featured case studies | PhytoScan, Vanguard CKC, GymGenius. No "Learning projects" group. |
| 10 | Vanguard CKC client | Shown as "a private high school" with its name and crest blurred until it gives written permission. Demo data only. |
| 11 | Project images | Real captures in one consistent frame. |
| 12 | Phone number and résumé | Left off the site. |
| 13 | Logo | The N/A monogram, redrawn as SVG on a dark tile. |
| 14 | Where leads go | An email to you, plus a Notion board (New → Replied → Quoted → Deposit paid → In progress → Done). |
| 15 | Domain | ninoaustria.com at Cloudflare Registrar, when you buy it. |
| 16 | Branded email | hello@ your domain through Cloudflare Email Routing and Resend; Gmail until then, stored once in `src/data/site.ts`. |
| 17 | Assistant budget | US$5 a month, alert at US$4, automatic switch-off at the cap. |
| 18 | Chat transcripts | Not stored. Only counts of chats opened and hand-offs. |
| 19 | Keeping inquiries | 24 months, then deleted; sooner on request. |
| 20 | Governing law | Philippine law; good-faith discussion first, then the courts of Cavite. |
| 21 | Certificates | Titles, issuers and dates as printed. Where a certificate prints no date (AI Fluency, QNLP), your listed date is used. |
| 22 | Hosting | **Changed by you: stay on Vercel, on the free Hobby plan.** See below. |
| 23 | Reference-video extras | Eased light, bubbles drifting toward it, warm headline tint in dark mode; no white-hot glow behind text; warm light instead of blue-white. |
| 24 | Assistant launcher | Your photo with an "AI" tag (no "online" dot); the prompt types once, in about a second. |

## Changes after approval (5 December 2026)

- **Header:** "Connect Me" removed. The theme toggle is a round button: a sun in dark mode, a moon in light mode.
- **Hero, left column:** the supporting line is smaller (17px on desktop, 16px on phones, the minimum for body text) and uses the colour that 80% opacity gives. It's a solid colour, so it never blends into bright bubbles. "80% transparency" was read as 80% opacity: at 20% opacity the line would fall to about 1.6:1 contrast.
- **Hero, right column:** the profile photo is gone. In its place: "Hi, I'm Niño", then "Freelance" followed by "Software Developer" and "AI/Machine Learning Engineer" typing in turn, then "See my work". On phones this block sits right after the supporting line, so the button stays on the first screen at 360×640.
- **Pause control:** the typing loops for more than 5 seconds, so WCAG 2.2.2 requires a way to stop it. The footer button is now "Pause animations" and stops both the typing and the background. Visitors who prefer reduced motion see both titles, still. Screen readers hear "Freelance Software Developer and AI/Machine Learning Engineer" once.

## Further changes (5 December 2026)

- **Line:** a thin separator sits below the supporting line, above the ✓ list.
- **Greeting card:** "Hi, I'm Niño", then "Freelance" with the titles typing underneath, Philippines and UTC +8 (Asia/Manila), a divider and the button. On desktop it sits to the right of the headline; on phones it follows the line. The thin gold line on its top edge shows in dark mode only, since thin yellow lines are ruled out on light backgrounds.
- **Button:** "Let's talk" replaces "See my work" and goes to Contact.
- **Fixed:** in-page links (header, footer, buttons, `/#contact`) landed far from their sections. The cause was a rendering shortcut (`content-visibility`) added for speed; it has been removed.

## Greeting card redesign (5 December 2026)

- **One line:** "Freelance" and the typed title now always share one line. Where the card is narrow (most phones), the second title types as "AI/ML Engineer", because "AI/Machine Learning Engineer" would only fit at about 15px there.
- **Yellow title:** yellow text on the dark card. In light mode it's dark text on a yellow highlight, since yellow text is ruled out on light backgrounds.
- **Bigger type:** greeting up to 44px on desktop (30px on phones), title about 22–24px (19px on a 360px phone), location row 18px (16px on phones).
- **Structure:** greeting, title, then Location and Time zone as two labelled columns (two compact rows on phones), a divider and a full-width "Let's talk" button (compact on phones, so the assistant button doesn't cover it). On desktop the card runs from the headline down to the divider line; two columns start at 1000px.
- With animations turned off, both titles show on two still lines.

## Home sections redesign (5 December 2026)

- **Smaller greeting card.** Same content and order, smaller type: greeting up to 36px, title up to 20px, location row 16px, 24px padding. On desktop the card is at most 440px wide and sits centred beside the headline instead of stretching down to the line; on tablets it's at most 480px.
- **Recent work removed** from the home page. The three projects are still on the Works section and their case-study pages.
- **How I work** follows your example: four cards, each with a numbered yellow circle on top, the title and a short description. On wide screens a thin line joins the numbers, showing in the gaps between cards. Two columns on tablets, one on phones.
- **Packages and prices** follows your example: an uppercase audience label above each title, the description, then a divider and a footer row with the timeline, the price ("and up") and the "Ask about this package" button. On narrow cards the button moves under the price.
- **Business website is highlighted** with an accent border, as in the example. It's emphasis only; the page doesn't call it "most popular", since there's no data for that.
- **Light mode:** the audience labels and the highlight border use a dark amber (#8a5a00, 5.9:1 on white) instead of yellow, which stays off text and thin lines on light backgrounds.

## Business website highlight removed (5 December 2026)

At your request the accent border on the Business website card is gone, so all four package cards look the same. This replaces the "Business website is highlighted" point above.

## Updated prices; payment terms box removed (5 December 2026)

These replace decisions 4 and 6 in the table above.

| Package | Price | Timeline |
|---|---|---|
| Personal portfolio website | ₱3,000 and up | 1 to 3 weeks |
| Business website | ₱35,000 and up | 1 to 2 months |
| Custom software | Negotiable based on requirements | Custom scope |
| Capstone and thesis systems | ₱25,000 and up | 1 month and up |

- **Minimum project fee:** ₱3,000.
- **Rush delivery:** the +25% figure is gone. The line under the packages reads as you wrote it. The Terms page and the assistant say any rush fee is set in the written quote.
- **Custom software** no longer publishes a starting price anywhere, including the assistant and the search-engine data.
- **Payment terms box removed** from the home page. The terms themselves are unchanged: the deposit, revision and ownership answers stay in the home page FAQ, the Terms page (linked in the footer) keeps its payment sections, and the assistant still knows them. This relaxes decision 8's presentation, not its content.

## About section redesign (5 December 2026)

Follows your about_reference.png.

- **Profile card:** your formal portrait, your name, "Cavite, Philippines", and links to GitHub, LinkedIn, Facebook and email. The reference shows Instagram, but the project has no Instagram link, so Facebook takes its place until you give one.
- **Photos:** the graduation photo switcher is gone. The two graduation photos stay in `src/assets/people/`.
- **Bio:** the heading shows as ABOUT ME and the text is your new wording. "Software Development" and "AI/Machine Learning" are bold and yellow; in light mode they're dark text on a yellow highlight, since yellow text is ruled out on light backgrounds. The thesis sentence with the 98.13% figure left the bio; the figure stays on the PhytoScan work card and case study.
- **Education:** a card with your VSU logo, degree, place, graduation date and the DICT exam badge.
- **Tech stack:** removed from the page. The assistant still knows it. Certifications are unchanged.
- **Spacing fix:** Astro's default setting dropped spaces at line breaks, so words ran together ("and" into "AI/Machine Learning", "Email" into the address on the Privacy page). `compressHTML: true` in `astro.config.mjs` keeps normal spacing.

## Header and hero changes (5 December 2026)

- **Header:** only the logo; the name is still read out by screen readers. The footer keeps the name.
- **Headline font:** Bricolage Grotesque (large display cut, bold), matching font_style_references.png. It's self-hosted (22 KB, open licence in `public/fonts/`). "custom software" is picked out in yellow, like the coloured word in the reference; in light mode it's a yellow highlight behind dark text.
- **Greeting card removed.** In its place, without a box: a short yellow line with "HI, I'M NIÑO", then "A freelance", the typed title in yellow and the "Let's talk" button. Location and time zone left the hero; they're still in About and Contact.
- **Titles:** on their own line, so "AI/Machine Learning Engineer" now fits in full on phones too.

## About redesign with outdoor photo; hero nudge (5 December 2026)

Follows your mock-up (based on reference.png) and font_reference.png.

- **Home:** the greeting block sits a little further right on desktop.
- **Photo:** your new outdoor photo (copied to `src/assets/people/outdoor.jpg`; it carries no location data).
- **Heading:** a yellow "ABOUT ME" label, then "Curious like a Researcher, reliable like an Engineer." in Bricolage Grotesque medium, with "Researcher" and "Engineer" in yellow (a yellow highlight in light mode). Capitals follow your written text; your mock-up image showed them lowercase.
- **Bio:** plain text, no bold or yellow words.
- **No "Let's connect" badge or resume button.**
- **Level with the photo:** from 720px up, the type scales with the page and the photo takes the text's height, so they start and end together.
- **Profile card removed** (name, location, social icons), as in the mock-up. Social links remain in Contact.
- **Education** is now one band under the photo and text. Certifications are unchanged.
- The label uses a darker amber in light mode, so it stays readable when bubbles pass behind it.

## About: smaller bio, school on one row (5 December 2026)

- **Bio:** smaller (about 17px on a desktop screen, 15px on phones).
- **Education:** replaces the wide card with one row under a thin line, following your example: VSU logo and "Visayas State University", then the location and "July 2026". No card and no visible title; screen readers still hear "Education".
- **Level with the photo:** the row ends at the bottom of the photo. The degree and the DICT badge left this section; the DICT certificate is still in Certifications.

## What staying on Vercel changes

- **Plan.** You chose to stay on the free Hobby plan (4 December 2026). For the record, Vercel describes Hobby as for personal, non-commercial use and offers Pro (US$20 a month) for commercial sites. The code works the same on either plan.
- **Architecture.** The site is static Astro pages on Vercel's CDN. The project form and the assistant are two Vercel Functions (`/api/inquiry`, `/api/chat`). Rate limits and the assistant's spend cap use Upstash Redis (free tier, through the Vercel Marketplace). Turnstile, Resend, Notion and Umami are unchanged.
- **Security headers.** Each page's Content-Security-Policy is sent by the Astro Vercel adapter. HSTS, nosniff, Referrer-Policy, Permissions-Policy and framing protection are added to Vercel's routing config after every build (`scripts/postbuild.mjs`).
- **Old URLs.** The new site replaces the old one at oninaustria.vercel.app. `/index.html` and the old résumé link redirect (301) to the home page.

## Facts corrected while building

- **GymGenius uses Microsoft SQL Server Express**, not SQLite: its code connects through `System.Data.SqlClient` to `SQLEXPRESS`. The site says SQL Server. Your résumé still says SQLite.
- **islakonek's "Blaze" tag is Blade**, Laravel's template engine, per the project's README.
- **The PhytoScan dataset has 4,020 images** (per its README); the résumé rounds it to 4,000.
- **Two PhytoScan paper links exist**: the repo README links one Google Drive file, your old site another. The site keeps the old site's link. Check which is current.
- **The ML 101 verification link is dead**: truecertificates.com is now a domain-for-sale page, so the site shows no Verify link.

## Privacy fixes made while building

- The islakonek **Contacts** screenshot in your public GitHub repo shows four people's names, ages and phone numbers, including your own. The site uses the Islands screenshot instead. Consider removing the Contacts image from the repo.
- The DICT letter's staff contact (name and email) is covered with a visible "removed for privacy" bar.
- The Vanguard CKC cover has the school's name and crest pixelated, as well as a guardian name line.
