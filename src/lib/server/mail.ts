/** Sends email through the Resend REST API. */
import { RESEND_API_KEY, MAIL_FROM, LEAD_TO } from 'astro:env/server';
import { site } from '../../data/site';

export interface Mail {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export const mailConfigured = () => Boolean(RESEND_API_KEY);
/** Replies to visitors need a sender on a domain verified in Resend (MAIL_FROM). */
export const autoReplyConfigured = () => Boolean(RESEND_API_KEY && MAIL_FROM);
export const leadInbox = () => LEAD_TO || site.email;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

export async function sendMail(mail: Mail): Promise<boolean> {
  if (!RESEND_API_KEY) return false;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#0F172A">${escapeHtml(mail.text).replace(/\n/g, '<br>')}</div>`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: MAIL_FROM || `${site.name} website <onboarding@resend.dev>`,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
        html,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('resend error', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('resend request failed', err);
    return false;
  }
}
