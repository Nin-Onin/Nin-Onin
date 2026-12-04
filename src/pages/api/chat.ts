import type { APIRoute } from 'astro';
import Anthropic from '@anthropic-ai/sdk';
import { ANTHROPIC_API_KEY, CHAT_MODEL, CHAT_EFFORT, CHAT_ENABLED } from 'astro:env/server';
import { json, sameOrigin, clientIp, readJson } from '../../lib/server/http';
import { underLimit } from '../../lib/server/store';
import { verifyTurnstile } from '../../lib/server/turnstile';
import { issueSession, checkSession, signTurn, checkTurn } from '../../lib/server/session';
import { overCap, record, costMicroUsd } from '../../lib/server/spend';
import { SYSTEM_PROMPT, HANDOFF_TOOL, parseHandoff } from '../../lib/server/prompt';

export const prerender = false;

const MODEL = CHAT_MODEL || 'claude-haiku-5-5';
const MAX_TURNS = 20; // visitor messages per conversation
const MAX_CHARS = 500; // per visitor message
const MAX_TOKENS = 1024; // output cap, with room for brief thinking before a short reply

interface Turn {
  role: 'user' | 'assistant';
  content: string;
  sig?: string;
}

const enabled = () => CHAT_ENABLED !== false && Boolean(ANTHROPIC_API_KEY);
let client: Anthropic | undefined;

function parseTurns(v: unknown, sid: string | null): { role: 'user' | 'assistant'; content: string }[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_TURNS * 2 - 1) return null;
  const out: { role: 'user' | 'assistant'; content: string }[] = [];
  for (let i = 0; i < v.length; i++) {
    const t = v[i] as Partial<Turn> | null;
    const role = i % 2 === 0 ? 'user' : 'assistant';
    if (!t || t.role !== role || typeof t.content !== 'string') return null;
    const content = t.content.trim();
    if (!content || (role === 'user' && content.length > MAX_CHARS) || content.length > 4000) return null;
    // Earlier assistant turns must carry the signature this server gave them.
    if (role === 'assistant' && (!sid || !checkTurn(sid, i, content, t.sig))) return null;
    out.push({ role, content });
  }
  return out[out.length - 1].role === 'user' ? out : null;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!enabled()) return json({ error: 'unavailable' }, 503);

  const ip = clientIp(request, clientAddress);
  const body = await readJson<{ messages?: unknown; session?: unknown; turnstile?: unknown }>(request, 32 * 1024);
  if (!body) return json({ error: 'bad_request' }, 400);

  // A conversation starts with a Turnstile check and gets a signed session for the rest of it.
  let session = checkSession(body.session);
  let token = typeof body.session === 'string' && session ? body.session : '';
  if (!session) {
    // Sessions last an hour; an older conversation can't be continued, only restarted.
    if (Array.isArray(body.messages) && body.messages.length > 1) return json({ error: 'session_expired' }, 401);
    const ts = await verifyTurnstile(body.turnstile, ip);
    if (ts === 'fail') return json({ error: 'verification' }, 400);
    token = issueSession();
    session = checkSession(token);
  }
  const sid = session?.sid ?? null;

  const messages = parseTurns(body.messages, sid);
  if (!messages) return json({ error: 'bad_request' }, 400);
  if (messages.filter((m) => m.role === 'user').length > MAX_TURNS) return json({ error: 'conversation_limit' }, 429);

  if (!(await underLimit('chat-min', ip, 8, 60)) || !(await underLimit('chat-day', ip, 80, 86400))) {
    return json({ error: 'rate_limited' }, 429);
  }
  if (await overCap()) return json({ error: 'unavailable' }, 503);

  client ??= new Anthropic({ apiKey: ANTHROPIC_API_KEY, maxRetries: 1, timeout: 25_000 });
  const encoder = new TextEncoder();
  const index = messages.length; // position of the reply in the conversation
  const abort = new AbortController();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: Record<string, unknown>) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      let text = '';
      try {
        const reply = client!.messages.stream(
          {
            model: MODEL,
            max_tokens: MAX_TOKENS,
            system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
            messages,
            tools: [HANDOFF_TOOL],
            tool_choice: { type: 'auto' },
            output_config: { effort: CHAT_EFFORT ?? 'low' },
          },
          { signal: abort.signal },
        );
        for await (const event of reply) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            text += event.delta.text;
            send({ t: 'text', v: event.delta.text });
          }
        }
        const final = await reply.finalMessage();
        await record(costMicroUsd(MODEL, final.usage));

        const add = (s: string) => {
          text += s;
          send({ t: 'text', v: s });
        };
        if (final.stop_reason === 'refusal') {
          if (!text.trim()) add('I can’t help with that here. For anything about a project, send Niño your details through the form.');
        } else {
          const tool = final.content.find((b) => b.type === 'tool_use' && b.name === HANDOFF_TOOL.name);
          const handoff = tool && tool.type === 'tool_use' ? parseHandoff(tool.input) : null;
          if (handoff) {
            if (!text.trim()) add('I’ve filled in the project form with what you told me. Check it, add your name and email, and send it to Niño.');
            send({ t: 'handoff', v: handoff });
          } else if (final.stop_reason === 'max_tokens') {
            add('…');
          }
        }
        if (!text.trim()) add('Sorry, I don’t have an answer for that. You can send Niño your project details through the form.');
        send({ t: 'done', session: token, sig: sid ? signTurn(sid, index, text.trim()) : '' });
      } catch (err) {
        if (!abort.signal.aborted) {
          console.error('chat error', err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
          send({ t: 'error' });
        }
      } finally {
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store',
      'x-accel-buffering': 'no',
    },
  });
};

export const ALL: APIRoute = () => json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
