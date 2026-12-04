/** Cookieless analytics events (Umami). Never allowed to break the page. */
type Umami = { track: (event: string, data?: Record<string, string | number>) => void };

export function track(event: string, data?: Record<string, string | number>) {
  try {
    (window as Window & { umami?: Umami }).umami?.track(event, data);
  } catch {
    /* ignore */
  }
}
