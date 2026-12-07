import { createHash } from 'node:crypto';

export type RateDecision = 'ok' | 'rate_limited' | 'unavailable';

export type RateLimiter = {
  /** Counted for every well-formed request, before any work is done for it. */
  client: (clientAddress: string, now?: Date) => Promise<RateDecision>;
  /** Counted only when a paid provider call is about to be made. */
  providerCall: (now?: Date) => Promise<RateDecision>;
};

/** Adds one to `key`, which expires `ttlSeconds` after its first use. */
export type Counter = (key: string, ttlSeconds: number) => Promise<number>;

export type RateLimits = { perClientPerHour: number; perClientPerDay: number; totalPerDay: number };

const HOUR_SECONDS = 60 * 60;
const DAY_SECONDS = 24 * HOUR_SECONDS;

/**
 * Per-client hourly and daily limits plus a daily total that caps provider cost.
 * The client address is only stored as a salted hash that changes with the
 * period counted, so counters cannot be linked into a lasting identifier (§7.3).
 */
export function createRateLimiter(count: Counter, limits: RateLimits, salt: string): RateLimiter {
  async function within(key: string, ttlSeconds: number, limit: number): Promise<RateDecision> {
    try {
      return (await count(key, ttlSeconds)) > limit ? 'rate_limited' : 'ok';
    } catch (error) {
      // Transport error messages can contain URLs or request details.
      console.warn('[identify] rate store failed:', error instanceof Error ? error.name : 'unknown');
      // Without a working counter the cost ceiling cannot be enforced.
      return 'unavailable';
    }
  }

  return {
    client: async (clientAddress, now = new Date()) => {
      const day = now.toISOString().slice(0, 10);
      const hour = now.toISOString().slice(0, 13);
      const hash = (period: string) =>
        createHash('sha256').update(`${salt}|${period}|${clientAddress}`).digest('hex').slice(0, 32);
      const hourly = await within(`identify:client:${hash(hour)}`, HOUR_SECONDS, limits.perClientPerHour);
      if (hourly !== 'ok') return hourly;
      return within(`identify:client-day:${hash(day)}`, DAY_SECONDS, limits.perClientPerDay);
    },
    providerCall: (now = new Date()) =>
      within(`identify:day:${now.toISOString().slice(0, 10)}`, DAY_SECONDS, limits.totalPerDay),
  };
}

/** Counter shared by all function instances, using the Upstash Redis REST API. */
export function upstashCounter(url: string, token: string, fetcher: typeof fetch = fetch): Counter {
  return async (key, ttlSeconds) => {
    const response = await fetcher(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([['INCR', key], ['EXPIRE', key, ttlSeconds, 'NX']]),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error(`Rate store HTTP ${response.status}`);
    const results = (await response.json()) as { result?: unknown; error?: string }[];
    const total = results[0]?.result;
    if (typeof total !== 'number' || results[1]?.error) throw new Error('Rate store rejected the update');
    return total;
  };
}

/** Per-instance counter for local development only. */
export function memoryCounter(now: () => number = Date.now): Counter {
  const entries = new Map<string, { total: number; expiresAt: number }>();
  return async (key, ttlSeconds) => {
    const current = entries.get(key);
    const entry = current && current.expiresAt > now() ? current : { total: 0, expiresAt: now() + ttlSeconds * 1000 };
    entry.total += 1;
    entries.set(key, entry);
    return entry.total;
  };
}
