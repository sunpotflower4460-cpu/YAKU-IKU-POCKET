import { collectPlantNews } from '../server/plantNews';
import { hasUsableNews, PlantNewsSnapshot } from '../src/data/plantNews';

const MEMO_MS = 5 * 60 * 1000;
let memo: { snapshot: PlantNewsSnapshot; at: number } | undefined;
let pending: Promise<PlantNewsSnapshot> | undefined;

/** Reuse a recent result so repeated requests do not hammer the official sites. */
async function recentNews(): Promise<PlantNewsSnapshot> {
  if (memo && Date.now() - memo.at < MEMO_MS) return memo.snapshot;
  pending ??= collectPlantNews().finally(() => {
    pending = undefined;
  });
  const snapshot = await pending;
  memo = { snapshot, at: Date.now() };
  return snapshot;
}

export async function GET(request?: Request): Promise<Response> {
  // A query string would create a new CDN cache key for the same content.
  if (request && new URL(request.url, 'http://localhost').search) {
    return Response.json({ error: 'invalid_request' }, { status: 400 });
  }
  const snapshot = await recentNews();
  const failed = !hasUsableNews(snapshot);
  return Response.json(snapshot, {
    status: failed ? 503 : 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': failed ? 'no-store' : 'public, max-age=0, must-revalidate',
      ...(failed ? { 'Retry-After': '300' } : {
        'Vercel-CDN-Cache-Control': snapshot.unavailable.length
          ? 'public, s-maxage=300'
          : 'public, s-maxage=3600, stale-while-revalidate=3600',
      }),
    },
  });
}
