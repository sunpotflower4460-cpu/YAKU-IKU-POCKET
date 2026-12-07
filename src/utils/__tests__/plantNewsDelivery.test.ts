/** @jest-environment node */
import { NEWS_SOURCE_IDS, type PlantNewsSnapshot } from '../../data/plantNews';
import { fetchPlantNews, plantNewsEndpoints } from '../plantNewsDelivery';

const endpoints = plantNewsEndpoints('/api/plant-news');
const now = Date.parse('2026-11-29T01:00:00Z');
const snapshot: PlantNewsSnapshot = {
  checkedAt: '2026-11-29T00:00:00Z',
  unavailable: [],
  items: [{ source: 'makino', title: '柑橘類の果実が見ごろです', publishedOn: '2026-11-27', url: 'https://makinomigoro.jp/guide/123/' }],
};

function fetchNews(fetcher: typeof fetch, signal = new AbortController().signal) {
  return fetchPlantNews(endpoints, signal, fetcher, now);
}

describe('plant news delivery', () => {
  afterEach(() => jest.useRealTimers());

  it('reads only the primary endpoint when it responds successfully', async () => {
    const fetcher = jest.fn(async () => Response.json(snapshot));
    await expect(fetchNews(fetcher)).resolves.toEqual({ snapshot, mode: 'live' });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(endpoints[0], { signal: expect.any(AbortSignal) });
  });

  it.each([
    ['HTTP 503', () => new Response(null, { status: 503 })],
    ['unparseable HTML', () => new Response('<html>Deployment sign-in</html>')],
    ['all official sources unavailable', () => Response.json({ ...snapshot, items: [], unavailable: NEWS_SOURCE_IDS })],
  ] as const)('uses the first backup for %s', async (_description, failure) => {
    const fetcher = jest.fn(async () => Response.json(snapshot)).mockImplementationOnce(async () => failure());
    await expect(fetchNews(fetcher)).resolves.toEqual({ snapshot, mode: 'backup' });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher).toHaveBeenNthCalledWith(2, endpoints[1], { signal: expect.any(AbortSignal), cache: 'no-cache' });
  });

  it('tries the second backup if the first one fails', async () => {
    const fetcher = jest.fn(async () => Response.json(snapshot))
      .mockRejectedValueOnce(new TypeError('Network request failed'))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    await expect(fetchNews(fetcher)).resolves.toEqual({ snapshot, mode: 'backup' });
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(fetcher).toHaveBeenNthCalledWith(3, endpoints[2], { signal: expect.any(AbortSignal), cache: 'no-cache' });
  });

  it('switches after a timeout even when the primary request never settles', async () => {
    jest.useFakeTimers();
    // `typeof fetch` is overloaded, so spell out the arguments the delivery uses.
    const fetcher = jest.fn(
      async (_input: unknown, _init?: RequestInit) => Response.json(snapshot),
    ).mockImplementationOnce(() => new Promise<Response>(() => {}));
    const delivery = fetchNews(fetcher);
    await jest.advanceTimersByTimeAsync(9000);
    await expect(delivery).resolves.toEqual({ snapshot, mode: 'backup' });
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });

  it('stops trying delivery endpoints when the screen loses focus', async () => {
    const controller = new AbortController();
    const fetcher = jest.fn(() => new Promise<Response>(() => {}));
    const delivery = fetchNews(fetcher, controller.signal);
    controller.abort();
    await expect(delivery).resolves.toBeUndefined();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('prefers freshly checked data and identifies an older fallback as saved', async () => {
    const stale = { ...snapshot, checkedAt: '2026-11-27T00:00:00Z' };
    const fetcher = jest.fn(async () => Response.json(stale));
    fetcher.mockImplementationOnce(async () => Response.json(stale)).mockImplementationOnce(async () => Response.json(snapshot));
    await expect(fetchNews(fetcher)).resolves.toEqual({ snapshot, mode: 'backup' });
    fetcher.mockClear();
    await expect(fetchNews(fetcher)).resolves.toEqual({ snapshot: stale, mode: 'saved' });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('prioritizes configured HTTPS backups and deduplicates endpoints', () => {
    expect(plantNewsEndpoints(endpoints[0], ` http://insecure.test, https://backup.example/news.json, ${endpoints[1]} `))
      .toEqual([endpoints[0], 'https://backup.example/news.json', endpoints[1], endpoints[2]]);
  });
});
