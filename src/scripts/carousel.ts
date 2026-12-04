/**
 * One-at-a-time viewers (graduation photos, certificates): a native swipeable scroller with
 * visible Previous/Next buttons, arrow keys and an announced "1 of N" counter.
 */
export {};

const reduce = matchMedia('(prefers-reduced-motion: reduce)');

for (const root of document.querySelectorAll<HTMLElement>('[data-carousel]')) {
  const track = root.querySelector<HTMLElement>('[data-track]');
  if (!track) continue;
  const slides = [...track.children] as HTMLElement[];
  const count = root.querySelector<HTMLElement>('[data-count]');
  const wrap = root.hasAttribute('data-wrap');
  let index = 0;

  const show = (i: number) => {
    const n = slides.length;
    index = wrap ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
    track.scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: reduce.matches ? 'auto' : 'smooth' });
    sync();
  };
  const sync = () => {
    slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== index)));
    slides.forEach((s, i) => s.querySelectorAll<HTMLElement>('a, button').forEach((c) => (c.tabIndex = i === index ? 0 : -1)));
    if (count) count.textContent = String(index + 1);
    if (!wrap) {
      root.querySelectorAll<HTMLButtonElement>('[data-prev]').forEach((b) => (b.disabled = index === 0));
      root.querySelectorAll<HTMLButtonElement>('[data-next]').forEach((b) => (b.disabled = index === slides.length - 1));
    }
  };

  root.querySelectorAll('[data-prev]').forEach((b) => b.addEventListener('click', () => show(index - 1)));
  root.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => show(index + 1)));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      show(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      show(index - 1);
    }
  });

  // Swipes move the scroller natively; read the slide it settled on.
  let timer = 0;
  track.addEventListener(
    'scroll',
    () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const w = slides[0].offsetWidth || 1;
        const i = Math.round(track.scrollLeft / (w + parseFloat(getComputedStyle(track).columnGap || '0')));
        if (i !== index) {
          index = Math.max(0, Math.min(slides.length - 1, i));
          sync();
        }
      }, 120);
    },
    { passive: true },
  );
  sync();
}

// Certificate lightbox: a native modal dialog (focus trap, Escape to close, focus returned).
const box = document.querySelector<HTMLDialogElement>('[data-lightbox]');
if (box) {
  const img = box.querySelector<HTMLImageElement>('img')!;
  const title = box.querySelector<HTMLElement>('[data-lb-title]')!;
  let opener: HTMLElement | null = null;
  document.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('[data-view]') : null;
    if (!b) return;
    opener = b;
    img.src = b.dataset.src ?? '';
    img.alt = b.dataset.alt ?? '';
    img.width = Number(b.dataset.w);
    img.height = Number(b.dataset.h);
    title.textContent = b.dataset.title ?? '';
    box.showModal();
  });
  box.querySelector('[data-lb-close]')?.addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => {
    if (e.target === box) box.close();
  });
  box.addEventListener('close', () => opener?.focus());
}
