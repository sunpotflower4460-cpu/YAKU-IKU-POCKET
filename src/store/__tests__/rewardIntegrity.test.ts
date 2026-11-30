import { getDailyChallenges, SEASONAL_CHALLENGES } from '../../data/challenges';
import { getPlantById, PLANTS } from '../../data/plants';
import { getCurrentSeason, getSeasonalPlants } from '../../utils/season';
import { seasonPeriodKey } from '../../utils/seasonalQuest';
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
