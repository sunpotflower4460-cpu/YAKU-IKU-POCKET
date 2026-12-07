import { sanitizePersistedGameState } from '../persistSanitizer';
import { MAX_OBSERVATIONS } from '../limits';
import { RARITY_XP, XP_PER_RESCAN } from '../rewards';
import { PLANTS } from '../../data/plants';
import { CHALLENGES, SEASONAL_CHALLENGES } from '../../data/challenges';
import { AI_CONSENT_VERSION } from '../../types/identifyProtocol';

describe('sanitizePersistedGameState', () => {
  it('returns no persisted overrides for non-object payloads', () => {
    expect(sanitizePersistedGameState(null)).toEqual({});
    expect(sanitizePersistedGameState('corrupt')).toEqual({});
    expect(sanitizePersistedGameState([])).toEqual({});
  });

  it('drops wrong runtime shapes instead of hydrating values that will crash consumers', () => {
    const safe = sanitizePersistedGameState({
      discoveredPlantIds: 'not-an-array',
      scanHistory: { bad: true },
      xp: Number.NaN,
      todayScanCount: -10,
      favoritePlantIds: 42,
      bookmarkedReadingIds: { bad: true },
      lastOpenedReadingId: '__ghost__',
      plantNotes: [],
      themeOverride: 'neon',
      aiConsentGiven: 'yes',
    });

    expect(safe).toEqual({});
  });

  it('filters ghost plant ids and malformed records while preserving valid user data', () => {
    const plant = PLANTS[0];
    const safe = sanitizePersistedGameState({
      discoveredPlantIds: [plant.id, '__ghost__', plant.id],
      scanHistory: [
        { id: 'ok', plantId: plant.id, scannedAt: '2026-08-28T00:00:00.000Z', imageUri: 'file://ok.jpg' },
        { id: 'ghost', plantId: '__ghost__', scannedAt: '2026-08-28T00:00:00.000Z' },
        null,
      ],
      favoritePlantIds: ['__ghost__', plant.id],
      bookmarkedReadingIds: ['susuki', '__ghost__', 'susuki', 4, 'shiso-onigiri'],
      lastOpenedReadingId: 'wintersweet',
      viewedSafetyCardPlantIds: [plant.id, '__ghost__'],
      plantNotes: { [plant.id]: 'memo', __ghost__: 'bad' },
      xp: 123,
      themeOverride: 'dark',
      aiConsentGiven: true,
      aiConsentVersion: AI_CONSENT_VERSION,
    });

    expect(safe.discoveredPlantIds).toEqual([plant.id]);
    expect(safe.scanHistory).toEqual([
      {
        id: 'ok', plantId: plant.id, scannedAt: '2026-08-28T00:00:00.000Z', imageUri: 'file://ok.jpg',
        identificationState: 'candidates', firstDiscovery: true, xpAwarded: RARITY_XP[plant.rarity],
      },
    ]);
    expect(safe.favoritePlantIds).toEqual([plant.id]);
    expect(safe.bookmarkedReadingIds).toEqual(['susuki', 'shiso-onigiri']);
    expect(safe.lastOpenedReadingId).toBe('wintersweet');
    expect(safe.lastOpenedSectionId).toBeNull();
    expect(safe.viewedSafetyCardPlantIds).toEqual([plant.id]);
    expect(safe.plantNotes).toEqual({ [plant.id]: 'memo' });
    expect(safe.xp).toBe(123);
    expect(safe.themeOverride).toBe('dark');
    expect(safe.aiConsentGiven).toBe(true);
  });

  it('requires consent again when stored settings predate the current photo-sharing disclosure', () => {
    expect(sanitizePersistedGameState({ aiConsentGiven: true, aiConsentVersion: 1, xp: 12 })).toEqual({
      aiConsentGiven: false, aiConsentVersion: 0, xp: 12,
    });
  });

  it('keeps a saved reading section only when it belongs to the saved article', () => {
    expect(sanitizePersistedGameState({ lastOpenedReadingId: 'masala-chai', lastOpenedSectionId: 'method' }))
      .toEqual({ lastOpenedReadingId: 'masala-chai', lastOpenedSectionId: 'method' });
    expect(sanitizePersistedGameState({ lastOpenedReadingId: 'wintersweet', lastOpenedSectionId: 'method' }))
      .toEqual({ lastOpenedReadingId: 'wintersweet', lastOpenedSectionId: null });
    expect(sanitizePersistedGameState({ lastOpenedSectionId: 'photo' })).toEqual({});
  });

  it.each([
    [undefined, 'candidates'],
    ['unidentified', 'candidates'],
    ['nonsense', 'candidates'],
    ['user_selected', 'user_selected'],
    ['community_supported', 'user_selected'],
    ['expert_verified', 'user_selected'],
  ])('restores identification state %s as %s without granting review states', (stored, restored) => {
    const safe = sanitizePersistedGameState({
      scanHistory: [{ id: 's', plantId: PLANTS[0].id, scannedAt: '2026-08-28T00:00:00.000Z', identificationState: stored }],
    });
    expect(safe.scanHistory?.[0].identificationState).toBe(restored);
  });

  it.each([[undefined], [0], [1], [999]])('asks again when consent was given under version %s', (version) => {
    const safe = sanitizePersistedGameState({ aiConsentGiven: true, aiConsentVersion: version });
    expect(safe.aiConsentGiven).toBe(false);
    expect(safe.aiConsentVersion).toBe(0);
  });

  it('caps persisted record arrays and rejects invalid nested trait/source values', () => {
    const plant = PLANTS[0];
    const scanHistory = Array.from({ length: MAX_OBSERVATIONS + 30 }, (_, index) => ({
      id: `scan_${index}`,
      plantId: plant.id,
      scannedAt: '2026-08-28T00:00:00.000Z',
      sourceOrigin: index === 0 ? 'made_up_origin' : 'wild_observed',
      traitChecks: [
        { traitId: 'leaf', state: 'match', userNote: 'ok' },
        { traitId: 'bad', state: 'definitely' },
      ],
    }));

    const safe = sanitizePersistedGameState({ scanHistory });
    const scans = safe.scanHistory;

    expect(scans).toBeDefined();
    expect(scans).toHaveLength(MAX_OBSERVATIONS);
    expect(scans?.[0].sourceOrigin).toBeUndefined();
    expect(scans?.[1].sourceOrigin).toBe('wild_observed');
    expect(scans?.[0].traitChecks).toEqual([{ traitId: 'leaf', state: 'match', userNote: 'ok' }]);
  });

  it('repairs a partial write by restoring plants referenced by valid scan history to the collection', () => {
    const [a, b] = PLANTS;
    const safe = sanitizePersistedGameState({
      discoveredPlantIds: [a.id],
      scanHistory: [
        { id: 'scan_b', plantId: b.id, scannedAt: '2026-08-28T00:00:00.000Z' },
      ],
    });

    expect(safe.discoveredPlantIds).toEqual([a.id, b.id]);
  });

  it('deduplicates record ids and photo ownership, preferring the newest identified record', () => {
    const [a, b] = PLANTS;
    const shared = 'file:///documents/observations/shared.jpg';
    const safe = sanitizePersistedGameState({
      scanHistory: [
        { id: 'same-id', plantId: a.id, scannedAt: '2026-08-28T02:00:00.000Z', imageUri: shared },
        { id: 'same-id', plantId: b.id, scannedAt: '2026-08-28T01:00:00.000Z' },
        { id: 'other-id', plantId: b.id, scannedAt: '2026-08-28T00:00:00.000Z', imageUri: shared },
      ],
      unidentifiedObservations: [
        { id: 'unid-shared', observedAt: '2026-08-28T00:00:00.000Z', imageUri: shared },
        { id: 'unid-unique', observedAt: '2026-08-28T00:00:00.000Z', imageUri: 'file://unique.jpg' },
        { id: 'unid-unique-2', observedAt: '2026-08-28T00:00:00.000Z', imageUri: 'file://unique.jpg' },
      ],
    });

    expect(safe.scanHistory).toHaveLength(1);
    expect(safe.scanHistory?.[0].plantId).toBe(a.id);
    expect(safe.unidentifiedObservations).toEqual([
      { id: 'unid-unique', observedAt: '2026-08-28T00:00:00.000Z', imageUri: 'file://unique.jpg' },
    ]);
  });

  it('rejects unsafe numeric extremes and impossible rarity counters', () => {
    const safe = sanitizePersistedGameState({
      xp: Number.MAX_SAFE_INTEGER + 1,
      streak: Infinity,
      todayScanCount: 1.5,
      todayMaxRarity: 6,
      lastCelebrated: 999999,
    });

    expect(safe.xp).toBeUndefined();
    expect(safe.streak).toBeUndefined();
    expect(safe.todayScanCount).toBeUndefined();
    expect(safe.todayMaxRarity).toBeUndefined();
    expect(safe.lastCelebrated).toBe(PLANTS.length);
  });

  it('keeps daily and seasonal claimed ids in their own namespaces only', () => {
    const daily = CHALLENGES[0];
    const seasonal = Object.values(SEASONAL_CHALLENGES).flat()[0];
    const safe = sanitizePersistedGameState({
      claimedChallengeIds: [daily.id, seasonal.id],
      claimedSeasonalQuestIds: [seasonal.id, daily.id],
    });

    expect(safe.claimedChallengeIds).toEqual([daily.id]);
    expect(safe.claimedSeasonalQuestIds).toEqual([seasonal.id]);
  });

  it('drops malformed persisted day/month strings that could poison rollover logic', () => {
    const safe = sanitizePersistedGameState({
      lastLoginDate: 'yesterday',
      todayDate: '2026-99',
      seasonalQuestMonth: 'August',
    });

    expect(safe.lastLoginDate).toBeUndefined();
    expect(safe.todayDate).toBeUndefined();
    expect(safe.seasonalQuestMonth).toBeUndefined();
  });
});

describe('records saved by the previous version', () => {
  const history = (length: number) => Array.from({ length }, (_, index) => ({
    id: `s${index}`, plantId: PLANTS[0].id, scannedAt: '2026-08-28T00:00:00.000Z',
  }));

  it("treats each plant's oldest record as its discovery", () => {
    const records = sanitizePersistedGameState({ scanHistory: history(3) }).scanHistory!;
    expect(records.map((r) => [r.firstDiscovery, r.xpAwarded])).toEqual([
      [false, XP_PER_RESCAN], [false, XP_PER_RESCAN], [true, RARITY_XP[PLANTS[0].rarity]],
    ]);
  });

  it('assumes no discovery when the history had reached its old limit', () => {
    const records = sanitizePersistedGameState({ scanHistory: history(100) }).scanHistory!;
    expect(records.every((r) => r.firstDiscovery === false && r.xpAwarded === XP_PER_RESCAN)).toBe(true);
  });

  it('leaves records that already describe their reward unchanged', () => {
    const stored = [{ ...history(1)[0], firstDiscovery: false, xpAwarded: 15 }];
    expect(sanitizePersistedGameState({ scanHistory: stored }).scanHistory?.[0]).toMatchObject({ firstDiscovery: false, xpAwarded: 15 });
  });
});
