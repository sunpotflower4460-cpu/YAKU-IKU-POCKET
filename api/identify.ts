import { dependenciesFromEnv, handleIdentify } from '../server/identify';

// Built once per instance so the local-development counter survives requests.
const dependencies = dependenciesFromEnv(process.env);

/** Seconds. Longer than the 20 s provider timeout plus photo re-encoding. */
export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  if (!dependencies) {
    console.warn('[identify] not configured: check the environment variables in .env.example');
    return Response.json({ error: 'not_configured' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  return handleIdentify(request, dependencies);
}
