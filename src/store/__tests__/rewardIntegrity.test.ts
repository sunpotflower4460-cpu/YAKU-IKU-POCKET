import { getDailyChallenges, SEASONAL_CHALLENGES } from '../../data/challenges';
import { getPlantById, PLANTS } from '../../data/plants';
import { getCurrentSeason, getSeasonalPlants } from '../../utils/season';
import { seasonPeriodKey } from '../../utils/seasonalQuest';
import { MAX_OBSERVATIONS } from '../limits';
import { sanitizePersistedGameState } from '../persistSanitizer';
import { RARITY_XP, XP_PER_RESCAN, useGameStore } from '../useGameStore';

jest.mock('../../utils/observationPhotoStorage', () => ({
  clearObservationPhotos: jest.fn(),
  deleteObservationPhoto: jest.fn(),
  rebaseObservationPhotoUri: (uri: string) => uri,
}));

const store = () => useGameStore.getState();
const plant = getPlantById('p001')!;

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 3, 10, 12));
  store().resetAllData();
  useGameStore.setState({ todayDate: '', lastLoginDate: '', seasonalQuestMonth: '', streak: 0 });
});
afterEach(() => jest.useRealTimers());

describe('deleting observations', () => {
  it('takes back only what a rescan earned after its first record left the history', () => {
    store().recordObservation(plant.id);
    useGameStore.setState({ scanHistory: [] });
    store().recordObservation(plant.id);
    const before = store().xp;
    store().deleteScanRecord(store().scanHistory[0].id);
    expect(store().xp).toBe(before - XP_PER_RESCAN);
    expect(store().discoveredPlantIds).toEqual([plant.id]);
  });

  it('moves the discovery to the remaining record when the first one is deleted', () => {
    store().recordObservation(plant.id);
    store().recordObservation(plant.id);
    const [second, first] = store().scanHistory;
    store().deleteScanRecord(first.id);
    expect(store().xp).toBe(RARITY_XP[plant.rarity]);
    expect(store().discoveredPlantIds).toEqual([plant.id]);
    store().deleteScanRecord(second.id);
    expect([store().xp, store().discoveredPlantIds, store().todayNewCount]).toEqual([0, [], 0]);
  });

  it('cannot be used to finish daily or seasonal quests', () => {
    store().startSession();
    const ids = getSeasonalPlants(getCurrentSeason(), PLANTS).slice(0, 5).map((item) => item.id);
    for (let round = 0; round < 3; round += 1) {
      for (const id of ids) store().recordObservation(id);
      for (const challenge of getDailyChallenges(store().todayDate)) store().claimChallenge(challenge.id);
      for (const challenge of SEASONAL_CHALLENGES[getCurrentSeason()]) store().claimSeasonalChallenge(challenge.id);
      for (const record of [...store().scanHistory]) store().deleteScanRecord(record.id);
      expect(store().xp).toBe(0);
      expect(store().todayScanCount).toBe(0);
      expect(store().claimedChallengeIds).toEqual([]);
      expect(store().claimedSeasonalQuestIds).toEqual([]);
    }
  });
});

describe('seasonal quests', () => {
  const spring = SEASONAL_CHALLENGES['春'][0];

  it('are claimed once per season and need an observation in that season', () => {
    const springPlant = getSeasonalPlants('春', PLANTS)[0];
    store().recordObservation(springPlant.id);
    store().claimSeasonalChallenge(spring.id);
    const afterClaim = store().xp;

    jest.setSystemTime(new Date(2026, 4, 2, 12)); // May: same season
    store().claimSeasonalChallenge(spring.id);
    expect(store().xp).toBe(afterClaim);

    jest.setSystemTime(new Date(2027, 2, 2, 12)); // next spring, nothing observed yet
    store().claimSeasonalChallenge(spring.id);
    expect(store().xp).toBe(afterClaim);

    store().recordObservation(springPlant.id);
    store().claimSeasonalChallenge(spring.id);
    expect(store().xp).toBe(afterClaim + XP_PER_RESCAN + spring.xpReward);
  });

  it('treats December to February as one winter', () => {
    expect(['2026-12-01', '2027-01-15', '2027-02-28'].map(seasonPeriodKey)).toEqual(['2026-12', '2026-12', '2026-12']);
    expect(seasonPeriodKey('2027-03-01')).toBe('2027-03');
  });
});

describe('a calendar that moves back a day', () => {
  it('keeps the streak, counters, and claims', () => {
    store().startSession();
    jest.setSystemTime(new Date(2026, 3, 11, 9));
    store().recordObservation(plant.id);
    const before = { streak: store().streak, count: store().todayScanCount, day: store().todayDate };
    jest.setSystemTime(new Date(2026, 3, 10, 20));
    store().startSession();
    expect({ streak: store().streak, count: store().todayScanCount, day: store().todayDate }).toEqual(before);
    expect(before.streak).toBe(2);
  });
});

describe('the observation limit', () => {
  const records = () => Array.from({ length: MAX_OBSERVATIONS }, (_, index) => ({
    id: `s${index}`, plantId: plant.id, scannedAt: '2026-01-01T00:00:00.000Z', imageUri: `file://${index}.jpg`,
  }));
  const notes = () => Array.from({ length: MAX_OBSERVATIONS }, (_, index) => ({
    id: `u${index}`, observedAt: '2026-01-01T00:00:00.000Z',
  }));

  it('refuses a new record instead of dropping the oldest one', () => {
    useGameStore.setState({ scanHistory: records(), unidentifiedObservations: notes() });
    expect(store().recordObservation(plant.id, 'file://new.jpg')).toBe('full');
    expect(store().recordUnidentifiedObservation('file://other.jpg')).toBe('full');
    expect(store().scanHistory).toHaveLength(MAX_OBSERVATIONS);
    expect(store().scanHistory.at(-1)?.id).toBe(`s${MAX_OBSERVATIONS - 1}`);
    expect(store().xp).toBe(0);
  });
});

describe('records saved before XP was stored on them', () => {
  it('takes back what saving used to award, so re-saving gains nothing', () => {
    useGameStore.setState({
      scanHistory: [{ id: 'old', plantId: plant.id, scannedAt: '2026-01-01T00:00:00.000Z' }],
      discoveredPlantIds: [plant.id],
      xp: RARITY_XP[plant.rarity],
    });
    store().deleteScanRecord('old');
    expect([store().xp, store().discoveredPlantIds]).toEqual([0, []]);
  });
});

describe('deleting everything', () => {
  it('is refused while the save could not be loaded', () => {
    useGameStore.setState({ xp: 10, storageProblem: 'load' });
    expect(store().resetAllData()).toBe(false);
    expect(store().xp).toBe(10);
    useGameStore.setState({ storageProblem: null });
    const resets = store().dataResetCount;
    expect(store().resetAllData()).toBe(true);
    expect([store().xp, store().dataResetCount]).toEqual([0, resets + 1]);
  });
});

describe("today's new-plant count", () => {
  const other = getPlantById('p002')!;

  it("is not lowered when yesterday's discovery and a rescan of it are deleted", () => {
    store().recordObservation(plant.id);
    jest.setSystemTime(new Date(2026, 3, 11, 12));
    store().recordObservation(plant.id);
    store().recordObservation(other.id);
    expect(store().todayNewCount).toBe(1);

    const first = () => store().scanHistory.at(-1)!;
    store().deleteScanRecord(first().id); // yesterday's discovery
    store().deleteScanRecord(first().id); // today's rescan, now the discovery
    expect(store().todayNewCount).toBe(1);
    expect(store().discoveredPlantIds).toEqual([other.id]);
  });

  it("moves to another of today's records of the same plant", () => {
    store().recordObservation(plant.id);
    store().recordObservation(plant.id);
    store().deleteScanRecord(store().scanHistory.at(-1)!.id);
    expect(store().todayNewCount).toBe(1);
    store().deleteScanRecord(store().scanHistory[0].id);
    expect(store().todayNewCount).toBe(0);
  });
});

describe('claims made under the previous monthly key', () => {
  it('stay claimed within the same season', () => {
    const spring = SEASONAL_CHALLENGES['春'][0];
    useGameStore.setState({ seasonalQuestMonth: '2026-04', claimedSeasonalQuestIds: [spring.id] });
    store().startSession();
    expect(store().claimedSeasonalQuestIds).toEqual([spring.id]);
    expect(store().seasonalQuestMonth).toBe('2026-03');
  });
});

describe('a plant recorded before and after the update', () => {
  it('returns to uncollected with no XP, whichever record is deleted first', async () => {
    for (const oldestFirst of [true, false]) {
      const restored = sanitizePersistedGameState({
        scanHistory: [{ id: 'old', plantId: plant.id, scannedAt: '2026-01-01T00:00:00.000Z' }],
        discoveredPlantIds: [plant.id],
        xp: RARITY_XP[plant.rarity],
      });
      useGameStore.setState({ ...restored, todayDate: '', lastLoginDate: '' });
      store().recordObservation(plant.id);
      const ids = store().scanHistory.map((r) => r.id);
      for (const id of oldestFirst ? [...ids].reverse() : ids) store().deleteScanRecord(id);
      expect([store().xp, store().discoveredPlantIds]).toEqual([0, []]);
    }
  });
});
