/**
 * The assistant's knowledge, generated from the same data files as the pages,
 * so the site and the chatbot can never disagree. Plain text, third person.
 */
import { site } from '../data/site';
import { packages, fees, paymentTerms, steps } from '../data/offer';
import { projects } from '../data/projects';
import { certificates } from '../data/certificates';
import { stack } from '../data/stack';
import { faq } from '../data/faq';
import { peso } from './format';

export function buildKnowledge(): string {
  const out: string[] = [];
  const h = (t: string) => out.push('', `## ${t}`);

  out.push(`## ${site.name}`);
  out.push(
    `- ${site.jobTitle}, working freelance from the ${site.location}, with clients anywhere (remote).`,
    `- ${site.education.degree}, ${site.education.school} (${site.education.place}), graduated ${site.education.graduated}. ${site.education.credential}.`,
    '- Builds custom software end to end for small businesses and students: web apps, mobile apps and practical AI tools that replace scattered spreadsheets and manual work.',
    '- Clients work with him directly, from the first message to handover. No account managers, no handoffs.',
  );

  h('Contact and availability');
  out.push(
    '- Best way to start: the project form in the Contact section of the website. It asks who the project is for, what they want built, budget, deadline, name and email.',
    `- Email: ${site.email}.`,
    `- Messenger: ${site.messenger} (best for quick questions).`,
    `- Facebook: ${site.social.facebook} · LinkedIn: ${site.social.linkedin} · GitHub: ${site.social.github} · Kaggle: ${site.social.kaggle}`,
    `- He replies in writing ${site.reply}. Working hours: ${site.hours.days}, ${site.hours.open} to ${site.hours.close} Philippine time (UTC+8).`,
  );

  h('Packages ("from" prices in Philippine pesos; every project gets its own written quote)');
  for (const p of packages) {
    const terms =
      p.from !== undefined
        ? { price: `from ${peso(p.from)}`, time: `Typical timeline: ${p.timeline}.` }
        : { price: `no set price. ${p.price}`, time: `${p.scope}: the timeline depends on it.` };
    out.push(`- ${p.title}: ${terms.price}. ${p.audience}. ${p.summary} ${terms.time}`);
  }
  out.push(
    `- Minimum project fee: ${peso(fees.minimum)}.`,
    `- Rush delivery (deadline under ${fees.rushUnderWeeks} weeks): any rush fee is set in the written quote.`,
    `- ${fees.abroad}`,
    '- Mobile apps and AI or machine-learning tools are quoted as custom software.',
  );

  h('How a project works');
  steps.forEach((s, i) => out.push(`${i + 1}. ${s.title}: ${s.text}`));

  h('Payment terms');
  for (const t of paymentTerms) out.push(`- ${t}`);

  h('Projects (real work; numbers are measured results)');
  for (const p of projects) {
    const cs = p.caseStudy;
    out.push(`- ${p.name}${p.badge ? ` (${p.badge.toLowerCase()})` : ''}, ${p.timeline}. Role: ${p.role}. ${p.oneLine}`);
    if (cs) {
      out.push(`  Problem: ${cs.problem}`);
      out.push(`  What he built: ${cs.built.join(' ')}`);
      out.push(`  Result: ${cs.result.join(' ')}`);
      if (cs.note) out.push(`  Note: ${cs.note}`);
    }
    out.push(`  Tech: ${p.tags.join(', ')}.`);
  }

  h('Tech stack');
  for (const g of stack) out.push(`- ${g.group}: ${g.items.map((i) => i.name).join(', ')}.`);

  h('Certifications');
  for (const c of certificates) out.push(`- ${c.title}, ${c.issuer}, ${c.date}${c.note ? ` (${c.note})` : ''}.`);

  h('Frequently asked questions');
  for (const f of faq) out.push(`- Q: ${f.q} A: ${f.a}`);

  return out.join('\n').trim();
}
