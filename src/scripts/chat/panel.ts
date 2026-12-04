/** The assistant panel. Loaded on first use. */
import { PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client';
import { TurnstileWidget } from '../turnstile';
import { track } from '../analytics';
import { site } from '../../data/site';

interface Turn {
  role: 'user' | 'assistant';
  content: string;
  sig?: string;
}
export interface Handoff {
  type: string;
  budget?: string;
  when?: string;
  who?: string;
  notes: string;
}

const MAX_TURNS = 20;
const dlg = document.querySelector<HTMLDialogElement>('[data-chat]')!;
const logEl = dlg.querySelector<HTMLElement>('[data-chat-log]')!;
const quick = dlg.querySelector<HTMLElement>('[data-chat-quick]')!;
const form = dlg.querySelector<HTMLFormElement>('[data-chat-form]')!;
const input = dlg.querySelector<HTMLTextAreaElement>('[data-chat-input]')!;
const counter = dlg.querySelector<HTMLElement>('[data-chat-count]')!;
const left = dlg.querySelector<HTMLElement>('[data-chat-left]')!;
const handoffBox = dlg.querySelector<HTMLElement>('[data-chat-handoff]')!;
const announcer = dlg.querySelector<HTMLElement>('[data-chat-announce]')!;
const tsBox = dlg.querySelector<HTMLElement>('[data-chat-ts]')!;
const widget = PUBLIC_TURNSTILE_SITE_KEY ? new TurnstileWidget(tsBox, PUBLIC_TURNSTILE_SITE_KEY, 'chat') : null;

let history: Turn[] = [];
let session = '';
let busy = false;
let offline = false;
let pending: Handoff | null = null;
let opener: HTMLElement | null = null;

const userTurns = () => history.filter((t) => t.role === 'user').length;
const scrollDown = () => (logEl.scrollTop = logEl.scrollHeight);

function bubble(kind: 'a' | 'u' | 'note', text = ''): HTMLElement {
  const p = document.createElement('p');
  p.className = `msg msg-${kind}`;
  p.textContent = text;
  logEl.append(p);
  scrollDown();
  return p;
}

/** A note with links (contact options). Built with DOM nodes, never innerHTML. */
function note(parts: (string | { text: string; href: string })[]) {
  const p = bubble('note');
  for (const part of parts) {
    if (typeof part === 'string') p.append(part);
    else {
      const a = document.createElement('a');
      a.href = part.href;
      a.textContent = part.text;
      if (part.href.startsWith('http')) {
        a.target = '_blank';
        a.rel = 'noopener';
      }
      p.append(a);
    }
  }
  announce(p.textContent ?? '');
}

const contactParts = (lead: string) => [
  lead,
  { text: 'send your project details', href: '/#contact' },
  ', email ',
  { text: site.email, href: `mailto:${site.email}?subject=${encodeURIComponent(site.emailSubject)}` },
  ' or ',
  { text: 'message Niño on Messenger', href: site.messenger },
  '.',
];

function announce(text: string) {
  announcer.textContent = '';
  setTimeout(() => (announcer.textContent = text), 50);
}

function updateMeta() {
  counter.textContent = `${input.value.length} / 500`;
  const remaining = MAX_TURNS - userTurns();
  left.textContent = remaining <= 5 ? `${remaining} message${remaining === 1 ? '' : 's'} left` : '';
}

function setOffline(message: string) {
  offline = true;
  input.disabled = true;
  quick.hidden = true;
  note(contactParts(message));
}

function showHandoff() {
  handoffBox.hidden = false;
}

function handOff() {
  const details = pending ?? { type: '', notes: '' };
  track('chat_handoff', { type: details.type || 'none' });
  dlg.close();
  if (document.querySelector('[data-inquiry]')) {
    document.dispatchEvent(new CustomEvent<Handoff>('chat:handoff', { detail: details }));
  } else {
    try {
      sessionStorage.setItem('handoff', JSON.stringify(details));
    } catch {
      /* storage blocked: the form opens empty */
    }
    location.href = '/#contact';
  }
}

async function send(raw: string) {
  const text = raw.trim().slice(0, 500);
  if (!text || busy || offline) return;
  if (userTurns() >= MAX_TURNS) {
    note(contactParts('This chat has reached its limit of 20 messages. To go on, '));
    return;
  }
  busy = true;
  quick.hidden = true;
  input.value = '';
  updateMeta();
  bubble('u', text);
  history.push({ role: 'user', content: text });
  updateMeta();

  const reply = bubble('a');
  const dots = document.createElement('span');
  dots.className = 'typing';
  dots.setAttribute('aria-label', 'The assistant is typing');
  dots.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
  reply.append(dots);

  const fail = (message: string, keepTurn = false) => {
    reply.remove();
    if (!keepTurn) history.pop();
    note(contactParts(message));
  };

  try {
    const turnstile = !session && widget ? await widget.getToken() : undefined;
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: history, session, turnstile }),
    });
    if (!session) widget?.reset();

    if (!res.ok || !res.body) {
      const err = ((await res.json().catch(() => ({}))) as { error?: string }).error;
      if (res.status === 503) {
        reply.remove();
        history.pop();
        setOffline('The assistant is offline right now. You can ');
      } else if (err === 'conversation_limit') fail('This chat has reached its limit of 20 messages. To go on, ');
      else if (res.status === 429) fail('That’s a lot of messages in a short time. Please wait a minute, or ');
      else if (err === 'session_expired') {
        history = [];
        session = '';
        fail('This chat timed out, so I’ve started a new one. Ask again, or ');
      } else if (err === 'verification') fail('I couldn’t verify this browser. Please try again, or ');
      else fail('Something went wrong on my side. You can ');
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let text = '';
    let sig = '';
    let failed = false;
    let handoff: Handoff | null = null;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let cut: number;
      while ((cut = buffer.indexOf('\n\n')) >= 0) {
        const line = buffer.slice(0, cut);
        buffer = buffer.slice(cut + 2);
        if (!line.startsWith('data: ')) continue;
        const ev = JSON.parse(line.slice(6)) as { t: string; v?: unknown; session?: string; sig?: string };
        if (ev.t === 'text' && typeof ev.v === 'string') {
          text += ev.v;
          reply.textContent = text;
          scrollDown();
        } else if (ev.t === 'handoff') handoff = ev.v as Handoff;
        else if (ev.t === 'done') {
          session = ev.session || session;
          sig = ev.sig ?? '';
        } else if (ev.t === 'error') failed = true;
      }
    }
    if (failed || !sig) return fail('Something went wrong on my side. You can ');

    const final = text.trim();
    reply.textContent = final;
    history.push({ role: 'assistant', content: final, sig });
    announce(final);
    if (handoff) {
      pending = handoff;
      showHandoff();
    }
  } catch {
    fail('I couldn’t reach the assistant. You can ');
  } finally {
    busy = false;
    updateMeta();
    if (!offline) input.focus();
  }
}

quick.addEventListener('click', (e) => {
  const b = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('button[data-q]') : null;
  if (!b) return;
  if (b.dataset.q === 'Talk to Niño') {
    bubble('u', b.dataset.q);
    note([
      'Niño replies in writing within one working day. The quickest way is to ',
      { text: 'send your project details', href: '/#contact' },
      '; I’ll fill in what we’ve talked about. Or message him on ',
      { text: 'Messenger', href: site.messenger },
      '.',
    ]);
    showHandoff();
    return;
  }
  void send(b.dataset.q ?? '');
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  void send(input.value);
});
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    void send(input.value);
  }
});
input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  updateMeta();
});
dlg.querySelector('[data-chat-close]')?.addEventListener('click', () => dlg.close());
dlg.querySelector('[data-chat-send-details]')?.addEventListener('click', handOff);
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) dlg.close();
});
dlg.addEventListener('close', () => opener?.focus());

export function open(from: HTMLElement) {
  opener = from;
  if (!dlg.open) {
    dlg.showModal();
    track('chat_open');
  }
  updateMeta();
  input.focus();
  widget?.mount().catch(() => undefined);
}
