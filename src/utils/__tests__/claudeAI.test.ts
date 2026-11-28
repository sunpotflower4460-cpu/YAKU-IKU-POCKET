import { recognizePlantWithClaude } from '../claudeAI';
import { CapturedPhoto } from '../../types/capture';
import { PLANTS } from '../../data/plants';

function photo(id: string, organ: CapturedPhoto['organ'] = 'auto'): CapturedPhoto {
  return { id, uri: `file://${id}.jpg`, base64: '/9j/2Q==', organ };
}

function mockFetchOnce(responseText: string, ok = true, status = 200) {
  (global as any).fetch = jest.fn().mockResolvedValue({
    ok,
    status,
    json: async () => ({ content: [{ text: responseText }] }),
    text: async () => responseText,
  });
}

function candidateBody(candidates: { plantName?: string; confidence?: unknown; reason?: string }[]) {
  return JSON.stringify({ subjectCategory: 'vascular_plant', identified: true, candidates });
}

describe('recognizePlantWithClaude', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sends one image block per captured photo', async () => {
    const target = PLANTS[0];
    mockFetchOnce(candidateBody([{ plantName: target.name, confidence: 90, reason: 'test' }]));

    await recognizePlantWithClaude([photo('a'), photo('b'), photo('c')], 'test-key');

    const call = (global.fetch as jest.Mock).mock.calls[0];
    const body = JSON.parse(call[1].body);
    const imageBlocks = body.messages[0].content.filter((c: any) => c.type === 'image');
    expect(imageBlocks).toHaveLength(3);
  });

  it('sends web PNG and native JPEG with matching media types and raw base64', async () => {
    const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZ1sAAAAASUVORK5CYII=';
    mockFetchOnce(candidateBody([{ plantName: PLANTS[0].name, confidence: 90 }]));
    await recognizePlantWithClaude(
      [photo('native'), { ...photo('web', 'leaf'), base64: `data:image/png;base64,${png}` }],
      'test-key'
    );

    const [, request] = (global.fetch as jest.Mock).mock.calls[0];
    expect(JSON.parse(request.body).messages[0].content).toEqual([
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: photo('native').base64 } },
      { type: 'image', source: { type: 'base64', media_type: 'image/png', data: png } },
      expect.objectContaining({ text: expect.stringContaining('写真1: 部位の指定なし、写真2: 葉') }),
    ]);
  });

  it('ships the organ tag for a single photo', async () => {
    mockFetchOnce(candidateBody([]));
    await recognizePlantWithClaude([photo('single', 'flower')], 'test-key');
    const [, request] = (global.fetch as jest.Mock).mock.calls[0];
    expect(JSON.parse(request.body).messages[0].content[1].text).toContain('写真1: 花');
  });

  it('returns the invalid photo position without calling the API', async () => {
    mockFetchOnce(candidateBody([]));
    const outcome = await recognizePlantWithClaude(
      [photo('valid'), { ...photo('bad'), base64: 'data:image/png;base64,/9j/2Q==' }],
      'test-key'
    );
    expect(outcome).toEqual({ status: 'invalid_photo', photoIndex: 1 });
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('returns a single candidate when Claude names one plant in our database', async () => {
    const target = PLANTS[0];
    mockFetchOnce(candidateBody([{ plantName: target.name, confidence: 88, reason: 'leaf shape' }]));

    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('identified');
    if (outcome.status === 'identified') {
      expect(outcome.candidates).toHaveLength(1);
      expect(outcome.candidates[0].plant.id).toBe(target.id);
      expect(outcome.candidates[0].score.visionScore).toBe(88);
      expect(outcome.candidates[0].score.overallRank).toBe(1);
    }
  });

  it('returns up to 3 ranked candidates, sorted by confidence descending', async () => {
    const [a, b, c] = PLANTS;
    mockFetchOnce(
      candidateBody([
        { plantName: a.name, confidence: 60 },
        { plantName: b.name, confidence: 90 },
        { plantName: c.name, confidence: 75 },
      ])
    );

    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('identified');
    if (outcome.status === 'identified') {
      expect(outcome.candidates.map((cd) => cd.plant.id)).toEqual([b.id, c.id, a.id]);
      expect(outcome.candidates.map((cd) => cd.score.overallRank)).toEqual([1, 2, 3]);
    }
  });

  it('caps candidates at 3 even if Claude returns more', async () => {
    const [a, b, c, d] = PLANTS;
    mockFetchOnce(
      candidateBody([
        { plantName: d.name, confidence: 50 },
        { plantName: a.name, confidence: 95 },
        { plantName: b.name, confidence: 90 },
        { plantName: c.name, confidence: 85 },
      ])
    );
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('identified');
    if (outcome.status === 'identified') {
      expect(outcome.candidates.map(({ plant }) => plant.id)).toEqual([a.id, b.id, c.id]);
    }
  });

  it('never invents a plant when a candidate names something outside the database', async () => {
    mockFetchOnce(candidateBody([{ plantName: '存在しない植物X', confidence: 90 }]));
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('unidentified');
  });

  it('drops an invalid candidate but keeps the valid ones from the same response', async () => {
    const target = PLANTS[0];
    mockFetchOnce(
      candidateBody([
        { plantName: '存在しない植物X', confidence: 95 },
        { plantName: target.name, confidence: 80 },
      ])
    );
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('identified');
    if (outcome.status === 'identified') {
      expect(outcome.candidates).toHaveLength(1);
      expect(outcome.candidates[0].plant.id).toBe(target.id);
    }
  });

  it('returns unidentified when Claude reports identified: false', async () => {
    mockFetchOnce(
      JSON.stringify({ subjectCategory: 'vascular_plant', identified: false, reason: '不明瞭', candidates: [] })
    );
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('unidentified');
  });

  it('returns unidentified when candidates is empty', async () => {
    mockFetchOnce(candidateBody([]));
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('unidentified');
  });

  it('drops a candidate with missing/invalid confidence (never fabricates one)', async () => {
    const target = PLANTS[0];
    mockFetchOnce(candidateBody([
      { plantName: target.name, confidence: 'high' },
      { plantName: target.name, confidence: 1 },
      { plantName: target.name, confidence: 39.9 },
      { plantName: target.name, confidence: 100 },
    ]));
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('unidentified');
  });

  it('does not choose a growth stage based on a scientific name shared by two entries', async () => {
    mockFetchOnce(candidateBody([{ plantName: 'Equisetum arvense', confidence: 95 }]));
    expect(await recognizePlantWithClaude([photo('a')], 'test-key')).toEqual({ status: 'unidentified' });

    mockFetchOnce(candidateBody([{ plantName: 'ツクシ', confidence: 95 }]));
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome).toMatchObject({ status: 'identified', candidates: [{ plant: { id: 'p009' } }] });
  });

  it('throws (never silently substitutes) on a non-2xx API response', async () => {
    mockFetchOnce('Internal Server Error', false, 500);
    await expect(recognizePlantWithClaude([photo('a')], 'test-key')).rejects.toThrow();
  });

  it('throws on a malformed (non-JSON) response body', async () => {
    mockFetchOnce('this is not json at all');
    await expect(recognizePlantWithClaude([photo('a')], 'test-key')).rejects.toThrow();
  });
});

describe('Subject Router (v3 §12, PR23)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns out_of_scope with the classified category and never attempts species matching', async () => {
    const target = PLANTS[0];
    mockFetchOnce(
      JSON.stringify({
        subjectCategory: 'mushroom',
        identified: true, // even if Claude ignores instructions and fills this in...
        candidates: [{ plantName: target.name, confidence: 90 }], // ...and this, it must be ignored.
      })
    );
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('out_of_scope');
    if (outcome.status === 'out_of_scope') {
      expect(outcome.category).toBe('mushroom');
      expect(outcome.guidance.length).toBeGreaterThan(0);
    }
  });

  it('routes every non-plant category to out_of_scope, not unidentified', async () => {
    const nonPlantCategories = [
      'moss_or_lichen', 'algae', 'dead_or_processed_plant', 'mushroom',
      'insect', 'animal', 'food_or_processed', 'artificial_object',
      'multiple_subjects', 'unclear',
    ];
    for (const category of nonPlantCategories) {
      mockFetchOnce(JSON.stringify({ subjectCategory: category, identified: false, candidates: [] }));
      const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
      expect(outcome.status).toBe('out_of_scope');
    }
  });

  it('falls back to "unclear" (never silently defaults to vascular_plant) when subjectCategory is missing or unrecognised', async () => {
    mockFetchOnce(JSON.stringify({ identified: false, candidates: [] })); // no subjectCategory at all
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('out_of_scope');
    if (outcome.status === 'out_of_scope') {
      expect(outcome.category).toBe('unclear');
    }
  });

  it('proceeds to normal species identification only for vascular_plant', async () => {
    const target = PLANTS[0];
    mockFetchOnce(candidateBody([{ plantName: target.name, confidence: 90 }]));
    const outcome = await recognizePlantWithClaude([photo('a')], 'test-key');
    expect(outcome.status).toBe('identified');
  });
});
