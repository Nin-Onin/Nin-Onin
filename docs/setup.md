# Setup, launch and upkeep

## Run it on your computer

1. Install Node.js 24 or later.
2. `npm ci`
3. Copy `.env.example` to `.env` and fill in what you have. Everything is optional locally: without keys the form logs inquiries to the terminal and the assistant shows its offline message.
4. `npm run dev`, then open http://localhost:4321.

Before you push, `npm run verify` runs the same checks as CI: type-check, lint, build (which fails on [CONFIRM], [PROVIDE], TODO or lorem text), links, accessibility (axe), and background contrast. `npm run test:lighthouse` runs the Lighthouse budgets.

## Deploy on Vercel

The project already deploys from GitHub. After you push this version:

1. **Settings → General:** Framework Preset **Astro** (Vercel detects it), Build Command `npm run build`, Output Directory left empty (the Astro adapter writes `.vercel/output`), Node.js **24.x**, Root Directory the repository root.
2. **Plan:** the free Hobby plan, your choice (see `docs/decisions.md`, decision 22).
3. **Environment variables** (Production and Preview), from `.env.example`:

| Variable | Where it comes from |
|---|---|
| `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare dashboard → Turnstile → Add widget. Hostnames: oninaustria.vercel.app, your domain, localhost. |
| `RESEND_API_KEY` | resend.com → API Keys. |
| `MAIL_FROM` | After you verify your domain in Resend, for example `Niño Austria <hello@ninoaustria.com>`. Until then leave it empty: leads still reach you, but visitors get no automatic reply. |
| `LEAD_TO` | Optional. Defaults to the contact email in `src/data/site.ts`. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Vercel → Storage / Marketplace → Upstash Redis (free) → Connect to project. It may add them as `KV_REST_API_URL` and `KV_REST_API_TOKEN`; both work. Without it, rate limits and the spend cap only hold per server instance. |
| `ANTHROPIC_API_KEY` | console.anthropic.com → create a workspace just for the website → set its monthly spend limit if your Console offers one → create an API key there. |
| `CHAT_ENABLED` | The kill switch. Set to `false` and redeploy to turn the assistant off. |
| `CHAT_MONTHLY_CAP_USD`, `CHAT_ALERT_AT_USD` | Default 5 and 4. |
| `NOTION_TOKEN`, `NOTION_DATABASE_ID` | Optional, below. |
| `PUBLIC_UMAMI_WEBSITE_ID` | cloud.umami.is → Add website. |
| `PUBLIC_SITE_URL` | Only once your domain is live. |

Public variables (`PUBLIC_…`) are built into the pages, so redeploy after changing them.

4. **Check it:** open `/api/health`. It lists which services are configured (true or false), never their values.

## The Notion lead board (optional)

1. notion.so/my-integrations → New integration (internal) → copy the token.
2. Create a database with exactly these properties: **Name** (title), **Email** (email), **Type** (select), **Budget** (select), **Deadline** (text), **For** (text), **Notes** (text), **Status** (select: New, Replied, Quoted, Deposit paid, In progress, Done), **Received** (date).
3. Share the database with the integration, and copy the database ID from its link.

If Notion is down or misconfigured, the inquiry email still goes out.

## Your own domain (when you buy it)

1. Buy ninoaustria.com at Cloudflare Registrar, with auto-renew and 2FA on.
2. Vercel → Project → Domains → add it. At Cloudflare DNS, add the records Vercel shows, as **DNS only** (grey cloud).
3. In Vercel, make oninaustria.vercel.app redirect to the new domain, set `PUBLIC_SITE_URL`, and redeploy.
4. Email: Cloudflare Email Routing for hello@ → your Gmail. Verify the domain in Resend: its DKIM and SPF records go on a `send.` subdomain. Add DMARC at `p=none` and move to `quarantine` after two clean weeks. Then set `MAIL_FROM`, and in Gmail "Send mail as" hello@ through Resend's SMTP.
5. Google Search Console: verify the domain, submit `/sitemap.xml`, and run a Change of Address from the old vercel.app property.
6. Update `email` in `src/data/site.ts` to hello@ your domain.

## Launch checklist

- [ ] Environment variables set; `/api/health` shows mail, turnstile, store and chat as configured.
- [ ] Send a test inquiry: check the email to you, the automatic reply and the Notion card.
- [ ] Run `npm run test:chat` once against the deployed site (`BASE_URL=https://…`). It makes about 10 short paid API calls (about US$0.01).
- [ ] Have a professional review the Privacy and Terms pages.
- [ ] Vanguard CKC: ask the school for written permission to name it, or keep it anonymous. Replace its cover with demo-data captures when you have them.
- [ ] PageSpeed Insights (mobile) on the live URL: 90+ in all four categories.
- [ ] The 5-second test with 5 people: can they say who you help, what they get and what to do next?
- [ ] Umami: check that cta_click, form_submit, chat_open and chat_handoff arrive. After 30 days, set targets.
- [ ] Uptime monitoring on `/` and `/api/health` (check that the free plan you choose allows business use).

## Everyday changes

- **Prices, packages, payment terms, steps:** `src/data/offer.ts`.
- **Projects and case studies:** `src/data/projects.ts`, images in `src/assets/projects/`.
- **Certificates:** `src/data/certificates.ts`, images in `src/assets/certs/`.
- **Contact details and hours:** `src/data/site.ts`.
- **FAQ:** `src/data/faq.ts`.

The assistant's knowledge is generated from these same files on every build, so it never disagrees with the pages.
