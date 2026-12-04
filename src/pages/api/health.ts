import type { APIRoute } from 'astro';
import { ANTHROPIC_API_KEY, CHAT_ENABLED, TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { json } from '../../lib/server/http';
import { mailConfigured, autoReplyConfigured } from '../../lib/server/mail';
import { notionConfigured } from '../../lib/server/notion';
import { store } from '../../lib/server/store';

export const prerender = false;

/** For uptime monitoring: reports which services are configured, never their values. */
export const GET: APIRoute = () =>
  json({
    ok: true,
    services: {
      chat: CHAT_ENABLED !== false && Boolean(ANTHROPIC_API_KEY),
      mail: mailConfigured(),
      autoReply: autoReplyConfigured(),
      turnstile: Boolean(TURNSTILE_SECRET_KEY),
      notion: notionConfigured(),
      store: store().kind,
    },
  });
