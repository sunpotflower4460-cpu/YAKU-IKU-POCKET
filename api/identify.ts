import { dependenciesFromEnv, handleIdentify } from '../server/identify';

// Built once per instance so the local-development counter survives requests.
const dependencies = dependenciesFromEnv(process.env);

export async function POST(request: Request): Promise<Response> {
  if (!dependencies) {
    return Response.json({ error: 'not_configured' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  return handleIdentify(request, dependencies);
}
