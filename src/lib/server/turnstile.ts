import { TURNSTILE_SECRET_KEY } from 'astro:env/server';

export type TurnstileResult = 'ok' | 'fail' | 'not-configured';

/** Verifies a Cloudflare Turnstile token on the server. */
export async function verifyTurnstile(token: unknown, ip: string): Promise<TurnstileResult> {
  if (!TURNSTILE_SECRET_KEY) return 'not-configured';
  if (typeof token !== 'string' || !token || token.length > 2048) return 'fail';
  try {
    const body = new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token });
    if (ip && ip !== 'unknown') body.set('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(6000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success ? 'ok' : 'fail';
  } catch (err) {
    console.error('turnstile verify error', err);
    return 'fail';
  }
}
