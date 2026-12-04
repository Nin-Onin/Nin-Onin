/** Theme toggle. The inline script in <head> has already set data-theme before first paint. */
export {};

const KEY = 'theme';
const root = document.documentElement;
const current = (): 'dark' | 'light' => (root.dataset.theme === 'light' ? 'light' : 'dark');

function reflect() {
  const next = current() === 'dark' ? 'light' : 'dark';
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    b.setAttribute('aria-label', `Switch to ${next} theme`);
    const label = b.querySelector('[data-theme-label]');
    if (label) label.textContent = `${next === 'light' ? 'Light' : 'Dark'} theme`;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', current() === 'dark' ? '#0B1020' : '#F8FAFC');
}

document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element) || !e.target.closest('[data-theme-toggle]')) return;
  const next = current() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
  reflect();
});

// Until the visitor picks a theme, keep following the system setting.
matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  let chosen: string | null = null;
  try {
    chosen = localStorage.getItem(KEY);
  } catch {
    /* ignore */
  }
  if (chosen === 'light' || chosen === 'dark') return;
  root.dataset.theme = e.matches ? 'light' : 'dark';
  reflect();
});

reflect();
