import { buildTraitChecklist } from '../traitChecklist';
import { getPlantById } from '../../data/plants';
import { summarizeTraitChecks } from '../../types/traitCheck';

describe('buildTraitChecklist', () => {
  it('uses habitat and growing season as observation context', () => {
    const plant = getPlantById('p001')!;
    expect(buildTraitChecklist(plant)).toEqual([
      { id: 'habitat', label: '生育場所', referenceHint: plant.habitat },
      { id: 'season', label: '季節・時期', referenceHint: plant.season },
    ]);
  });

  it('keeps the general description and safety warning out of the match checklist', () => {
    const plant = getPlantById('p007')!;
    const items = buildTraitChecklist(plant);
    expect(items.map((item) => item.id)).toEqual(['habitat', 'season']);
    expect(items.map((item) => item.referenceHint)).not.toContain(plant.description);
  });

});

describe('summarizeTraitChecks', () => {
  it('tallies match/mismatch/unknown counts', () => {
    const summary = summarizeTraitChecks([
      { traitId: 'a', state: 'match' },
      { traitId: 'b', state: 'match' },
      { traitId: 'c', state: 'mismatch' },
      { traitId: 'd', state: 'unknown' },
    ]);
    expect(summary).toEqual({ match: 2, mismatch: 1, unknown: 1, total: 4 });
  });
});
