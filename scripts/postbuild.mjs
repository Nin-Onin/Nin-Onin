// Adds site-wide security headers to the Vercel Build Output config written by the adapter.
// (Each page's Content-Security-Policy header is added by the adapter itself.)
import { readFile, writeFile } from 'node:fs/promises';

const CONFIG = '.vercel/output/config.json';

const headers = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

const config = JSON.parse(await readFile(CONFIG, 'utf8'));
config.routes = [{ src: '/(.*)', headers, continue: true }, ...(config.routes ?? [])];
await writeFile(CONFIG, JSON.stringify(config, null, 2));
console.log(`postbuild: security headers added to ${CONFIG}`);
