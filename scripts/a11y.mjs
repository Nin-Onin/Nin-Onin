// axe-core accessibility test of every page, in both themes, at phone and desktop sizes,
// plus the open assistant panel, phone menu and certificate lightbox. Uses the system Chrome.
import { createRequire } from 'node:module';
import { serve, launch, PAGES } from './lib/serve.mjs';

const require = createRequire(import.meta.url);
const AXE = require.resolve('axe-core/axe.min.js');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const VIEWPORTS = [
  { name: 'phone', width: 360, height: 740 },
  { name: 'desktop', width: 1280, height: 900 },
];

const site = await serve(undefined, { '/__axe.js': AXE });
const browser = await launch();
const failures = [];
const consoleErrors = [];

async function audit(page, label) {
  // Paint one frame first. Right after load, Chrome can report stale (black) computed colours inside
  // a container-query box until it renders, even though what it paints is correct.
  await page.screenshot({ clip: { x: 0, y: 0, width: 1, height: 1 } });
  await page.addScriptTag({ url: `${site.url}/__axe.js` });
  const result = await page.evaluate(async (tags) => {
    // eslint-disable-next-line no-undef
    const r = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
    const detail = (n) => {
      const d = n.any[0]?.data;
      return d?.fgColor ? ` (${d.fgColor} on ${d.bgColor}, ${d.contrastRatio}:1)` : '';
    };
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ') + detail(n)) }));
  }, TAGS);
  for (const v of result) failures.push(`${label}: [${v.impact}] ${v.id} (${v.help}) at ${v.nodes.join(' | ')}`);
}

for (const theme of ['dark', 'light']) {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: 'reduce' });
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme);
    const page = await context.newPage();
    page.on('console', (m) => m.type() === 'error' && consoleErrors.push(`${theme}/${vp.name} ${page.url()}: ${m.text()}`));
    page.on('pageerror', (e) => consoleErrors.push(`${theme}/${vp.name} ${page.url()}: ${e.message}`));
    for (const path of PAGES) {
      await page.goto(site.url + path, { waitUntil: 'load' });
      await audit(page, `${theme} ${vp.name} ${path}`);
    }
    await page.goto(site.url + '/', { waitUntil: 'load' });
    await page.click('[data-chat-open]');
    await page.waitForSelector('dialog[data-chat][open]');
    await audit(page, `${theme} ${vp.name} assistant panel`);
    await page.keyboard.press('Escape');
    if (vp.name === 'phone') {
      await page.click('[data-menu-btn]');
      await audit(page, `${theme} ${vp.name} menu open`);
      await page.click('[data-menu-btn]');
    }
    const view = page.locator('[data-view]').first();
    await view.scrollIntoViewIfNeeded();
    await view.click();
    await page.waitForSelector('dialog[data-lightbox][open]');
    await audit(page, `${theme} ${vp.name} certificate lightbox`);
    await context.close();
  }
}

await browser.close();
await site.close();

const unique = [...new Set(failures)];
console.log(`a11y: ${PAGES.length} pages + 3 open states, 2 themes, 2 viewport sizes`);
if (consoleErrors.length) console.error(`Console errors:\n${[...new Set(consoleErrors)].join('\n')}`);
if (unique.length) {
  console.error(`axe violations (${unique.length}):\n${unique.join('\n')}`);
  process.exit(1);
}
if (consoleErrors.length) process.exit(1);
console.log('a11y: no violations');
