import type { CapturedPhoto } from '../../types/capture';
import { AI_CONSENT_VERSION } from '../../types/identifyProtocol';
import { PLANTS } from '../../data/plants';
import { scanPlant } from '../aiRecognition';
import { encodeScanPhoto } from '../encodeScanPhoto';

jest.mock('../identifyEndpoint', () => ({ IDENTIFY_URL: '/api/identify' }));
jest.mock('../encodeScanPhoto', () => ({ encodeScanPhoto: jest.fn() }));

const photos: CapturedPhoto[] = [
  { id: 'first', uri: '/first.jpg', width: 640, height: 480, organ: 'whole' },
  { id: 'second', uri: '/second.jpg', width: 640, height: 480, organ: 'leaf' },
  { id: 'third', uri: '/third.jpg', width: 640, height: 480, organ: 'flower' },
];

afterEach(() => {
  jest.restoreAllMocks();
  jest.mocked(encodeScanPhoto).mockReset();
});

it('sends nothing and names no plant without consent, including a request with no photos', async () => {
  const fetcher = jest.spyOn(globalThis, 'fetch');
  await expect(scanPlant([], photos, false)).resolves.toEqual({ status: 'ai_off' });
  await expect(scanPlant([], [], false)).resolves.toEqual({ status: 'ai_off' });
  expect(encodeScanPhoto).not.toHaveBeenCalled();
  expect(fetcher).not.toHaveBeenCalled();
});

it('refuses an empty or oversized photo set instead of substituting a sample plant', async () => {
  const fetcher = jest.spyOn(globalThis, 'fetch');
  for (const input of [[], Array(6).fill(photos[0])]) {
    await expect(scanPlant([], input, true)).resolves.toEqual({ status: 'error', usedRealAI: true, code: 'invalid_request' });
  }
  expect(fetcher).not.toHaveBeenCalled();
  expect(encodeScanPhoto).not.toHaveBeenCalled();
});

it('sends encoded photos and the current consent version to the proxy without a provider key', async () => {
  jest.mocked(encodeScanPhoto).mockImplementation(async (photo) => `resized-${photo.id}`);
  const fetcher = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ status: 'unidentified', nextPhoto: 'leaf' }));
  await scanPlant([], photos.slice(0, 2), true);
  const [url, init] = fetcher.mock.calls[0];
  expect(url).toBe('/api/identify');
  expect(Object.keys(init!.headers!)).toEqual(['Content-Type']);
  expect(JSON.parse(String(init?.body))).toEqual({
    consentVersion: AI_CONSENT_VERSION,
    photos: [{ data: 'resized-first', organ: 'whole' }, { data: 'resized-second', organ: 'leaf' }],
  });
});

it('keeps local plant safety data and removes unsafe server explanations', async () => {
  jest.mocked(encodeScanPhoto).mockResolvedValue('dGVzdA==');
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({
    status: 'identified',
    candidates: [{ plant: { id: PLANTS[0].id, danger: 'not-a-local-value' }, score: { overallRank: 1 }, reason: '安全なので食べられます' }],
    review: { providers: ['claude'], mode: 'single', cautionPlantIds: ['p024'] },
  }));
  const result = await scanPlant([], photos.slice(0, 1), true);
  expect(result).toMatchObject({ status: 'identified', usedRealAI: true, review: { cautionPlantIds: ['p024'] } });
  if (result.status === 'identified') {
    expect(result.candidates[0].plant).toBe(PLANTS[0]);
    expect(result.candidates[0].reason).toBeUndefined();
  }
});

it('uses local out-of-scope guidance rather than arbitrary server instructions', async () => {
  jest.mocked(encodeScanPhoto).mockResolvedValue('dGVzdA==');
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ status: 'out_of_scope', category: 'mushroom', guidance: 'unsafe server text' }));
  const result = await scanPlant([], photos.slice(0, 1), true);
  expect(result).toMatchObject({ status: 'out_of_scope', category: 'mushroom', guidance: expect.stringContaining('キノコ') });
});

it.each([
  [429, 'unknown', 'rate_limited'],
  [503, 'not_configured', 'not_configured'],
  [403, 'consent_required', 'consent_required'],
  [500, 'private-provider-message', 'provider_error'],
  [504, 'timeout', 'provider_error'],
])('returns an explicit error on HTTP %s without inventing a plant', async (status, error, expected) => {
  jest.mocked(encodeScanPhoto).mockResolvedValue('dGVzdA==');
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ error }, { status }));
  await expect(scanPlant([], photos.slice(0, 1), true)).resolves.toEqual({ status: 'error', usedRealAI: true, code: expected });
});

it.each([
  {},
  { status: 'identified', candidates: [] },
  { status: 'identified', candidates: [{ plant: { id: 'unknown' }, score: { overallRank: 1 } }], review: { providers: ['claude'], mode: 'single', cautionPlantIds: [] } },
  { status: 'identified', candidates: [{ plant: { id: 'p001' }, score: { overallRank: 1 } }], review: { providers: ['fake'], mode: 'agreement', cautionPlantIds: [] } },
  { status: 'unidentified', nextPhoto: 'invented-part' },
  { status: 'out_of_scope', category: 'invented-category' },
  { status: 'invalid_photo', photoIndex: 5 },
  { status: 'photo_quality', excludedPhotos: [{ photoIndex: 0, kind: 'invented-issue' }] },
])('rejects a broken response contract: %j', async (value) => {
  jest.mocked(encodeScanPhoto).mockResolvedValue('dGVzdA==');
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(value));
  await expect(scanPlant([], photos.slice(0, 1), true)).resolves.toEqual({ status: 'error', usedRealAI: true, code: 'provider_error' });
});

it('does not expose transport errors or replace a failed request with a random plant', async () => {
  jest.mocked(encodeScanPhoto).mockResolvedValue('dGVzdA==');
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('secret transport detail'));
  await expect(scanPlant([], photos.slice(0, 1), true)).resolves.toEqual({ status: 'error', usedRealAI: true, code: 'provider_error' });
});

it('keeps upload and display indices aligned after excluding an unreadable image on the device', async () => {
  jest.mocked(encodeScanPhoto).mockImplementation(async (photo) => {
    if (photo.id === 'first') throw new Error('Unreadable photo');
    return 'dGVzdA==';
  });
  const fetcher = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ status: 'unidentified', nextPhoto: 'leaf', excludedPhotos: [{ photoIndex: 1, kind: 'duplicate' }] }),
  } as Response);

  await expect(scanPlant([], photos, true)).resolves.toMatchObject({
    status: 'unidentified',
    excludedPhotos: [{ photoIndex: 0, kind: 'unreadable' }, { photoIndex: 2, kind: 'duplicate' }],
  });
  const upload = JSON.parse(String(fetcher.mock.calls[0][1]?.body));
  expect(upload.photos.map(({ organ }: { organ: string }) => organ)).toEqual(['leaf', 'flower']);
});

it('stops on the device when every image is unreadable', async () => {
  jest.mocked(encodeScanPhoto).mockRejectedValue(new Error('Unreadable photo'));
  const fetcher = jest.spyOn(globalThis, 'fetch');
  await expect(scanPlant([], photos.slice(0, 2), true)).resolves.toMatchObject({
    status: 'photo_quality', excludedPhotos: [{ photoIndex: 0, kind: 'unreadable' }, { photoIndex: 1, kind: 'unreadable' }],
  });
  expect(fetcher).not.toHaveBeenCalled();
});
