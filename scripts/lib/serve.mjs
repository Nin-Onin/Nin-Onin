// A tiny static server for the built site, used by the link, accessibility and background tests.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

export const STATIC_ROOT = '.vercel/output/static';

/** Resolves a URL path to a built file, the way Vercel serves directory indexes. */
export async function resolveFile(pathname, root = STATIC_ROOT) {
  const base = resolve(root);
  for (const candidate of [pathname, join(pathname, 'index.html'), `${pathname}.html`]) {
    const file = resolve(base, `.${sep}${normalize(candidate)}`);
    if (!file.startsWith(base)) continue;
    try {
      if ((await stat(file)).isFile()) return file;
    } catch {
      /* try the next candidate */
    }
  }
  return null;
}

/** Header and redirect routes from Vercel's Build Output config, so local tests see the real CSP. */
async function vercelRoutes() {
  try {
    const config = JSON.parse(await readFile('.vercel/output/config.json', 'utf8'));
    return (config.routes ?? [])
      .filter((r) => r.src && r.headers && !r.dest)
      .map((r) => ({ re: new RegExp(`^${r.src.replace(/^\^/, '').replace(/\$$/, '')}$`), headers: r.headers, status: r.status }));
  } catch {
    return [];
  }
}

/** `extra` maps test-only URL paths to local files (served from the same origin, so the CSP allows them). */
export async function serve(root = STATIC_ROOT, extra = {}) {
  const routes = await vercelRoutes();
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url ?? '/', 'http://localhost');
    for (const r of routes) {
      if (!r.re.test(pathname)) continue;
      if (r.status && r.headers.Location) {
        res.writeHead(r.status, { location: r.headers.Location });
        res.end();
        return;
      }
      for (const [k, v] of Object.entries(r.headers)) res.setHeader(k, v);
    }
    if (extra[pathname]) {
      res.writeHead(200, { 'content-type': TYPES['.js'] });
      res.end(await readFile(extra[pathname]));
      return;
    }
    if (pathname.startsWith('/api/')) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end('{"error":"unavailable"}');
      return;
    }
    const file = await resolveFile(decodeURIComponent(pathname), root);
    if (file) {
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(await readFile(file));
    } else {
      res.writeHead(404, { 'content-type': TYPES['.html'] });
      res.end(await readFile(join(root, '404.html')));
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) };
}

/** Launches the system Chrome (or Edge) through playwright-core: no browser download needed. */
export async function launch() {
  const { chromium } = await import('playwright-core');
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel });
    } catch {
      /* try the next browser */
    }
  }
  throw new Error('No Chrome or Edge found. Install Google Chrome to run this test.');
}

export const PAGES = ['/', '/works/phytoscan', '/works/vanguard-ckc', '/works/gymgenius', '/privacy', '/terms', '/404'];
