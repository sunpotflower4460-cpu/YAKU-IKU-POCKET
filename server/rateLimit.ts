import { createHash } from 'node:crypto';

export type RateDecision = 'ok' | 'rate_limited' | 'unavailable';
export type RateLimiter = (clientAddress: string, now?: Date) => Promise<RateDecision>;

/** Adds one to `key`, which expires `ttlSeconds` after its first use. */
export type Counter = (key: string, ttlSeconds: number) => Promise<number>;

export type RateLimits = { perClientPerHour: number; totalPerDay: number };

const HOUR_SECONDS = 60 * 60;
const DAY_SECONDS = 24 * HOUR_SECONDS;

/**
 * Per-client hourly limit plus a daily total that caps provider cost. The client
 * address is only stored as a salted hash that changes every hour, so counters
 * cannot be linked into a lasting identifier (§7.3).
 */
export function createRateLimiter(count: Counter, limits: RateLimits, salt: string): RateLimiter {
  return async (clientAddress, now = new Date()) => {
    const hour = now.toISOString().slice(0, 13);
    const client = createHash('sha256').update(`${salt}|${hour}|${clientAddress}`).digest('hex').slice(0, 32);
    try {
      if ((await count(`identify:client:${client}`, HOUR_SECONDS)) > limits.perClientPerHour) {
        return 'rate_limited';
      }
      // Counted after the client check so one blocked client cannot use up the day.
      if ((await count(`identify:day:${now.toISOString().slice(0, 10)}`, DAY_SECONDS)) > limits.totalPerDay) {
        return 'rate_limited';
      }
      return 'ok';
    } catch {
      // Without a working counter the cost ceiling cannot be enforced.
      return 'unavailable';
    }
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
