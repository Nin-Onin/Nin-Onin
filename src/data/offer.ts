/** Packages, fees, payment terms and the way I work. Prices are "from" prices in Philippine pesos, except where negotiated. */

export type PackageKey = 'portfolio' | 'website' | 'system' | 'thesis';

export type Package = {
  key: PackageKey;
  title: string;
  audience: string;
  summary: string;
  /** Drawn with an accent border. A visual emphasis only: the page makes no "most popular" claim. */
  featured?: boolean;
} & (
  | { from: number; timeline: string }
  /** No set price or timeline: the scope decides both. */
  | { from?: undefined; scope: string; price: string }
);

export const packages: Package[] = [
  {
    key: 'portfolio',
    title: 'Personal portfolio website',
    audience: 'For individuals who need a portfolio',
    summary: 'A few mobile-first pages, basic SEO and help setting up your domain.',
    timeline: '1 to 3 weeks',
    from: 3000,
  },
  {
    key: 'website',
    title: 'Business website',
    audience: 'For store and service owners',
    summary: 'An inquiry form, basic SEO, maps and social links.',
    timeline: '1 to 2 months',
    from: 35000,
    featured: true,
  },
  {
    key: 'system',
    title: 'Custom software',
    audience: 'For businesses run on spreadsheets',
    summary:
      'A web app, mobile app or AI tool (ordering, booking, inventory, dashboards, smart features), scoped in writing and built in milestones.',
    scope: 'Custom scope',
    price: 'Negotiable based on requirements',
  },
  {
    key: 'thesis',
    title: 'Capstone and thesis systems',
    audience: 'For students with a fixed date',
    summary: 'A working, documented system with a handover walkthrough, so you can explain and defend it.',
    timeline: '1 month and up',
    from: 25000,
  },
];

export const fees = {
  minimum: 3000,
  rushUnderWeeks: 2,
  abroad: 'Outside the Philippines? I quote in US dollars.',
};

export const paymentTerms: string[] = [
  'Under ₱30,000: 50% deposit, 50% before handover.',
  '₱30,000 and up: 40% deposit, 30% at the midpoint milestone, 30% before handover.',
  'Two revision rounds per milestone. Anything new becomes a written change request with its own price and time.',
  'Work pauses when a payment is 7 days late.',
  'You own the code once the final payment clears. I may show the project in my portfolio unless we agree otherwise.',
  '30 days of bug fixes after launch.',
  'If I can’t finish for any reason, you get everything built so far.',
  'GCash, Maya or bank transfer. Wise or PayPal from abroad.',
];

export const steps = [
  { title: 'Talk', text: 'Tell me what you need. I reply within one working day with questions or a first estimate.' },
  { title: 'Quote and deposit', text: 'You get a written quote, scope and timeline. A deposit books my time.' },
  { title: 'Build in milestones', text: 'You see working progress at each milestone and pay as each one is approved.' },
  { title: 'Handover and support', text: 'You get the code, accounts and a walkthrough, plus 30 days of bug fixes.' },
];

export const promises = [
  'A written quote, scope and timeline before I start',
  'You work with me, the developer: no account managers, no handoffs',
  'You see working progress at every milestone, then get full handover and support after launch',
];
