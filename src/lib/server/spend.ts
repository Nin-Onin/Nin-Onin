/**
 * The chatbot's monthly spend cap: an app-level counter in micro-dollars, checked before every reply.
 * At the alert level it emails me once a month; at the cap the assistant switches off until next month.
 */
import { CHAT_MONTHLY_CAP_USD, CHAT_ALERT_AT_USD } from 'astro:env/server';
import { store } from './store';
import { sendMail, leadInbox } from './mail';

/** US dollars per million tokens. Claude Haiku 5.5 rates for prompts up to 100K tokens. */
const RATES: Record<string, { input: number; output: number }> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
};
const UNKNOWN = { input: 1, output: 5 }; // deliberately pessimistic for any other model

export interface UsageLike {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
}

/** Cost of one reply in micro-dollars (tokens × $/MTok = micro-dollars). */
export function costMicroUsd(model: string, u: UsageLike): number {
  const r = RATES[model] ?? UNKNOWN;
  return (
    (u.input_tokens ?? 0) * r.input +
    (u.cache_creation_input_tokens ?? 0) * r.input * 1.25 +
    (u.cache_read_input_tokens ?? 0) * r.input * 0.1 +
    (u.output_tokens ?? 0) * r.output
  );
}

const month = () => new Date().toISOString().slice(0, 7);
const key = () => `chat:spend:${month()}`;
const capMicro = () => (CHAT_MONTHLY_CAP_USD ?? 5) * 1e6;
const alertMicro = () => (CHAT_ALERT_AT_USD ?? 4) * 1e6;

export async function spentMicro(): Promise<number> {
  return store().get(key());
}

export async function overCap(): Promise<boolean> {
  try {
    return (await spentMicro()) >= capMicro();
  } catch (err) {
    console.error('spend check failed; refusing to spend', err);
    return true;
  }
}

export async function record(costMicro: number): Promise<void> {
  try {
    const total = await store().incr(key(), Math.ceil(costMicro), 40 * 24 * 3600);
    if (total >= alertMicro() && (await store().once(`chat:alert:${month()}`, 40 * 24 * 3600))) {
      await sendMail({
        to: leadInbox(),
        subject: `Website assistant: US$${(total / 1e6).toFixed(2)} spent this month`,
        text: `The AI assistant on your website has used US$${(total / 1e6).toFixed(2)} in ${month()}.\n\nIt switches itself off at US$${(capMicro() / 1e6).toFixed(2)} until next month. To turn it off now, set CHAT_ENABLED=false in the Vercel project and redeploy.`,
      });
    }
  } catch (err) {
    console.error('spend record failed', err);
  }
}
