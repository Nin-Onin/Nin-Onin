// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// The canonical address of the site. When the custom domain is live, set
// PUBLIC_SITE_URL in the Vercel project (for example https://ninoaustria.com).
const site = process.env.PUBLIC_SITE_URL || 'https://oninaustria.vercel.app';

// The dev server injects CSS as inline <style> tags, which the CSP (correctly) blocks, so the
// policy applies to builds only. Production pages always get it.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site,
  output: 'static',
  // Keep ordinary HTML spacing. Astro 7's default ('jsx') drops line breaks next to tags and
  // {values}, which glued words together ("and" + a bold phrase, "Email" + a link).
  compressHTML: true,
  // Static pages, plus two serverless endpoints (/api/inquiry, /api/chat) that opt out of prerendering.
  // staticHeaders sends each page's Content-Security-Policy as a real HTTP header on Vercel.
  adapter: vercel({ staticHeaders: true, maxDuration: 30 }),
  prefetch: false,
  devToolbar: { enabled: false },
  // 301 redirects from the old single-page site.
  redirects: {
    '/index.html': '/',
    '/assets/Austria_Resume.pdf': '/',
  },
  security: {
    csp: isDev
      ? false
      : {
          directives: [
            "default-src 'self'",
            "img-src 'self' data:",
            "font-src 'self'",
            "connect-src 'self' https://cloud.umami.is https://api-gateway.umami.dev",
            'frame-src https://challenges.cloudflare.com',
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
          ],
          scriptDirective: {
            resources: ["'self'", 'https://challenges.cloudflare.com', 'https://cloud.umami.is'],
          },
        },
  },
  env: {
    schema: {
      // Public, baked into the static pages at build time.
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_UMAMI_WEBSITE_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      // Server-only secrets, read at request time from the Vercel project settings.
      ANTHROPIC_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CHAT_MODEL: envField.string({ context: 'server', access: 'secret', optional: true }),
      CHAT_EFFORT: envField.enum({ values: ['low', 'medium', 'high'], context: 'server', access: 'secret', optional: true }),
      CHAT_ENABLED: envField.boolean({ context: 'server', access: 'secret', optional: true }),
      CHAT_MONTHLY_CAP_USD: envField.number({ context: 'server', access: 'secret', optional: true }),
      CHAT_ALERT_AT_USD: envField.number({ context: 'server', access: 'secret', optional: true }),
      CHAT_SESSION_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      LEAD_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      NOTION_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      NOTION_DATABASE_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      UPSTASH_REDIS_REST_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      UPSTASH_REDIS_REST_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
