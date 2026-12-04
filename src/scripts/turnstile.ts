/** Cloudflare Turnstile, loaded only when a form or the assistant is about to be used. */
interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id?: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loader: Promise<TurnstileApi> | null = null;

function load(): Promise<TurnstileApi> {
  loader ??= new Promise<TurnstileApi>((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile unavailable')));
    s.onerror = () => {
      loader = null;
      reject(new Error('Turnstile failed to load'));
    };
    document.head.append(s);
  });
  return loader;
}

export class TurnstileWidget {
  private id = '';
  private token = '';
  private waiting: ((t: string) => void)[] = [];

  constructor(
    private el: HTMLElement,
    private siteKey: string,
    private action: string,
  ) {}

  async mount(): Promise<void> {
    if (this.id) return;
    const ts = await load();
    if (this.id) return;
    this.id = ts.render(this.el, {
      sitekey: this.siteKey,
      action: this.action,
      appearance: 'interaction-only',
      theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
      'refresh-expired': 'auto',
      callback: (t: string) => {
        this.token = t;
        this.waiting.splice(0).forEach((w) => w(t));
      },
      'expired-callback': () => (this.token = ''),
      'error-callback': () => {
        this.token = '';
      },
    });
  }

  /** Resolves with a token, or '' if none arrives in time (the server then refuses the request). */
  async getToken(timeoutMs = 10_000): Promise<string> {
    try {
      await this.mount();
    } catch {
      return '';
    }
    if (this.token) return this.token;
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(''), timeoutMs);
      this.waiting.push((t) => {
        clearTimeout(timer);
        resolve(t);
      });
    });
  }

  /** Tokens work once: reset after each use to get a fresh one. */
  reset() {
    this.token = '';
    if (this.id) window.turnstile?.reset(this.id);
  }
}
