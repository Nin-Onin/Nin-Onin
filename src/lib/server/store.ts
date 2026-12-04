/**
 * Counters for rate limits and the chatbot's monthly spend.
 * Uses Upstash Redis over its REST API when configured (shared across all serverless instances);
 * otherwise an in-memory map, which only holds per instance and is meant for local development.
 */
import { getSecret } from 'astro:env/server';

export interface Store {
  kind: 'upstash' | 'memory';
  /** Increments a counter (creating it with the given TTL) and returns the new value. */
  incr(key: string, by: number, ttlSec: number): Promise<number>;
  get(key: string): Promise<number>;
  /** Sets a flag if absent. Returns true the first time only. */
  once(key: string, ttlSec: number): Promise<boolean>;
}

function upstash(url: string, token: string): Store {
  const call = async (commands: (string | number)[][]) => {
    const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`store ${res.status}`);
    return (await res.json()) as { result: unknown; error?: string }[];
  };
  return {
    kind: 'upstash',
    async incr(key, by, ttlSec) {
      const r = await call([
        ['SET', key, '0', 'EX', ttlSec, 'NX'],
        ['INCRBY', key, Math.round(by)],
      ]);
      return Number(r[1]?.result ?? 0);
    },
    async get(key) {
      const r = await call([['GET', key]]);
      return Number(r[0]?.result ?? 0);
    },
    async once(key, ttlSec) {
      const r = await call([['SET', key, '1', 'EX', ttlSec, 'NX']]);
      return r[0]?.result === 'OK';
    },
  };
}

function memory(): Store {
  const m = new Map<string, { v: number; exp: number }>();
  const live = (key: string) => {
    const e = m.get(key);
    if (e && e.exp < Date.now()) {
      m.delete(key);
      return undefined;
    }
    return e;
  };
  return {
    kind: 'memory',
    async incr(key, by, ttlSec) {
      const e = live(key) ?? { v: 0, exp: Date.now() + ttlSec * 1000 };
      e.v += by;
      m.set(key, e);
      return e.v;
    },
    async get(key) {
      return live(key)?.v ?? 0;
    },
    async once(key, ttlSec) {
      if (live(key)) return false;
      m.set(key, { v: 1, exp: Date.now() + ttlSec * 1000 });
      return true;
    },
  };
}

let instance: Store | undefined;

export function store(): Store {
  if (instance) return instance;
  const url = getSecret('UPSTASH_REDIS_REST_URL') ?? getSecret('KV_REST_API_URL');
  const token = getSecret('UPSTASH_REDIS_REST_TOKEN') ?? getSecret('KV_REST_API_TOKEN');
  instance = url && token ? upstash(url, token) : memory();
  return instance;
}

/** Fixed-window rate limit. Returns true while the caller is under the limit. Fails open if the store is down. */
export async function underLimit(scope: string, id: string, max: number, windowSec: number): Promise<boolean> {
  const win = Math.floor(Date.now() / 1000 / windowSec);
  try {
    return (await store().incr(`rl:${scope}:${id}:${win}`, 1, windowSec + 5)) <= max;
  } catch (err) {
    console.error('rate limit store error', err);
    return true;
  }
}
