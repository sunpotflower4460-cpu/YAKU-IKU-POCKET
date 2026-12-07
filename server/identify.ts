import { MAX_CAPTURE_PHOTOS, ORGAN_LABEL, type PhotoOrgan } from '../src/types/capture';
import {
  AI_CONSENT_VERSION, MAX_IDENTIFY_BODY_BYTES, type IdentifyErrorCode, type IdentifyPhoto,
} from '../src/types/identifyProtocol';
import type { PhotoIssue } from '../src/types/plantIdentification';
import { assessIdentificationPhoto, type PreparedPhoto } from './identificationPhotos';
import { resolveIdentification } from './plantIdentification';
import {
  createRateLimiter, memoryCounter, upstashCounter, type RateDecision, type RateLimiter,
} from './rateLimit';
import { claudeVision, plantNetVision, VisionServiceError, type PlantVision, type VisionObservation } from './visionProviders';

export type IdentifyDependencies = {
  providers: PlantVision[];
  rateLimit: RateLimiter;
  clientAddress: (request: Request) => string;
  resolve: typeof resolveIdentification;
};

class RequestError extends Error {
  constructor(readonly status: number, readonly code: IdentifyErrorCode) {
    super(code);
  }
}

function json(value: unknown, status = 200): Response {
  const headers: Record<string, string> = { 'Cache-Control': 'no-store' };
  if (status === 429) headers['Retry-After'] = '3600';
  return Response.json(value, { status, headers });
}

async function readPhotos(request: Request): Promise<IdentifyPhoto[]> {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    throw new RequestError(415, 'invalid_request');
  }
  if (Number(request.headers.get('content-length')) > MAX_IDENTIFY_BODY_BYTES) throw new RequestError(413, 'too_large');

  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, 'invalid_request');
  const chunks: Uint8Array[] = [];
  let read = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      read += value.byteLength;
      if (read > MAX_IDENTIFY_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        throw new RequestError(413, 'too_large');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new RequestError(400, 'invalid_request');
  }
  if (!parsed || typeof parsed !== 'object') throw new RequestError(400, 'invalid_request');
  const { consentVersion, photos } = parsed as { consentVersion?: unknown; photos?: unknown };
  if (consentVersion !== AI_CONSENT_VERSION) throw new RequestError(403, 'consent_required');
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > MAX_CAPTURE_PHOTOS) {
    throw new RequestError(400, 'invalid_request');
  }
  return photos.map((photo) => {
    if (!photo || typeof photo.data !== 'string' || typeof photo.organ !== 'string' ||
        !Object.hasOwn(ORGAN_LABEL, photo.organ)) {
      throw new RequestError(400, 'invalid_request');
    }
    return { data: photo.data, organ: photo.organ as PhotoOrgan };
  });
}

function enforceRateLimit(decision: RateDecision) {
  if (decision === 'rate_limited') throw new RequestError(429, 'rate_limited');
  if (decision === 'unavailable') throw new RequestError(503, 'not_configured');
}

export async function handleIdentify(request: Request, dependencies: IdentifyDependencies): Promise<Response> {
  try {
    const photos = await readPhotos(request);
    enforceRateLimit(await dependencies.rateLimit.client(dependencies.clientAddress(request)));

    const prepared: PreparedPhoto[] = [];
    const excludedPhotos: PhotoIssue[] = [];
    for (const [photoIndex, candidate] of photos.entries()) {
      const result = await assessIdentificationPhoto(candidate);
      if ('invalid' in result) excludedPhotos.push({ photoIndex, kind: 'unreadable' });
      else if ('issue' in result) excludedPhotos.push({ photoIndex, kind: result.issue });
      else if (prepared.some(({ image }) => image.equals(result.photo.image))) {
        excludedPhotos.push({ photoIndex, kind: 'duplicate' });
      } else {
        prepared.push(result.photo);
      }
    }
    if (!prepared.length) {
      if (photos.length === 1 && excludedPhotos[0]?.kind === 'unreadable') return json({ status: 'invalid_photo', photoIndex: 0 });
      return json({ status: 'photo_quality', excludedPhotos });
    }

    enforceRateLimit(await dependencies.rateLimit.providerCall());
    const results = await Promise.allSettled(dependencies.providers.map((provider) => provider(prepared)));
    const available: VisionObservation[] = results.flatMap((result) => result.status === 'fulfilled' ? [result.value] : []);
    // A failed source may fall back to a usable observation from the other
    // provider. An empty observation from a model cannot hide a failed source.
    if (!available.length || (available.every(({ proposals, subjectCategory }) => !proposals.length && !subjectCategory) &&
        results.some((result) => result.status === 'rejected'))) {
      if (results.some((result) => result.status === 'rejected' &&
        result.reason instanceof VisionServiceError && result.reason.httpStatus === 429)) {
        throw new RequestError(429, 'rate_limited');
      }
      throw new RequestError(502, 'provider_error');
    }
    const outcome = await dependencies.resolve(available, prepared);
    return json({ ...outcome, excludedPhotos });
  } catch (error) {
    if (error instanceof RequestError) return json({ error: error.code }, error.status);
    // Provider errors can contain URLs with API keys or image inputs.
    return json({ error: 'provider_error' }, 502);
  }
}

function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** Each configured service can make at most one request per counted scan. */
export function identifyDependencies(env: NodeJS.ProcessEnv): IdentifyDependencies | undefined {
  const providers: PlantVision[] = [];
  if (env.PLANTNET_API_KEY) providers.push(plantNetVision(env.PLANTNET_API_KEY));
  if (env.ANTHROPIC_API_KEY) providers.push(claudeVision(env.ANTHROPIC_API_KEY, env.IDENTIFY_MODEL));
  if (!providers.length) return undefined;

  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, IDENTIFY_RATE_SALT: salt } = env;
  const hosted = Boolean(env.VERCEL || env.VERCEL_ENV);
  const local = env.IDENTIFY_LOCAL_DEVELOPMENT === '1' && env.NODE_ENV !== 'production' && !hosted;
  const counter = url && token && salt ? upstashCounter(url, token) : local ? memoryCounter() : undefined;
  if (!counter) return undefined;

  return {
    providers,
    rateLimit: createRateLimiter(counter, {
      perClientPerHour: positiveInteger(env.IDENTIFY_LIMIT_PER_CLIENT_HOUR, 20),
      perClientPerDay: positiveInteger(env.IDENTIFY_LIMIT_PER_CLIENT_DAY, 60),
      totalPerDay: positiveInteger(env.IDENTIFY_LIMIT_PER_DAY, 300),
    }, salt ?? 'local-development'),
    clientAddress: (request) => hosted ? request.headers.get('x-real-ip') ?? 'unknown' : 'shared',
    resolve: resolveIdentification,
  };
}
