/** Signed, short-lived chat sessions, so Turnstile is checked once per conversation, not per message. */
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { CHAT_SESSION_SECRET, ANTHROPIC_API_KEY } from 'astro:env/server';

const TTL_SEC = 60 * 60; // one hour

function secret(): string {
  // A dedicated secret is best; otherwise derive a stable one from the API key without exposing it.
  return CHAT_SESSION_SECRET || createHash('sha256').update(`chat-session:${ANTHROPIC_API_KEY ?? 'dev'}`).digest('hex');
}

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');

export function issueSession(): string {
  const payload = Buffer.from(JSON.stringify({ sid: randomUUID(), exp: Math.floor(Date.now() / 1000) + TTL_SEC })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

/** Signs an assistant turn, so a visitor can't put words in the assistant's mouth in the history they send back. */
export const signTurn = (sid: string, index: number, text: string) => sign(`${sid}:${index}:${text}`);

export function checkTurn(sid: string, index: number, text: string, sig: unknown): boolean {
  if (typeof sig !== 'string') return false;
  const want = Buffer.from(signTurn(sid, index, text));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}

export function checkSession(token: unknown): { sid: string } | null {
  if (typeof token !== 'string' || token.length > 512) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const want = Buffer.from(sign(payload));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sid?: string; exp?: number };
    if (!data.sid || !data.exp || data.exp < Date.now() / 1000) return null;
    return { sid: data.sid };
  } catch {
    return null;
  }
}
