/** Small helpers shared by the API endpoints. */

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

/**
 * Same-origin check: the API only answers pages served from its own host.
 * Browsers always send Origin on POST fetches; anything else is refused.
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function clientIp(request: Request, fallback?: string): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? fallback ?? 'unknown';
}

/** Reads a JSON body with a hard size limit. Returns null if missing, too large or invalid. */
export async function readJson<T>(request: Request, maxBytes: number): Promise<T | null> {
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return null;
  const len = Number(request.headers.get('content-length') ?? '0');
  if (len > maxBytes) return null;
  const text = await request.text();
  if (text.length > maxBytes) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export const isString = (v: unknown): v is string => typeof v === 'string';

/** Collapses control characters and trims; keeps line breaks out of single-line fields. */
// eslint-disable-next-line no-control-regex -- stripping control characters from visitor input is the point
const CONTROL = /[\u0000-\u001f\u007f]+/g;
export const clean = (v: string, max: number) => v.replace(CONTROL, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
