import type { APIRoute } from 'astro';
import { json, sameOrigin, clientIp, readJson } from '../../lib/server/http';
import { underLimit } from '../../lib/server/store';
import { verifyTurnstile } from '../../lib/server/turnstile';
import { sendMail, mailConfigured, autoReplyConfigured, leadInbox } from '../../lib/server/mail';
import { addLead } from '../../lib/server/notion';
import { validateInquiry, describe } from '../../lib/server/inquiry';
import { replyBy } from '../../lib/format';
import { site } from '../../data/site';

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress, site: siteUrl }) => {
  if (!sameOrigin(request)) return json({ ok: false, error: 'forbidden' }, 403);
  const ip = clientIp(request, clientAddress);

  const body = await readJson<Record<string, unknown>>(request, 8 * 1024);
  if (!body) return json({ ok: false, error: 'bad_request' }, 400);

  // Honeypot: people never see this field, bots fill it. Answer as if it worked and drop it.
  if (typeof body.website === 'string' && body.website.trim()) {
    return json({ ok: true, replyBy: replyBy(), copySent: false });
  }

  if (!(await underLimit('inquiry-hour', ip, 5, 3600)) || !(await underLimit('inquiry-day', ip, 20, 86400))) {
    return json({ ok: false, error: 'rate_limited' }, 429);
  }

  if ((await verifyTurnstile(body.turnstile, ip)) === 'fail') {
    return json({ ok: false, error: 'verification' }, 400);
  }

  const v = validateInquiry(body);
  if (!v.ok) return json({ ok: false, error: 'invalid', fields: v.fields }, 422);
  const i = v.value;
  const d = describe(i);
  const by = replyBy();

  if (!mailConfigured()) {
    if (import.meta.env.DEV) {
      console.info('[dev] inquiry received (email not configured)', i);
      return json({ ok: true, replyBy: by, copySent: false });
    }
    console.error('inquiry dropped: RESEND_API_KEY is not set');
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  const summary = [
    `For: ${i.who}`,
    `What: ${d.type}`,
    `Budget: ${d.budget}`,
    `When: ${d.deadline}`,
    ...(i.notes ? [`From the chat: ${i.notes}`] : []),
  ];

  const sent = await sendMail({
    to: leadInbox(),
    subject: `New project inquiry: ${d.type} · ${d.budget}`,
    replyTo: i.email,
    text: [
      'New project inquiry from your website.',
      '',
      `Name: ${i.name}`,
      `Email: ${i.email}`,
      ...summary,
      '',
      `Reply in writing by ${by}. Replying to this email answers ${i.name} directly.`,
    ].join('\n'),
  });
  if (!sent) return json({ ok: false, error: 'send_failed' }, 502);

  const [copySent] = await Promise.all([
    autoReplyConfigured()
      ? sendMail({
          to: i.email,
          subject: 'I got your project details',
          replyTo: leadInbox(),
          text: [
            `Hi ${i.name},`,
            '',
            `Thanks for sending your project details. I’ve got them, and I’ll reply in writing by ${by}.`,
            '',
            'What you sent:',
            ...summary.map((s) => `- ${s}`),
            '',
            'If anything changes before then, just reply to this email.',
            '',
            site.name,
            site.jobTitle,
            String(siteUrl ?? ''),
          ].join('\n'),
        })
      : Promise.resolve(false),
    addLead({ name: i.name, email: i.email, type: d.type, budget: d.budget, deadline: d.deadline, who: i.who, notes: i.notes }),
  ]);

  return json({ ok: true, replyBy: by, copySent });
};

export const ALL: APIRoute = () => json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'POST' });
