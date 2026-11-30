import { AI_CONSENT_VERSION } from '../../constants/ai';
import { PLANTS } from '../../data/plants';
import { CapturedPhoto } from '../../types/capture';
import { scanPlant } from '../aiRecognition';
import { identifyPlant } from '../identifyClient';
import { isDemoMode } from '../appMode';

const photo = (id: string, organ: CapturedPhoto['organ'] = 'auto'): CapturedPhoto => ({
  id, uri: `file://${id}.jpg`, base64: '/9j/2Q==', organ,
});
const prepare = async (item: CapturedPhoto) => `resized-${item.id}`;
const respond = (body: unknown, status = 200) => jest.fn().mockResolvedValue(Response.json(body, { status }));

describe('identifyPlant', () => {
  it('sends resized photos and the consent version to the proxy, with no key', async () => {
    const fetcher = respond({ status: 'unidentified' });
    await identifyPlant([photo('a', 'leaf'), photo('b')], { fetcher, prepare });
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toMatch(/\/api\/identify$/);
    expect(url).not.toContain('anthropic.com');
    expect(JSON.parse(init.body)).toEqual({
      consentVersion: AI_CONSENT_VERSION,
      photos: [{ data: 'resized-a', organ: 'leaf' }, { data: 'resized-b', organ: 'auto' }],
    });
    expect(Object.keys(init.headers)).toEqual(['Content-Type']);
  });

  it('maps wire candidates onto catalog plants in score order', async () => {
    const [a, b] = PLANTS;
    const fetcher = respond({ status: 'identified', candidates: [
      { plantId: a.id, confidence: 60 }, { plantId: b.id, confidence: 90, reason: '花' }, { plantId: 'ghost', confidence: 99 },
    ] });
    const outcome = await identifyPlant([photo('a')], { fetcher, prepare });
    expect(outcome).toMatchObject({ status: 'identified', candidates: [
      { plant: { id: b.id }, score: { visionScore: 90, overallRank: 1 }, reason: '花' },
      { plant: { id: a.id }, score: { visionScore: 60, overallRank: 2 } },
    ] });
  });

  it('adds local guidance to an out-of-scope answer', async () => {
    const outcome = await identifyPlant([photo('a')], { fetcher: respond({ status: 'out_of_scope', category: 'mushroom' }), prepare });
    expect(outcome).toMatchObject({ status: 'out_of_scope', category: 'mushroom', guidance: expect.stringContaining('キノコ') });
  });

  it('reports an unreadable photo without sending anything', async () => {
    const fetcher = respond({});
    const outcome = await identifyPlant([photo('a'), photo('b')], {
      fetcher,
      prepare: async (item) => { if (item.id === 'b') throw new Error('decode'); return 'ok'; },
    });
    expect(outcome).toEqual({ status: 'invalid_photo', photoIndex: 1 });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('passes on the photo the server rejected', async () => {
    const outcome = await identifyPlant([photo('a')], { fetcher: respond({ error: 'invalid_photo', photoIndex: 0 }, 400), prepare });
    expect(outcome).toEqual({ status: 'invalid_photo', photoIndex: 0 });
  });

  it.each([[429, 'rate_limited'], [500, 'unavailable'], [503, 'unavailable'], [504, 'unavailable']])(
    'throws on HTTP %s instead of inventing a result', async (status, failure) => {
      await expect(identifyPlant([photo('a')], { fetcher: respond({ error: 'x' }, status), prepare }))
        .rejects.toMatchObject({ failure });
    });

  it.each([[{}], [{ status: 'identified', candidates: [] }], [{ status: 'identified', candidates: [{ plantId: 'ghost', confidence: 90 }] }]])(
    'throws on a response that breaks the contract: %j', async (body) => {
      await expect(identifyPlant([photo('a')], { fetcher: respond(body), prepare })).rejects.toThrow();
    });
});

describe('scanPlant consent boundary', () => {
  afterEach(() => jest.restoreAllMocks());

  it('stays in demo mode and sends nothing without consent', async () => {
    const spy = jest.spyOn(global, 'fetch');
    const outcome = await scanPlant([], [photo('a')], false);
    expect(outcome).toMatchObject({ status: 'identified', usedRealAI: false });
    expect(spy).not.toHaveBeenCalled();
    expect(isDemoMode(false)).toBe(true);
    expect(isDemoMode(true)).toBe(false);
  });
});
