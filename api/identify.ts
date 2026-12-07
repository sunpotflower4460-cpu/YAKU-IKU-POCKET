import { handleIdentify, identifyDependencies } from '../server/identify';

const dependencies = identifyDependencies(process.env);
const allowedOrigins = new Set((process.env.IDENTIFY_ALLOWED_ORIGINS ?? '').split(',').map((origin) => origin.trim()).filter(Boolean));

export const maxDuration = 60;

function headersFor(request: Request) {
  const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' });
  const origin = request.headers.get('origin');
  if (origin && (origin === new URL(request.url).origin || allowedOrigins.has(origin))) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  return headers;
}

export function OPTIONS(request: Request): Response {
  return new Response(null, { status: 204, headers: headersFor(request) });
}

export async function POST(request: Request): Promise<Response> {
  const headers = headersFor(request);
  if (request.headers.has('origin') && !headers.has('Access-Control-Allow-Origin')) {
    return Response.json({ error: 'invalid_request' }, { status: 403, headers });
  }
  if (!dependencies) return Response.json({ error: 'not_configured' }, { status: 503, headers });
  const response = await handleIdentify(request, dependencies);
  headers.forEach((value: string, key: string) => response.headers.set(key, value));
  return response;
}
