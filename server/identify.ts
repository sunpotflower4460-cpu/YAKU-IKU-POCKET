// Stateless identification proxy (APP_STORE_RELEASE_FINALIZATION.md §7). Photos,
// prompts, and model responses are never stored or logged.

import Anthropic from '@anthropic-ai/sdk';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';

import { AI_CONSENT_VERSION } from '../src/constants/ai';
import {
  buildIdentifyPrompt,
  IdentifyErrorCode,
  MODEL_OUTPUT_SCHEMA,
  parseModelOutput,
  PHOTO_ORGANS,
} from '../src/shared/identification';
import { MAX_CAPTURE_PHOTOS, PhotoOrgan } from '../src/types/capture';
import { createRateLimiter, memoryCounter, RateDecision, RateLimiter, upstashCounter } from './rateLimit';

/** Below the 4.5 MB request limit of the hosting platform. */
export const MAX_BODY_BYTES = 4_000_000;
export const MAX_PHOTO_BYTES = 1_500_000;
// The app sends at most 1280 px on the long edge (about 1.6 MP).
const MAX_INPUT_PIXELS = 8_000_000;
const MAX_EDGE = 1568;
const PROVIDER_TIMEOUT_MS = 20_000;
export const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';

type MessagesClient = Pick<Anthropic['messages'], 'create'>;

export type IdentifyDependencies = {
  messages: MessagesClient;
  rateLimit: RateLimiter;
  model: string;
  log?: (entry: Record<string, string | number>) => void;
};

class Rejection extends Error {
  constructor(
    readonly status: number,
    readonly code: IdentifyErrorCode,
    readonly extra: Record<string, number> = {}
  ) {
    super(code);
  }
}

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readRequest(request: Request): Promise<{ data: string; organ: PhotoOrgan }[]> {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    throw new Rejection(415, 'invalid_request');
  }
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) throw new Rejection(413, 'too_large');
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) throw new Rejection(413, 'too_large');

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Rejection(400, 'invalid_request');
  }
  const { consentVersion, photos } = (body ?? {}) as { consentVersion?: unknown; photos?: unknown };
  if (consentVersion !== AI_CONSENT_VERSION) throw new Rejection(403, 'consent_required');
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > MAX_CAPTURE_PHOTOS) {
    throw new Rejection(400, 'invalid_request');
  }
  return photos.map((photo, photoIndex) => {
    const { data, organ } = (photo ?? {}) as { data?: unknown; organ?: unknown };
    if (typeof data !== 'string' || !PHOTO_ORGANS.includes(organ as PhotoOrgan)) {
      throw new Rejection(400, 'invalid_photo', { photoIndex });
    }
    return { data, organ: organ as PhotoOrgan };
  });
}

/** Decode, bound, and re-encode a photo. The new JPEG carries no metadata. */
export async function reencodePhoto(data: string, photoIndex: number): Promise<string> {
  const invalid = new Rejection(400, 'invalid_photo', { photoIndex });
  if (data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw invalid;
  const input = Buffer.from(data, 'base64');
  if (input.length > MAX_PHOTO_BYTES) throw new Rejection(413, 'too_large');
  try {
    const image = sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' });
    const { format } = await image.metadata();
    if (format !== 'jpeg' && format !== 'png') throw invalid;
    const output = await image
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
    return output.toString('base64');
  } catch {
    throw invalid;
  }
}

async function askModel(
  { messages, model }: IdentifyDependencies,
  photos: { data: string; organ: PhotoOrgan }[]
) {
  const response = await messages.create(
    {
      model,
      max_tokens: 1024,
      output_config: { format: { type: 'json_schema', schema: MODEL_OUTPUT_SCHEMA } },
      messages: [
        {
          role: 'user',
          content: [
            ...photos.map(({ data }) => ({
              type: 'image' as const,
              source: { type: 'base64' as const, media_type: 'image/jpeg' as const, data },
            })),
            { type: 'text' as const, text: buildIdentifyPrompt(photos.map(({ organ }) => organ)) },
          ],
        },
      ],
    },
    // No automatic retries: each attempt costs money and the app can try again.
    { timeout: PROVIDER_TIMEOUT_MS, maxRetries: 0 }
  );
  if (!('stop_reason' in response) || response.stop_reason !== 'end_turn') {
    throw new Rejection(502, 'provider_error');
  }
  const block = response.content.find((item) => item.type === 'text');
  if (!block || block.type !== 'text') throw new Rejection(502, 'provider_error');
  return parseModelOutput(block.text);
}

function enforce(decision: RateDecision): void {
  if (decision === 'rate_limited') throw new Rejection(429, 'rate_limited');
  if (decision === 'unavailable') throw new Rejection(503, 'not_configured');
}

/** A cause for the operator's log: error class and upstream status, no content. */
function describeFailure(error: unknown): string {
  if (error instanceof Rejection) return error.code;
  if (error instanceof Anthropic.APIError) return `${error.constructor.name}:${error.status ?? 'none'}`;
  return error instanceof Error ? error.constructor.name : 'unknown';
}

function toRejection(error: unknown): Rejection {
  if (error instanceof Rejection) return error;
  if (error instanceof Anthropic.APIConnectionTimeoutError) return new Rejection(504, 'timeout');
  if (error instanceof Anthropic.RateLimitError) return new Rejection(429, 'rate_limited');
  return new Rejection(502, 'provider_error');
}

export async function handleIdentify(request: Request, dependencies: IdentifyDependencies): Promise<Response> {
  const started = Date.now();
  const requestId = randomUUID();
  const log = dependencies.log ?? ((entry) => console.log(JSON.stringify(entry)));
  let bytes = 0;
  let response: Response;
  let reason: string | undefined;
  try {
    const photos = await readRequest(request);
    bytes = photos.reduce((total, photo) => total + photo.data.length, 0);

    // Vercel sets x-real-ip itself; a caller cannot choose it.
    const address = request.headers.get('x-real-ip') ?? 'unknown';
    enforce(await dependencies.rateLimit.client(address));

    const clean: { data: string; organ: PhotoOrgan }[] = [];
    // One at a time keeps decoded images from piling up in memory.
    for (const [index, photo] of photos.entries()) {
      clean.push({ organ: photo.organ, data: await reencodePhoto(photo.data, index) });
    }
    // Unreadable photos are rejected above and do not use up the shared total.
    enforce(await dependencies.rateLimit.providerCall());
    response = json(await askModel(dependencies, clean));
  } catch (error) {
    reason = describeFailure(error);
    const rejection = toRejection(error);
    response = json(
      { error: rejection.code, ...rejection.extra },
      rejection.status,
      rejection.status === 429 ? { 'Retry-After': '3600' } : {}
    );
  }
  log({
    event: 'identify',
    requestId,
    status: response.status,
    latencyMs: Date.now() - started,
    model: dependencies.model,
    requestBytes: bytes,
    ...(reason ? { reason } : {}),
  });
  return response;
}

function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Dependencies from the server environment, or `undefined` when the deployment
 * lacks the key or, on Vercel, the shared rate store.
 */
export function dependenciesFromEnv(env: NodeJS.ProcessEnv): IdentifyDependencies | undefined {
  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey) return undefined;
  const storeUrl = env.UPSTASH_REDIS_REST_URL;
  const storeToken = env.UPSTASH_REDIS_REST_TOKEN;
  const shared = storeUrl && storeToken ? upstashCounter(storeUrl, storeToken) : undefined;
  const deployed = Boolean(env.VERCEL_ENV && env.VERCEL_ENV !== 'development');
  // A deployment needs the shared counter and a private salt for client hashes.
  if (deployed && (!shared || !env.IDENTIFY_RATE_SALT)) return undefined;

  return {
    messages: new Anthropic({ apiKey }).messages,
    model: env.IDENTIFY_MODEL || DEFAULT_MODEL,
    rateLimit: createRateLimiter(
      shared ?? memoryCounter(),
      {
        perClientPerHour: positiveInteger(env.IDENTIFY_LIMIT_PER_CLIENT_HOUR, 20),
        perClientPerDay: positiveInteger(env.IDENTIFY_LIMIT_PER_CLIENT_DAY, 60),
        totalPerDay: positiveInteger(env.IDENTIFY_LIMIT_PER_DAY, 300),
      },
      env.IDENTIFY_RATE_SALT || 'local-development'
    ),
  };
}
