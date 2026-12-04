/**
 * One pause control for everything that moves on its own (the background and the typing title),
 * as WCAG 2.2.2 requires for motion that lasts more than 5 seconds. Remembered between visits.
 */
type Listener = (paused: boolean) => void;

const KEY = 'motion-paused';
const toggle = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
const listeners = new Set<Listener>();
let paused = false;
try {
  paused = localStorage.getItem(KEY) === '1';
} catch {
  /* storage blocked: start unpaused */
}

function reflect() {
  if (!toggle) return;
  const label = toggle.querySelector('[data-motion-label]');
  if (label) label.textContent = paused ? 'Play animations' : 'Pause animations';
  toggle.querySelector('use')?.setAttribute('href', paused ? '#i-play' : '#i-pause');
}

toggle?.addEventListener('click', () => {
  paused = !paused;
  try {
    localStorage.setItem(KEY, paused ? '1' : '0');
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
  reflect();
  listeners.forEach((fn) => fn(paused));
});

export const motion = {
  get paused() {
    return paused;
  },
  /** Registers an animation: shows the pause control and reports changes. Returns a release function. */
  use(fn: Listener): () => void {
    listeners.add(fn);
    if (toggle) {
      toggle.hidden = false;
      reflect();
    }
    return () => {
      listeners.delete(fn);
      if (!listeners.size && toggle) toggle.hidden = true;
    };
  },
};
