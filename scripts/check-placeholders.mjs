// Fails production builds if any page still contains [CONFIRM], [PROVIDE], TODO or lorem text.
// Locally it only warns; pass --strict, or run in CI or a Vercel production build, to fail.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = '.vercel/output/static';
const PATTERN = /\[(CONFIRM|PROVIDE)\]|\bTODO\b|lorem ipsum/i;
const strict = process.argv.includes('--strict') || Boolean(process.env.CI) || process.env.VERCEL_ENV === 'production';

async function* html(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* html(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

const hits = [];
for await (const file of html(ROOT)) {
  const text = (await readFile(file, 'utf8')).replace(/<script[\s\S]*?<\/script>/gi, '');
  text.split('\n').forEach((line, i) => {
    const m = line.match(PATTERN);
    if (m) hits.push(`${file}:${i + 1}: ${m[0]}`);
  });
}

if (hits.length) {
  console[strict ? 'error' : 'warn'](`Placeholder text found on ${hits.length} line(s):\n${hits.join('\n')}`);
  if (strict) process.exit(1);
} else {
  console.log('placeholders: none found');
}
