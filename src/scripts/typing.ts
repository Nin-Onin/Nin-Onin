/**
 * "Freelance [Software Developer | AI/Machine Learning Engineer]": each title is typed, held and
 * erased in turn. It stops with the footer's Pause control, off screen and in hidden tabs, and it
 * stays still for visitors who prefer reduced motion. Screen readers get the full sentence once.
 */
import { motion } from './motion';

const el = document.querySelector<HTMLElement>('[data-typed]');
const caret = document.querySelector<HTMLElement>('[data-caret]');
const line = el?.closest<HTMLElement>('[data-typed-line]');

if (el && line) {
  const words = (el.dataset.words ?? '').split('|').filter(Boolean);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  if (words.length < 2 || reduce.matches) {
    el.textContent = words.join(' & ') || (el.textContent ?? '');
  } else {
    // Reserve the height of the longest title, so wrapping never moves the content below.
    const reserve = () => {
      const shown = el.textContent;
      line.style.minHeight = '';
      let tallest = 0;
      for (const w of words) {
        el.textContent = w;
        tallest = Math.max(tallest, line.offsetHeight);
      }
      el.textContent = shown;
      line.style.minHeight = `${tallest}px`;
    };
    reserve();
    addEventListener('resize', reserve, { passive: true });
    document.fonts?.ready.then(reserve);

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
