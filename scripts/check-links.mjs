// Checks every internal link, image and #fragment in the built site. Pass --external to also check outside links.
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { resolveFile, STATIC_ROOT } from './lib/serve.mjs';

const external = process.argv.includes('--external');
const REDIRECTS = new Set(['/index.html', '/assets/Austria_Resume.pdf']);

async function* html(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* html(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

const ids = new Map();
const idsOf = async (file) => {
  if (!ids.has(file)) {
    const text = await readFile(file, 'utf8');
    ids.set(file, new Set([...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return ids.get(file);
};

const problems = [];
const outside = new Set();
let checked = 0;

for await (const file of html(STATIC_ROOT)) {
  const page = '/' + relative(STATIC_ROOT, file).replace(/\\/g, '/').replace(/index\.html$/, '').replace(/\.html$/, '');
  const text = await readFile(file, 'utf8');
  const refs = [
    ...[...text.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]),
    ...[...text.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0])),
  ];
  for (const raw of refs) {
    const ref = raw.replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|data:|javascript:)/.test(ref)) continue;
    if (/^https?:\/\//.test(ref)) {
      if (!/^https?:\/\/(oninaustria\.vercel\.app|ninoaustria\.com)/.test(ref)) outside.add(ref);
      continue;
    }
    checked++;
    const url = new URL(ref, `http://site${page}`);
    if (REDIRECTS.has(url.pathname)) continue;
    const target = url.pathname.startsWith('/api/') ? 'api' : await resolveFile(decodeURIComponent(url.pathname));
    if (!target) {
      problems.push(`${page}: broken link ${ref}`);
      continue;
    }
    if (url.hash && target !== 'api' && target.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!(await idsOf(target)).has(id)) problems.push(`${page}: missing #${id} in ${url.pathname}`);
    }
  }
}

if (external) {
  for (const ref of outside) {
    try {
      const res = await fetch(ref, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10000) });
      if (res.status >= 400 && res.status !== 405 && res.status !== 403 && res.status !== 999) problems.push(`external ${res.status}: ${ref}`);
    } catch (err) {
      problems.push(`external unreachable: ${ref} (${err.message})`);
    }
  }
}

console.log(`links: ${checked} internal references checked, ${outside.size} outside links ${external ? 'checked' : 'skipped (use --external)'}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('links: all good');
