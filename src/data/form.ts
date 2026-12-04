/** Options for the inquiry form. The server validates against these same lists. */

export const projectTypes = [
  { value: 'website', label: 'A website for my business' },
  { value: 'system', label: 'A web app or business system (ordering, booking, inventory, dashboards)' },
  { value: 'mobile', label: 'A mobile app' },
  { value: 'ai', label: 'An AI or machine-learning tool' },
  { value: 'portfolio', label: 'A personal portfolio website' },
  { value: 'thesis', label: 'A capstone or thesis system' },
  { value: 'unsure', label: 'Not sure yet: help me decide' },
] as const;

export const budgets = [
  { value: 'under-10k', label: 'Under ₱10,000' },
  { value: '10k-30k', label: '₱10,000 to ₱30,000' },
  { value: '30k-50k', label: '₱30,000 to ₱50,000' },
  { value: '50k-plus', label: '₱50,000 and above' },
  { value: 'unsure', label: 'Not sure yet: help me decide' },
] as const;

export const timelines = [
  { value: 'asap', label: 'As soon as possible (a rush fee may apply)' },
  { value: '1m', label: 'Within 1 month' },
  { value: '3m', label: '1 to 3 months' },
  { value: 'flex', label: '3+ months or flexible' },
  { value: 'fixed', label: 'I have a fixed date' },
] as const;

export type ProjectType = (typeof projectTypes)[number]['value'];
export type Budget = (typeof budgets)[number]['value'];
export type Timeline = (typeof timelines)[number]['value'];

export const labelOf = (list: readonly { value: string; label: string }[], value: string) =>
  list.find((o) => o.value === value)?.label ?? value;

export const limits = { who: 120, name: 80, email: 254, notes: 600 } as const;
