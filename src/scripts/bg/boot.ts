/**
 * Starts the animated background after first paint, unless the visitor prefers reduced motion
 * or Save-Data (they keep the static artwork). Wires the footer Pause/Play control (remembered).
 */
import type { Field, Rect } from './field';

const cv = document.querySelector<HTMLCanvasElement>('[data-fx]');
const toggle = document.querySelector<HTMLButtonElement>('[data-bg-toggle]');
const KEY = 'bg-paused';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

// The animation starts on the visitor's first pointer move, scroll or key press after load, in an
// idle moment, so it never competes with loading or with the handling of a tap or click.
if (cv && !reduce.matches && !saveData && document.documentElement.dataset.motion !== 'static') {
  const triggers = ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown', 'touchstart'] as const;
  const idle = (fn: () => void) =>
    'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 60);
  const go = () =>
    import('./field')
      .then(({ createField }) => init(createField, cv))
      .catch((err) => console.warn('background effect unavailable', err));
  const start = () => {
    for (const t of triggers) removeEventListener(t, start);
    idle(go);
  };
  const arm = () => {
    for (const t of triggers) addEventListener(t, start, { passive: true });
  };
  if (document.readyState === 'complete') arm();
  else addEventListener('load', arm, { once: true });
}

function init(createField: typeof import('./field').createField, canvas: HTMLCanvasElement) {
  const root = document.documentElement;
  let paused = false;
  try {
    paused = localStorage.getItem(KEY) === '1';
  } catch {
    /* storage blocked */
  }
  const mode = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;

  // Readability guard: document-relative boxes of text that sits on the background, refreshed on layout changes.
  let boxes: Rect[] = [];
  const tintEl = document.querySelector<HTMLElement>('[data-tint]');
  let tintBox: Rect | null = null;
  const measure = () => {
    const sx = scrollX;
    const sy = scrollY;
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
    };
    boxes = [...document.querySelectorAll('[data-guard]')].map(box);
    tintBox = tintEl ? box(tintEl) : null;
  };
  measure();

  // While the page scrolls, text can be a frame ahead of the canvas, so the guard grows by the
  // distance scrolled since the last frame (in both directions) and shrinks back when scrolling stops.
  let lastY = scrollY;
  let slack = 0;
  const viewportRects = () => {
    const sx = scrollX;
    const sy = scrollY;
    slack = Math.max(Math.abs(sy - lastY) * 2, slack * 0.8);
    lastY = sy;
    const pad = Math.min(160, Math.round(slack));
    const h = innerHeight;
    const out: Rect[] = [];
    for (const b of boxes) {
      const y = b.y - sy;
      if (y + b.h < -40 - pad || y > h + 40 + pad) continue;
      out.push({ x: b.x - sx, y: y - pad, w: b.w, h: b.h + pad * 2 });
    }
    return out;
  };

  const field: Field | null = createField(canvas, {
    mode: mode(),
    input: touch ? 'touch' : 'mouse',
    paused,
    rects: viewportRects,
    tint:
      tintEl && tintBox
        ? (x, y, dark) => {
            if (!dark || !tintBox) return;
            tintEl.style.setProperty('--lx', `${Math.round(x - (tintBox.x - scrollX))}px`);
            tintEl.style.setProperty('--ly', `${Math.round(y - (tintBox.y - scrollY))}px`);
          }
        : null,
  });
  if (!field) return;
  root.classList.add('fx-on');

  if (!touch) {
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'touch') field.point(e.clientX, e.clientY, true);
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => field.point(0, 0, false));
  }

  new MutationObserver(() => field.set('mode', mode())).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // Re-measure in the same frame the layout changes (for example when a section first renders as
  // you scroll to it), so the guard never lags behind the text. About 40 reads: cheap.
  const remeasure = () => {
    measure();
    field.nudge();
  };
  const layoutWatch = new ResizeObserver(remeasure);
  layoutWatch.observe(document.body);
  document.fonts?.ready.then(remeasure);
  addEventListener('scroll', () => field.nudge(), { passive: true });

  const reflect = () => {
    if (!toggle) return;
    const label = toggle.querySelector('[data-bg-label]');
    if (label) label.textContent = paused ? 'Play background' : 'Pause background';
    toggle.querySelector('use')?.setAttribute('href', paused ? '#i-play' : '#i-pause');
  };
  if (toggle) {
    toggle.hidden = false;
    reflect();
    toggle.addEventListener('click', () => {
      paused = !paused;
      try {
        localStorage.setItem(KEY, paused ? '1' : '0');
      } catch {
        /* storage blocked */
      }
      field.set('paused', paused);
      reflect();
    });
  }

  reduce.addEventListener('change', (e) => {
    if (!e.matches) return;
    field.destroy();
    layoutWatch.disconnect();
    root.classList.remove('fx-on');
    root.dataset.motion = 'static';
    if (toggle) toggle.hidden = true;
  });
}
