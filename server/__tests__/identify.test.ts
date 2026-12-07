/** @jest-environment node */
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { AI_CONSENT_VERSION, MAX_IDENTIFY_BODY_BYTES, type IdentifyPhoto } from '../../src/types/identifyProtocol';
import { handleIdentify, identifyDependencies, type IdentifyDependencies } from '../identify';
import { assessIdentificationPhoto, type PreparedPhoto } from '../identificationPhotos';
import { claudeVision, plantNetVision, VisionServiceError, type PlantVision } from '../visionProviders';
import { createRateLimiter, memoryCounter, upstashCounter } from '../rateLimit';

let reference: Buffer;

beforeAll(async () => {
  reference = await readFile('assets/field-guide/yatsude-leaves.jpg');
});

function picture(image: Buffer, organ: IdentifyPhoto['organ'] = 'leaf'): IdentifyPhoto {
  return { data: image.toString('base64'), organ };
}

function request(photos: IdentifyPhoto[], consentVersion = AI_CONSENT_VERSION) {
  return new Request('https://app.example/api/identify', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ consentVersion, photos }),
  });
}

function deps() {
  const plantnet = jest.fn(async (): ReturnType<PlantVision> => ({
    provider: 'plantnet', proposals: [{ scientificName: 'Fatsia japonica', rank: 'species', score: 0.93 }],
  }));
  const fallback = jest.fn(async (): ReturnType<PlantVision> => ({
    provider: 'claude', subjectCategory: 'vascular_plant', proposals: [],
  }));
  return {
    plantnet, fallback,
    providers: [plantnet, fallback],
    rateLimit: { client: jest.fn(async () => 'ok' as const), providerCall: jest.fn(async () => 'ok' as const) },
    clientAddress: () => 'test-user',
    resolve: jest.fn(async () => ({ status: 'unidentified', nextPhoto: 'flower' } as const)),
  } satisfies IdentifyDependencies & { plantnet: unknown; fallback: unknown };
}

async function uniform(value: number) {
  return await sharp({
    create: { width: 640, height: 480, channels: 3, background: { r: value, g: value, b: value } },
  }).jpeg().toBuffer();
}

describe('identification gateway and actual image assessment', () => {
  it.each([
    ['missing consent', () => ({ photos: [picture(reference)] }), 403, 'consent_required'],
    ['no photos', () => ({ consentVersion: AI_CONSENT_VERSION, photos: [] }), 400, 'invalid_request'],
    ['six photos', () => ({ consentVersion: AI_CONSENT_VERSION, photos: Array(6).fill(picture(reference)) }), 400, 'invalid_request'],
    ['unknown organ', () => ({ consentVersion: AI_CONSENT_VERSION, photos: [{ data: 'AAAA', organ: 'invented' }] }), 400, 'invalid_request'],
    ['null photo', () => ({ consentVersion: AI_CONSENT_VERSION, photos: [null] }), 400, 'invalid_request'],
    ['broken JSON', () => '{', 400, 'invalid_request'],
    ['oversized body', () => 'x'.repeat(MAX_IDENTIFY_BODY_BYTES + 1), 413, 'too_large'],
  ])('rejects %s before calling a provider', async (_label, buildBody, status, error) => {
    const dependencies = deps();
    const body = buildBody();
    const input = new Request('https://app.example/api/identify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
    const response = await handleIdentify(input, dependencies);
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error });
    expect(dependencies.plantnet).not.toHaveBeenCalled();
    expect(dependencies.rateLimit.providerCall).not.toHaveBeenCalled();
  });

  it('rejects a non-JSON content type before reading photos', async () => {
    const dependencies = deps();
    const response = await handleIdentify(new Request('https://app.example/api/identify', {
      method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}',
    }), dependencies);
    expect(response.status).toBe(415);
    expect(dependencies.plantnet).not.toHaveBeenCalled();
  });

  it.each(['client', 'providerCall'] as const)('does not call a provider when the %s counter fails closed', async (boundary) => {
    for (const [decision, status] of [['rate_limited', 429], ['unavailable', 503]] as const) {
      const dependencies = deps();
      const rateLimit = { ...dependencies.rateLimit, [boundary]: async () => decision };
      const response = await handleIdentify(request([picture(reference)]), { ...dependencies, rateLimit });
      expect(response.status).toBe(status);
      if (status === 429) expect(response.headers.get('Retry-After')).toBe('3600');
      expect(dependencies.plantnet).not.toHaveBeenCalled();
      expect(dependencies.fallback).not.toHaveBeenCalled();
    }
  });

  it('requires renewed explicit consent before decoding or calling an image provider', async () => {
    const dependencies = deps();
    const response = await handleIdentify(request([picture(reference)], 1), dependencies);
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: 'consent_required' });
    expect(dependencies.rateLimit.client).not.toHaveBeenCalled();
    expect(dependencies.plantnet).not.toHaveBeenCalled();
  });

  it('keeps the real reference image, refreshes JPEG encoding and strips camera metadata', async () => {
    const png = await sharp(reference).resize(800).png().withMetadata({ orientation: 1 }).toBuffer();
    const result = await assessIdentificationPhoto(picture(png, 'whole'));
    expect(result).toHaveProperty('photo.organ', 'whole');
    if (!('photo' in result)) return;
    const metadata = await sharp(result.photo.image).metadata();
    expect(metadata.format).toBe('jpeg');
    expect(metadata.exif).toBeUndefined();
  });

  it('checks low exposure, high exposure, small images and a heavily blurred reference', async () => {
    const redFlower = await readFile('assets/field-guide/spider-lily.jpg');
    const photos = [
      picture(await uniform(8)),
      picture(await uniform(254)),
      picture(await sharp(reference).resize(160).jpeg().toBuffer()),
      picture(await sharp(reference).resize(640).blur(50).jpeg().toBuffer()),
      picture(await sharp(redFlower).resize(800).modulate({ brightness: 0.025 }).jpeg().toBuffer()),
    ];
    const dependencies = deps();
    const response = await handleIdentify(request(photos), dependencies);
    const outcome = await response.json();
    expect(outcome).toMatchObject({
      status: 'photo_quality',
      excludedPhotos: [
        { photoIndex: 0, kind: 'too_dark' },
        { photoIndex: 1, kind: 'too_bright' },
        { photoIndex: 2, kind: 'too_small' },
        { photoIndex: 3, kind: 'detail_missing' },
        { photoIndex: 4, kind: 'too_dark' },
      ],
    });
    expect(dependencies.rateLimit.providerCall).not.toHaveBeenCalled();
    expect(dependencies.plantnet).not.toHaveBeenCalled();
  });

  it('excludes unreadable, low-quality and duplicate photos while sending the useful image once to each service', async () => {
    const dependencies = deps();
    const response = await handleIdentify(request([
      picture(await uniform(8), 'flower'),
      picture(reference, 'leaf'),
      picture(reference, 'stem'),
      { data: 'broken', organ: 'whole' },
    ]), dependencies);
    expect(await response.json()).toMatchObject({
      status: 'unidentified',
      excludedPhotos: [{ photoIndex: 0, kind: 'too_dark' }, { photoIndex: 2, kind: 'duplicate' }, { photoIndex: 3, kind: 'unreadable' }],
    });
    expect(dependencies.plantnet).toHaveBeenCalledWith([{ image: expect.any(Buffer), organ: 'leaf' }]);
    expect(dependencies.fallback).toHaveBeenCalledTimes(1);
    expect(dependencies.rateLimit.providerCall).toHaveBeenCalledTimes(1);
  });

  it('reports the unreadable photo position without contacting an image provider if there are no usable photos', async () => {
    const dependencies = deps();
    const unreadable: IdentifyPhoto = { data: 'broken', organ: 'leaf' };
    const response = await handleIdentify(request([unreadable]), dependencies);
    expect(await response.json()).toEqual({ status: 'invalid_photo', photoIndex: 0 });
    const batchResponse = await handleIdentify(request([unreadable, unreadable]), dependencies);
    expect(await batchResponse.json()).toEqual({ status: 'photo_quality', excludedPhotos: [
      { photoIndex: 0, kind: 'unreadable' }, { photoIndex: 1, kind: 'unreadable' },
    ] });
    expect(dependencies.plantnet).not.toHaveBeenCalled();
  });

  it('preserves the working source when the other provider is rate limited', async () => {
    const dependencies = deps();
    dependencies.plantnet.mockRejectedValue(new VisionServiceError('plantnet', 429));
    const response = await handleIdentify(request([picture(reference)]), dependencies);
    expect(response.status).toBe(200);
    expect(dependencies.resolve).toHaveBeenCalledWith([expect.objectContaining({ provider: 'claude' })], expect.any(Array));
  });

  it('exposes the rate limit if all sources fail, with no provider details', async () => {
    const dependencies = deps();
    dependencies.plantnet.mockRejectedValue(new VisionServiceError('plantnet', 429));
    dependencies.fallback.mockRejectedValue(new Error('Do not disclose'));
    const response = await handleIdentify(request([picture(reference)]), dependencies);
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: 'rate_limited' });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(dependencies.resolve).not.toHaveBeenCalled();
  });

  it('never emits input photos or provider error details to a response or log', async () => {
    const dependencies = deps();
    dependencies.plantnet.mockRejectedValue(new Error('secret-provider-url-and-key'));
    dependencies.fallback.mockRejectedValue(new Error('secret-image-content'));
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const response = await handleIdentify(request([picture(reference)]), dependencies);
      expect(response.status).toBe(502);
      expect(await response.json()).toEqual({ error: 'provider_error' });
      expect(log).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    } finally {
      log.mockRestore(); warn.mockRestore(); error.mockRestore();
    }
  });
});

describe('provider request and response contracts', () => {
  const photos: PreparedPhoto[] = [
    { organ: 'whole', image: Buffer.from('first') },
    { organ: 'flower', image: Buffer.from('second') },
  ];

  it('asks Pl@ntNet to detect each organ and requests the global project with rejection enabled', async () => {
    const fetcher = jest.fn(async (_url: URL, _init: RequestInit) => Response.json({
      results: [{ species: { scientificNameWithoutAuthor: 'Fatsia japonica' }, score: 0.91 }],
    }));
    const result = await plantNetVision('test-key', fetcher as unknown as typeof fetch)(photos);
    const [url, init] = fetcher.mock.calls[0];
    const body = init.body as FormData;
    expect(url.pathname).toBe('/v2/identify/all');
    expect(url.searchParams.get('no-reject')).toBe('false');
    expect(url.searchParams.get('detailed')).toBe('true');
    expect(body.getAll('organs')).toEqual(['auto', 'auto']);
    expect(body.getAll('images')).toHaveLength(2);
    expect(result.proposals).toEqual([{ scientificName: 'Fatsia japonica', rank: 'species', score: 0.91 }]);
  });

  it('reads the provider’s wider results and only uses observed organs matched to uploaded files', async () => {
    const fetcher = jest.fn(async () => Response.json({
      results: [{ species: { scientificNameWithoutAuthor: 'Acer palmatum var. amoenum' }, score: 0.74 }],
      otherResults: {
        genus: [{ score: 0.91, genus: { scientificName: 'Acer' } }],
        family: [{ score: 0.95, family: { scientificName: 'Sapindaceae' } }],
      },
      predictedOrgans: [
        { filename: 'photo-2.jpg', organ: 'flower', score: 0.8 },
        { filename: 'outside-photo.jpg', organ: 'fruit', score: 0.99 },
        { filename: 'photo-1.jpg', organ: 'fruit', score: 0.4 },
      ],
    }));
    const result = await plantNetVision('test-key', fetcher as unknown as typeof fetch)(photos);
    expect(result.proposals).toEqual([
      { scientificName: 'Acer palmatum var. amoenum', rank: 'variety', score: 0.74 },
      { scientificName: 'Acer', rank: 'genus', score: 0.91 },
      { scientificName: 'Sapindaceae', rank: 'family', score: 0.95 },
    ]);
    expect(result.reproductiveParts).toEqual([{ photoIndex: 1, organ: 'flower' }]);
  });

  it('handles only a documented Pl@ntNet specimen rejection as an empty proposal list', async () => {
    const rejected = jest.fn(async () => Response.json({ message: 'Species not found' }, { status: 404 }));
    const notFound = jest.fn(async () => Response.json({ message: 'Unknown project' }, { status: 404 }));
    await expect(plantNetVision('test-key', rejected)(photos)).resolves.toMatchObject({ proposals: [] });
    await expect(plantNetVision('test-key', notFound)(photos)).rejects.toBeInstanceOf(VisionServiceError);
  });

  it('sends typed photos and requests structured Claude output, while filtering unsafe reasons and invalid scores', async () => {
    const candidate = { scientificName: 'Fatsia japonica', rank: 'species', confidence: 98, reason: '無毒で食べられます。' };
    const fetcher = jest.fn(async (_url: string, _init: RequestInit) => Response.json({
      stop_reason: 'end_turn',
      content: [{ type: 'text', text: JSON.stringify({
        subjectCategory: 'vascular_plant', nextPhoto: 'none',
        reproductiveParts: [
          { photoNumber: 2, organ: 'flower' }, { photoNumber: 3, organ: 'fruit' }, { photoNumber: 0, organ: 'fruit' },
        ],
        candidates: [candidate, { ...candidate, confidence: '98' }, { ...candidate, rank: 'invented' }],
      }) }],
    }));
    const result = await claudeVision('test-key', undefined, fetcher as unknown as typeof fetch)(photos);
    const body = JSON.parse(fetcher.mock.calls[0][1].body as string);
    expect(body.output_config.format.type).toBe('json_schema');
    expect(body.messages[0].content[1].source.media_type).toBe('image/jpeg');
    expect(body.messages[0].content[2].text).toContain('写真 2　撮影者のラベル 花');
    expect(result.reproductiveParts).toEqual([{ photoIndex: 1, organ: 'flower' }]);
    expect(result.proposals).toHaveLength(1);
    expect(result.proposals[0].reason).toBeUndefined();
  });

  it.each([
    { stop_reason: 'refusal', content: [] },
    { stop_reason: 'max_tokens', content: [{ type: 'text', text: '{' }] },
    { stop_reason: 'end_turn', content: [{ type: 'text', text: 'not JSON' }] },
    { stop_reason: 'end_turn', content: [{ type: 'text', text: '{}' }] },
  ])('rejects malformed or incomplete model output without retrying', async (body) => {
    const fetcher = jest.fn(async () => Response.json(body));
    await expect(claudeVision('test-key', undefined, fetcher)(photos)).rejects.toThrow();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe('server configuration', () => {
  const key = { ANTHROPIC_API_KEY: 'test', NODE_ENV: 'test' as const };
  const shared = { UPSTASH_REDIS_REST_URL: 'https://redis.test', UPSTASH_REDIS_REST_TOKEN: 'test', IDENTIFY_RATE_SALT: 'test-salt' };

  it('does not configure a server without any provider key', () => {
    expect(identifyDependencies({ ...shared, NODE_ENV: 'test' })).toBeUndefined();
  });

  it.each(['production', 'preview'])('requires shared counters and a salt on Vercel %s', (VERCEL_ENV) => {
    const configure = (extra: object) => identifyDependencies({ ...key, VERCEL_ENV, ...extra } as NodeJS.ProcessEnv);
    expect(configure({})).toBeUndefined();
    expect(configure({ IDENTIFY_LOCAL_DEVELOPMENT: '1' })).toBeUndefined();
    expect(configure({ ...shared, IDENTIFY_RATE_SALT: '' })).toBeUndefined();
    expect(configure(shared)).toBeDefined();
  });

  it('only enables in-memory counters after an explicit local-development opt-in', () => {
    expect(identifyDependencies(key as NodeJS.ProcessEnv)).toBeUndefined();
    expect(identifyDependencies({ ...key, IDENTIFY_LOCAL_DEVELOPMENT: '1', NODE_ENV: 'development' })).toBeDefined();
    expect(identifyDependencies({ ...key, IDENTIFY_LOCAL_DEVELOPMENT: '1', NODE_ENV: 'production' })).toBeUndefined();
  });

  it('uses the platform client address only when deployed on Vercel', () => {
    const input = new Request('https://app.example/api/identify', {
      headers: { 'x-real-ip': '203.0.113.9', 'x-forwarded-for': 'spoofed' },
    });
    expect(identifyDependencies({ ...key, ...shared, VERCEL: '1' } as NodeJS.ProcessEnv)?.clientAddress(input)).toBe('203.0.113.9');
    expect(identifyDependencies({ ...key, IDENTIFY_LOCAL_DEVELOPMENT: '1', NODE_ENV: 'development' })?.clientAddress(input)).toBe('shared');
  });

  it('retains configured hourly, daily and shared limits', async () => {
    const configured = identifyDependencies({
      ...key, IDENTIFY_LOCAL_DEVELOPMENT: '1', NODE_ENV: 'development',
      IDENTIFY_LIMIT_PER_CLIENT_HOUR: '1', IDENTIFY_LIMIT_PER_CLIENT_DAY: '2', IDENTIFY_LIMIT_PER_DAY: '1',
    });
    expect(configured).toBeDefined();
    const now = new Date('2026-12-07T10:00:00Z');
    const later = new Date('2026-12-07T11:00:00Z');
    expect(await configured!.rateLimit.client('a', now)).toBe('ok');
    expect(await configured!.rateLimit.client('a', now)).toBe('rate_limited');
    expect(await configured!.rateLimit.client('a', later)).toBe('ok');
    expect(await configured!.rateLimit.client('a', new Date('2026-12-07T12:00:00Z'))).toBe('rate_limited');
    expect(await configured!.rateLimit.providerCall(now)).toBe('ok');
    expect(await configured!.rateLimit.providerCall(now)).toBe('rate_limited');
  });
});

describe('rate limiting', () => {
  const now = new Date('2026-11-30T10:00:00Z');
  const later = new Date('2026-11-30T11:00:00Z');

  it('limits each client per hour and per day', async () => {
    const limit = createRateLimiter(memoryCounter(), { perClientPerHour: 2, perClientPerDay: 3, totalPerDay: 99 }, 'salt');
    expect([await limit.client('a', now), await limit.client('a', now), await limit.client('a', now)])
      .toEqual(['ok', 'ok', 'rate_limited']);
    expect(await limit.client('b', now)).toBe('ok');
    expect([await limit.client('a', later), await limit.client('a', later)]).toEqual(['ok', 'rate_limited']);
  });

  it('caps provider calls for everyone per day', async () => {
    const limit = createRateLimiter(memoryCounter(), { perClientPerHour: 9, perClientPerDay: 9, totalPerDay: 2 }, 'salt');
    expect([await limit.providerCall(now), await limit.providerCall(later), await limit.providerCall(later)])
      .toEqual(['ok', 'ok', 'rate_limited']);
  });

  it('never stores the client address and changes the keys with the period', async () => {
    const keys: string[] = [];
    const limit = createRateLimiter(async (key) => (keys.push(key), 1), { perClientPerHour: 5, perClientPerDay: 5, totalPerDay: 5 }, 'salt');
    await limit.client('203.0.113.9', now);
    await limit.client('203.0.113.9', later);
    const hourly = keys.filter((key) => key.startsWith('identify:client:'));
    expect(hourly[0]).not.toBe(hourly[1]);
    expect(keys.join()).not.toContain('203.0.113.9');
  });

  it('fails closed when the store is unreachable', async () => {
    const counter = upstashCounter('https://redis.test', 't', jest.fn().mockResolvedValue(new Response('', { status: 500 })));
    const limit = createRateLimiter(counter, { perClientPerHour: 5, perClientPerDay: 5, totalPerDay: 5 }, 'salt');
    expect(await limit.client('a')).toBe('unavailable');
    expect(await limit.providerCall()).toBe('unavailable');
  });

  it('increments with an expiry through the store pipeline', async () => {
    const fetcher = jest.fn().mockResolvedValue(Response.json([{ result: 4 }, { result: 1 }]));
    await expect(upstashCounter('https://redis.test/', 'token', fetcher)('k', 60)).resolves.toBe(4);
    expect(fetcher.mock.calls[0][0]).toBe('https://redis.test/pipeline');
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual([['INCR', 'k'], ['EXPIRE', 'k', 60, 'NX']]);
  });
});
