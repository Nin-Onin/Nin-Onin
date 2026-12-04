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
