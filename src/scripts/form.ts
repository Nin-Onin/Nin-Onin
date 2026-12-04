/** The inquiry form: preselect, inline validation, Turnstile, submit, chat hand-off. */
import { PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client';
import { TurnstileWidget } from './turnstile';
import { track } from './analytics';
import { manilaToday, addDays } from '../lib/format';
import { projectTypes, budgets, timelines, labelOf } from '../data/form';
import { site } from '../data/site';

interface Handoff {
  type: string;
  budget?: string;
  when?: string;
  who?: string;
  notes: string;
}

const form = document.querySelector<HTMLFormElement>('[data-inquiry]');

if (form) {
  const el = <T extends HTMLElement>(sel: string) => form.querySelector<T>(sel)!;
  const what = el<HTMLSelectElement>('#f-what');
  const budget = el<HTMLSelectElement>('#f-budget');
  const when = el<HTMLSelectElement>('#f-when');
  const who = el<HTMLInputElement>('#f-who');
  const name = el<HTMLInputElement>('#f-name');
  const email = el<HTMLInputElement>('#f-email');
  const dateWrap = el<HTMLElement>('[data-date]');
  const date = el<HTMLInputElement>('#f-date');
  const notesBox = el<HTMLElement>('[data-notes]');
  const notesText = el<HTMLElement>('[data-notes-text]');
  const status = el<HTMLElement>('[data-status]');
  const submit = el<HTMLButtonElement>('button[type="submit"]');
  const fields = [who, what, budget, when, date, name, email];
  let notes = '';

  const messages: Record<string, string> = {
    who: 'Tell me who this is for, even in a few words.',
    what: 'Choose what you would like built.',
    budget: 'Choose a budget range, or “Not sure yet”.',
    when: 'Choose when you need it.',
    date: 'Pick a date from tomorrow onward.',
    name: 'Add your name so I know who to reply to.',
    email: 'Add an email address like name@example.com.',
  };

  const tomorrow = addDays(manilaToday(), 1);
  date.min = tomorrow;
  date.max = addDays(manilaToday(), 3 * 365);

  const showDate = () => {
    const on = when.value === 'fixed';
    dateWrap.hidden = !on;
    date.required = on;
  };
  when.addEventListener('change', showDate);

  const setError = (f: HTMLInputElement | HTMLSelectElement, msg: string) => {
    const out = form.querySelector(`#e-${f.name}`);
    if (out) out.textContent = msg;
    f.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const check = (f: HTMLInputElement | HTMLSelectElement): boolean => {
    if (f.closest('[hidden]')) {
      setError(f, '');
      return true;
    }
    const v = f.value.trim();
    let bad = !v || (f === who && v.length < 2) || (f === name && v.length < 2);
    if (!bad && f === email) bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (!bad && f === date) bad = v < tomorrow || v > date.max;
    setError(f, bad ? messages[f.name] : '');
    return !bad;
  };
  form.addEventListener('focusout', (e) => {
    const f = e.target as HTMLInputElement;
    if (fields.includes(f) && f.value) check(f);
  });
  form.addEventListener('input', (e) => {
    const f = e.target as HTMLInputElement;
    if (fields.includes(f) && f.getAttribute('aria-invalid') === 'true') check(f);
  });

  // Turnstile loads only when the form is about to be used.
  const tsBox = el<HTMLElement>('[data-ts]');
  const widget = PUBLIC_TURNSTILE_SITE_KEY ? new TurnstileWidget(tsBox, PUBLIC_TURNSTILE_SITE_KEY, 'inquiry') : null;
  if (widget) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((x) => x.isIntersecting)) {
          io.disconnect();
          widget.mount().catch(() => undefined);
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(form);
  }

  // Preselect the project type from ?type= (package links, case studies, the assistant).
  const valid = (list: readonly { value: string }[], v?: string | null) => Boolean(v && list.some((o) => o.value === v));
  const preselect = (type?: string | null) => {
    if (valid(projectTypes, type)) {
      what.value = type!;
      setError(what, '');
    }
  };
  preselect(new URLSearchParams(location.search).get('type'));

  const goToForm = (focus: HTMLElement) => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('contact')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => focus.focus({ preventScroll: true }), reduce ? 0 : 450);
  };

  document.addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[data-preselect]') : null;
    if (!a) return;
    e.preventDefault();
    preselect(a.dataset.preselect);
    history.replaceState(null, '', `?type=${encodeURIComponent(a.dataset.preselect ?? '')}#contact`);
    goToForm(who);
  });

  const applyHandoff = (h: Handoff) => {
    preselect(h.type);
    if (valid(budgets, h.budget)) budget.value = h.budget!;
    if (valid(timelines, h.when)) when.value = h.when!;
    showDate();
    if (h.who && !who.value) who.value = h.who;
    notes = h.notes?.slice(0, 600) ?? '';
    notesText.textContent = notes;
    notesBox.hidden = !notes;
    goToForm(who.value ? name : who);
  };
  document.addEventListener('chat:handoff', (e) => applyHandoff((e as CustomEvent<Handoff>).detail));
  try {
    const saved = sessionStorage.getItem('handoff');
    if (saved) {
      sessionStorage.removeItem('handoff');
      applyHandoff(JSON.parse(saved) as Handoff);
    }
  } catch {
    /* storage blocked */
  }
  el<HTMLButtonElement>('[data-notes-remove]').addEventListener('click', () => {
    notes = '';
    notesBox.hidden = true;
    who.focus();
  });

  const say = (kind: 'ok' | 'bad', parts: (string | { text: string; href: string })[][]) => {
    status.replaceChildren();
    const box = document.createElement('div');
    box.className = kind === 'ok' ? 'notice' : 'notice bad';
    box.tabIndex = -1;
    for (const line of parts) {
      const p = document.createElement('p');
      for (const part of line) {
        if (typeof part === 'string') p.append(part);
        else {
          const a = document.createElement('a');
          a.href = part.href;
          a.textContent = part.text;
          p.append(a);
        }
      }
      box.append(p);
    }
    status.append(box);
    box.focus();
  };

  const mailtoWithDetails = () => {
    const body = [
      `Who is this for: ${who.value}`,
      `What I'd like built: ${labelOf(projectTypes, what.value)}`,
      `Budget: ${labelOf(budgets, budget.value)}`,
      `When: ${when.value === 'fixed' ? date.value : labelOf(timelines, when.value)}`,
      `Name: ${name.value}`,
      ...(notes ? [`Notes: ${notes}`] : []),
    ].join('\n');
    return `mailto:${site.email}?subject=${encodeURIComponent(site.emailSubject)}&body=${encodeURIComponent(body)}`;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let first: HTMLElement | null = null;
    for (const f of fields) if (!check(f) && !first) first = f;
    if (first) {
      status.replaceChildren();
      first.focus();
      return;
    }
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    const payload = {
      who: who.value,
      what: what.value,
      budget: budget.value,
      when: when.value,
      date: when.value === 'fixed' ? date.value : '',
      name: name.value,
      email: email.value,
      notes,
      website: el<HTMLInputElement>('#f-website').value,
      turnstile: widget ? await widget.getToken() : undefined,
    };
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: string[]; replyBy?: string; copySent?: boolean };
      widget?.reset();
      if (res.ok && data.ok) {
        track('form_submit', { type: payload.what, budget: payload.budget, when: payload.when });
        const firstName = payload.name.trim().split(/\s+/)[0];
        say('ok', [
          [`Thanks, ${firstName}. I’ve got your project details${data.copySent ? ` and sent a copy to ${payload.email}` : ''}.`],
          [`I’ll reply in writing by ${data.replyBy}.`],
        ]);
        form.reset();
        notes = '';
        notesBox.hidden = true;
        showDate();
        return;
      }
      if (data.error === 'invalid' && data.fields?.length) {
        for (const f of fields) if (data.fields.includes(f.name)) setError(f, messages[f.name]);
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        return;
      }
      const lead =
        data.error === 'rate_limited'
          ? 'You’ve sent several inquiries in a short time, so this one didn’t go through.'
          : data.error === 'verification'
            ? 'I couldn’t verify this browser, so your details didn’t send.'
            : 'Your details didn’t send.';
      say('bad', [
        [`${lead} Nothing you typed is lost: try again, or `, { text: 'email me your details directly', href: mailtoWithDetails() }, '.'],
      ]);
    } catch {
      say('bad', [
        ['Your details didn’t send. Nothing you typed is lost: try again, or ', { text: 'email me your details directly', href: mailtoWithDetails() }, '.'],
      ]);
    } finally {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
    }
  });
}
