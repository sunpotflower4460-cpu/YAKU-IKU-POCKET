import { getPlantById } from '../../data/plants';
import { RARITY_XP, XP_PER_RESCAN, useGameStore } from '../useGameStore';

const plant = getPlantById('p001')!;

beforeEach(() => useGameStore.getState().resetAllData());

describe('deleteScanRecord', () => {
  it('stores the state the user saved with, defaulting to a provisional candidate', () => {
    useGameStore.getState().recordObservation(plant.id, 'file://a.jpg');
    useGameStore.getState().recordObservation(plant.id, 'file://b.jpg', [], 'user_selected');
    expect(useGameStore.getState().scanHistory.map((r) => r.identificationState)).toEqual([
      'user_selected',
      'candidates',
    ]);
  });

  it('returns the collection and XP to their earlier values, so re-saving earns nothing extra', () => {
    useGameStore.getState().recordObservation(plant.id, 'file://a.jpg');
    useGameStore.getState().recordObservation(plant.id, 'file://b.jpg');
    const [second, first] = useGameStore.getState().scanHistory;

    useGameStore.getState().deleteScanRecord(second.id);
    expect(useGameStore.getState().xp).toBe(RARITY_XP[plant.rarity]);
    expect(useGameStore.getState().discoveredPlantIds).toEqual([plant.id]);

    useGameStore.getState().deleteScanRecord(first.id);
    expect(useGameStore.getState().xp).toBe(0);
    expect(useGameStore.getState().discoveredPlantIds).toEqual([]);
    expect(useGameStore.getState().scanHistory).toEqual([]);
  });

  it('never drives XP below zero and ignores unknown ids', () => {
    useGameStore.getState().recordObservation(plant.id, 'file://a.jpg');
    useGameStore.getState().recordObservation(plant.id, 'file://b.jpg');
    useGameStore.setState({ xp: XP_PER_RESCAN - 1 });
    useGameStore.getState().deleteScanRecord('missing');
    expect(useGameStore.getState().scanHistory).toHaveLength(2);
    useGameStore.getState().deleteScanRecord(useGameStore.getState().scanHistory[0].id);
    expect(useGameStore.getState().xp).toBe(0);
  });
});
