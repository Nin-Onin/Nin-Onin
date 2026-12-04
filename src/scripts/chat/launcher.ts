/** The only assistant code on first load: open on click, prefetch the panel on hover or focus. */
export {};

const btn = document.querySelector<HTMLButtonElement>('[data-chat-open]');
const label = document.querySelector<HTMLElement>('[data-chat-type]');
let panel: Promise<typeof import('./panel')> | null = null;
const load = () => (panel ??= import('./panel'));

if (btn) {
  btn.addEventListener('pointerenter', () => void load(), { once: true });
  btn.addEventListener('focus', () => void load(), { once: true });
  btn.addEventListener('click', () => {
    load()
      .then((m) => m.open(btn))
      .catch(() => {
        location.href = '/#contact';
      });
  });
}

// The prompt types itself once, in about a second, then rests. Skipped for reduced motion.
if (label && !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(min-width: 720px)').matches) {
  const pill = label.parentElement;
  const text = label.textContent ?? '';
  label.textContent = '';
  if (pill) pill.style.visibility = 'hidden'; // no empty capsule before the typing starts
  let i = 0;
  const tick = () => {
    if (pill) pill.style.visibility = '';
    label.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(tick, 45);
  };
  setTimeout(tick, 700);
}
