/**
 * "Freelance [Software Developer | AI/Machine Learning Engineer]" on one line: each title is typed,
 * held and erased in turn. Narrow cards use the shorter titles, so the line never wraps. It stops with
 * the footer's Pause control, off screen and in hidden tabs, and stays still for visitors who prefer
 * reduced motion. Screen readers get the full sentence once.
 */
import { motion } from './motion';

const el = document.querySelector<HTMLElement>('[data-typed]');
const caret = document.querySelector<HTMLElement>('[data-caret]');
const line = el?.closest<HTMLElement>('[data-typed-line]');

/** Card width below which the short titles are used; matches the container query in global.css. */
const NARROW = 364;

if (el && line) {
  const full = (el.dataset.words ?? '').split('|').filter(Boolean);
  const short = (el.dataset.short ?? '').split('|').filter(Boolean);
  const pick = () => (short.length === full.length && line.clientWidth <= NARROW ? short : full);
  let words = pick();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  if (words.length < 2 || reduce.matches) {
    // No animation: show both titles, the second on its own line.
    line.dataset.static = '';
    const show = () => (el.textContent = words.join('\n& '));
    show();
    addEventListener(
      'resize',
      () => {
        words = pick();
        show();
      },
      { passive: true },
    );
  } else {
    let word = 0;
    let pos = words[0].length;
    let erasing = true;
    let timer = 0;
    let paused = motion.paused;
    let onScreen = true;

    const show = () => {
      el.textContent = words[word].slice(0, pos);
    };
    const later = (ms: number) => {
      timer = window.setTimeout(step, ms);
    };
    function step() {
      timer = 0;
      if (erasing) {
        pos -= 1;
        if (pos <= 0) {
          pos = 0;
          erasing = false;
          word = (word + 1) % words.length;
          show();
          later(400);
          return;
        }
        show();
        later(35);
        return;
      }
      pos += 1;
      show();
      if (pos >= words[word].length) {
        erasing = true;
        later(1800);
        return;
      }
      later(70);
    }

    const sync = () => {
      const run = !paused && onScreen && !document.hidden;
      if (run) {
        if (!timer) {
          if (caret) caret.hidden = false;
          later(1800);
        }
        return;
      }
      if (timer) clearTimeout(timer);
      timer = 0;
      // Rest on a complete title.
      pos = words[word].length;
      erasing = true;
      show();
      if (caret) caret.hidden = true;
    };

    addEventListener(
      'resize',
      () => {
        const next = pick();
        if (next === words) return;
        words = next;
        pos = erasing ? words[word].length : Math.min(pos, words[word].length);
        show();
      },
      { passive: true },
    );
    motion.use((p) => {
      paused = p;
      sync();
    });
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    visible.observe(line);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', (e) => {
      if (e.matches) {
        paused = true;
        sync();
      }
    });
    sync();
  }
}
