import { collectPlantNews } from '../server/plantNews';
import { NEWS_SOURCE_IDS } from '../src/data/plantNews';

export async function GET(): Promise<Response> {
  const snapshot = await collectPlantNews();
  const failed = snapshot.unavailable.length === NEWS_SOURCE_IDS.length;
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
