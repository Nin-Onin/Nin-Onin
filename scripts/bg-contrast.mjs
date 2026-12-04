// Checks that text on the moving background keeps at least 4.5:1 in every sampled frame.
// Section by section, in both themes and at desktop and phone widths, it moves the light across and
// around every guarded text block and samples the canvas behind each block, composited over the page background.
import { serve, launch } from './lib/serve.mjs';

const MIN = 4.5;
const site = await serve();
const browser = await launch();
const report = [];
let worstOverall = Infinity;

/** Runs inside the page: sweeps the light over the visible text and returns the worst contrast seen. */
async function sweep() {
  const cv = document.querySelector('[data-fx]');
  const ctx = cv.getContext('2d');
  const dark = document.documentElement.dataset.theme !== 'light';
  // Page background plus the faint static glow that stays under the canvas.
  const base = dark ? [30.5, 30.8, 34.2] : [249.4, 242.8, 223.6]; // worst point of the glow under the canvas
  const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const baseLum = lum(...base);
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const visible = () =>
    [...document.querySelectorAll('[data-guard]')].filter((el) => {
      const b = el.getBoundingClientRect();
      return b.width && b.bottom > 0 && b.top < innerHeight;
    });

  const points = visible()
    .map((el) => el.getBoundingClientRect())
    .flatMap((r) => [
      [r.left + r.width / 2, r.top + r.height / 2],
      [r.left + 8, r.top + 8],
      [r.right - 8, r.bottom - 8],
      [r.left - 40, r.top + r.height / 2],
      [r.right + 40, r.top + r.height / 2],
      [r.left + r.width / 2, r.top - 40],
    ])
    .map(([x, y]) => [Math.max(1, Math.min(innerWidth - 1, x)), Math.max(1, Math.min(innerHeight - 1, y))])
    .slice(0, 12);

  let worst = { ratio: Infinity, el: '' };
  let frames = 0;
  for (const [x, y] of points) {
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType: 'mouse', bubbles: true }));
    for (let k = 0; k < 2; k++) {
      await wait(110);
      await nextFrame();
      frames++;
      const scale = cv.width / cv.clientWidth;
      for (const el of visible()) {
        // Sample only the part of the block that is on screen.
        const b = el.getBoundingClientRect();
        const left = Math.max(0, b.left);
        const top = Math.max(0, b.top);
        const right = Math.min(cv.clientWidth, b.right);
        const bottom = Math.min(cv.clientHeight, b.bottom);
        const sx = Math.floor(left * scale);
        const sy = Math.floor(top * scale);
        const sw = Math.min(cv.width - sx, Math.ceil((right - left) * scale));
        const sh = Math.min(cv.height - sy, Math.ceil((bottom - top) * scale));
        if (sw < 1 || sh < 1) continue;
        const css = getComputedStyle(el).color;
        // rgb(0-255) or color(srgb 0-1), which browsers return for color-mix()
        let parts = (css.match(/[\d.]+/g) || []).map(Number);
        if (css.startsWith('color(')) parts = parts.map((v, i) => (i < 3 ? v * 255 : v));
        const tinted = dark && (el.classList.contains('tint') || parts[3] === 0);
        const text = tinted ? lum(255, 227, 163) : lum(parts[0], parts[1], parts[2]);
        const d = ctx.getImageData(sx, sy, sw, sh).data;
        let bg = baseLum;
        for (let i = 0; i < d.length; i += 8) {
          const a = d[i + 3] / 255;
          if (!a) continue;
          const l = lum(d[i] * a + base[0] * (1 - a), d[i + 1] * a + base[1] * (1 - a), d[i + 2] * a + base[2] * (1 - a));
          bg = dark ? Math.max(bg, l) : Math.min(bg, l);
        }
        const ratio = (Math.max(text, bg) + 0.05) / (Math.min(text, bg) + 0.05);
        if (ratio < worst.ratio) worst = { ratio, el: `${el.tagName.toLowerCase()}.${el.className || '-'} "${el.textContent.trim().slice(0, 28)}"` };
      }
    }
  }
  return { ...worst, frames };
}

for (const theme of ['dark', 'light']) {
  for (const vp of [
    { width: 1280, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport: vp, reducedMotion: 'no-preference' });
    await context.addInitScript((t) => {
      localStorage.setItem('theme', t);
      localStorage.removeItem('bg-paused');
    }, theme);
    const page = await context.newPage();
    await page.goto(site.url + '/', { waitUntil: 'load' });
    await page.mouse.move(vp.width * 0.7, vp.height * 0.3); // the effect starts on the first interaction
    await page.waitForFunction(() => document.documentElement.classList.contains('fx-on'), null, { timeout: 15000 });
    await page.waitForTimeout(800);

    // Off-screen sections report an estimated height until rendered, so re-read the height as we go.
    const height = () => page.evaluate(() => document.documentElement.scrollHeight);
    let frames = 0;
    let worst = { ratio: Infinity, at: '' };
    for (let y = 0; y < (await height()); y += Math.round(vp.height * 0.8)) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(300);
      const r = await page.evaluate(sweep);
      frames += r.frames;
      if (r.ratio < worst.ratio) worst = { ratio: r.ratio, at: `${r.el} at scroll ${y}` };
    }
    report.push(`${theme} ${vp.width}px: ${frames} frames, worst ${worst.ratio.toFixed(2)}:1 (${worst.at})`);
    worstOverall = Math.min(worstOverall, worst.ratio);
    await context.close();
  }
}

await browser.close();
await site.close();
console.log(report.join('\n'));
if (worstOverall < MIN) {
  console.error(`background contrast: FAILED, worst frame ${worstOverall.toFixed(2)}:1 is under ${MIN}:1`);
  process.exit(1);
}
console.log(`background contrast: worst frame ${worstOverall.toFixed(2)}:1 (minimum ${MIN}:1)`);
