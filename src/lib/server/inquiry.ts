/** Server-side validation of the inquiry form. Mirrors the browser's checks; the browser is never trusted. */
import { projectTypes, budgets, timelines, limits, labelOf } from '../../data/form';
import { manilaToday, addDays } from '../format';
import { clean, isString } from './http';

export interface Inquiry {
  who: string;
  what: string;
  budget: string;
  when: string;
  date: string;
  name: string;
  email: string;
  notes: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validateInquiry(body: Record<string, unknown>): { ok: true; value: Inquiry } | { ok: false; fields: string[] } {
  const bad: string[] = [];
  const str = (k: string, max: number) => (isString(body[k]) ? clean(body[k] as string, max) : '');
  const who = str('who', limits.who);
  const what = str('what', 40);
  const budget = str('budget', 40);
  const when = str('when', 40);
  const date = str('date', 10);
  const name = str('name', limits.name);
  const email = str('email', limits.email);
  const notes = str('notes', limits.notes);

  if (who.length < 2) bad.push('who');
  if (!projectTypes.some((o) => o.value === what)) bad.push('what');
  if (!budgets.some((o) => o.value === budget)) bad.push('budget');
  if (!timelines.some((o) => o.value === when)) bad.push('when');
  if (when === 'fixed') {
    const today = manilaToday();
    if (!DATE.test(date) || date <= today || date > addDays(today, 3 * 365)) bad.push('date');
  }
  if (name.length < 2) bad.push('name');
  if (!EMAIL.test(email)) bad.push('email');

  if (bad.length) return { ok: false, fields: bad };
  return { ok: true, value: { who, what, budget, when, date: when === 'fixed' ? date : '', name, email, notes } };
}

export function describe(i: Inquiry) {
  const deadline = i.when === 'fixed' ? `Fixed date: ${i.date}` : labelOf(timelines, i.when);
  return {
    type: labelOf(projectTypes, i.what),
    budget: labelOf(budgets, i.budget),
    deadline,
  };
}
