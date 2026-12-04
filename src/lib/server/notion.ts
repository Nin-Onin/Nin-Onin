/**
 * Adds each inquiry as a card on the Notion lead board. Optional: skipped when not configured.
 * The database needs these properties (names and types must match exactly):
 *   Name (title) · Email (email) · Type (select) · Budget (select) · Deadline (rich text)
 *   For (rich text) · Notes (rich text) · Status (select, with "New") · Received (date)
 */
import { NOTION_TOKEN, NOTION_DATABASE_ID } from 'astro:env/server';

export const notionConfigured = () => Boolean(NOTION_TOKEN && NOTION_DATABASE_ID);

const text = (s: string) => ({ rich_text: [{ text: { content: s.slice(0, 1900) } }] });

export async function addLead(lead: {
  name: string;
  email: string;
  type: string;
  budget: string;
  deadline: string;
  who: string;
  notes: string;
}): Promise<boolean> {
  if (!notionConfigured()) return false;
  try {
    const res = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${NOTION_TOKEN}`,
        'notion-version': '2022-06-28',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        parent: { database_id: NOTION_DATABASE_ID },
        properties: {
          Name: { title: [{ text: { content: lead.name } }] },
          Email: { email: lead.email },
          Type: { select: { name: lead.type.slice(0, 100) } },
          Budget: { select: { name: lead.budget.slice(0, 100) } },
          Deadline: text(lead.deadline),
          For: text(lead.who),
          Notes: text(lead.notes),
          Status: { select: { name: 'New' } },
          Received: { date: { start: new Date().toISOString() } },
        },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('notion error', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('notion request failed', err);
    return false;
  }
}
