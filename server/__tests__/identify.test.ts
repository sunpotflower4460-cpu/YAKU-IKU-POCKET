import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { AI_CONSENT_VERSION, type IdentifyPhoto } from '../../src/types/identifyProtocol';
import { handleIdentify, type IdentifyDependencies } from '../identify';
import { assessIdentificationPhoto, type PreparedPhoto } from '../identificationPhotos';
import { claudeVision, plantNetVision, VisionServiceError, type PlantVision } from '../visionProviders';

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
});
