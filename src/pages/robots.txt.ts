import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://oninaustria.vercel.app');
  return new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', base).href}\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
