/** Scroll-spy with a sliding progress line under the current link, plus the phone menu. */
export {};

const navs = [...document.querySelectorAll<HTMLElement>('[data-nav]')];
const PAD = 14; // matches the links' side padding, so the line sits under the label

function moveLine(nav: HTMLElement) {
  const line = nav.querySelector<HTMLElement>('.nav-line');
  if (!line) return;
  const a = nav.querySelector<HTMLElement>('a[aria-current]');
  if (!a || !a.offsetWidth) {
    line.style.opacity = '0';
    return;
  }
  line.style.width = `${Math.max(8, a.offsetWidth - PAD * 2)}px`;
  line.style.transform = `translateX(${a.offsetLeft + PAD}px)`;
  line.style.opacity = '1';
}

function setCurrent(id: string) {
  for (const nav of navs) {
    for (const a of nav.querySelectorAll<HTMLAnchorElement>('a[data-section]')) {
      if (a.dataset.section === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
    moveLine(nav);
  }
}

const sections = ['home', 'about', 'works', 'contact']
  .map((id) => document.getElementById(id))
  .filter((el): el is HTMLElement => el !== null);

if (sections.length) {
  let last = '';
  let queued = false;
  const update = () => {
    queued = false;
    const line = innerHeight * 0.4;
    let id = sections[0].id;
    for (const el of sections) if (el.getBoundingClientRect().top <= line) id = el.id;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = sections[sections.length - 1].id;
    if (id !== last) {
      last = id;
      setCurrent(id);
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
} else {
  navs.forEach(moveLine);
}

addEventListener('resize', () => navs.forEach(moveLine));
document.fonts?.ready.then(() => navs.forEach(moveLine));

// Phone menu: a disclosure under the header. Escape closes it and returns focus to the button.
const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
const menu = document.querySelector<HTMLElement>('[data-menu]');
if (btn && menu) {
  const open = (show: boolean) => {
    menu.hidden = !show;
    btn.setAttribute('aria-expanded', String(show));
    btn.querySelector('use')?.setAttribute('href', show ? '#i-close' : '#i-menu');
  };
  btn.addEventListener('click', () => open(menu.hidden !== false));
  menu.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a')) open(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      open(false);
      btn.focus();
    }
  });
  matchMedia('(min-width: 960px)').addEventListener('change', (e) => {
    if (e.matches) open(false);
  });
}
