import { hasUsableNews, NEWS_REFRESH_MS, parsePlantNewsSnapshot, type PlantNewsSnapshot } from '../data/plantNews';

const BACKUP_URLS = [
  'https://raw.githubusercontent.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/plant-news-feed/plant-news.json',
  'https://cdn.jsdelivr.net/gh/sunpotflower4460-cpu/YAKU-IKU-POCKET@plant-news-feed/plant-news.json',
];
const MAX_CURRENT_AGE = 48 * NEWS_REFRESH_MS;
const MAX_CLOCK_SKEW = 5 * 60 * 1000;
const PRIMARY_TIMEOUT = 9000;
const BACKUP_TIMEOUT = 3500;

export type NewsDeliveryMode = 'live' | 'backup' | 'saved';
type NewsDelivery = { snapshot: PlantNewsSnapshot; mode: NewsDeliveryMode };

export function plantNewsEndpoints(primary: string, configuredBackups = ''): string[] {
  const custom = configuredBackups.split(',').map((url) => url.trim()).filter((url) => /^https:\/\/[^/\s]+/.test(url));
  return [...new Set([primary, ...custom, ...BACKUP_URLS])];
}

async function readEndpoint(url: string, signal: AbortSignal, backup: boolean, fetcher: typeof fetch) {
  const request = new AbortController();
  let cancel = () => request.abort();
  const interrupted = new Promise<undefined>((resolve) => {
    cancel = () => {
      request.abort();
      resolve(undefined);
    };
  });

  async function read() {
    const response = await fetcher(url, {
      signal: request.signal,
      // Revalidate the browser cache because a relay can advertise a long max-age.
      ...(backup ? { cache: 'no-cache' } : {}),
    });
    return response.ok ? parsePlantNewsSnapshot(await response.json()) : undefined;
  }

  const timeout = setTimeout(cancel, backup ? BACKUP_TIMEOUT : PRIMARY_TIMEOUT);
  signal.addEventListener('abort', cancel);
  try {
    return await Promise.race([read(), interrupted]);
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}

export async function fetchPlantNews(
  endpoints: string[],
  signal: AbortSignal,
  fetcher = fetch,
  now = Date.now(),
): Promise<NewsDelivery | undefined> {
  let saved: PlantNewsSnapshot | undefined;
  let aheadOfClock: PlantNewsSnapshot | undefined;
  for (const [index, url] of endpoints.entries()) {
    if (signal.aborted) return undefined;
    const snapshot = await readEndpoint(url, signal, index > 0, fetcher);
    if (signal.aborted) return undefined;
    if (!snapshot || !hasUsableNews(snapshot)) continue;

    const checkedAt = Date.parse(snapshot.checkedAt);
    const age = now - checkedAt;
    if (age < -MAX_CLOCK_SKEW) {
      // Probably a slow device clock. Use it only when nothing else is available.
      aheadOfClock ??= snapshot;
      continue;
    }
    if (age <= MAX_CURRENT_AGE) return { snapshot, mode: index === 0 ? 'live' : 'backup' };
    if (!saved || checkedAt > Date.parse(saved.checkedAt)) saved = snapshot;
  }
  const fallback = saved ?? aheadOfClock;
  return fallback ? { snapshot: fallback, mode: 'saved' } : undefined;
}
