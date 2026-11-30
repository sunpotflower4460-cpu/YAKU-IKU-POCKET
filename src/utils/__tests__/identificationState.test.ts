import { getPlantById } from '../../data/plants';
import { IdentificationCandidate } from '../../types/observation';
import { LOW_MODEL_SCORE, stateForSavedCandidate } from '../identificationState';

function candidate(visionScore?: number): IdentificationCandidate {
  return { plant: getPlantById('p001')!, score: { visionScore, overallRank: 1 } };
}

describe('stateForSavedCandidate', () => {
  it('records the user selection for a well scored candidate', () => {
    expect(stateForSavedCandidate(candidate(LOW_MODEL_SCORE))).toBe('user_selected');
  });

  it.each([
    ['a low model score', candidate(LOW_MODEL_SCORE - 1)],
    ['no model score', candidate()],
    ['no candidate', undefined],
  ])('stays provisional with %s', (_label, value) => {
    expect(stateForSavedCandidate(value)).toBe('candidates');
  });

  it('stays provisional when the user saw a mismatching trait', () => {
    expect(stateForSavedCandidate(candidate(95), [{ traitId: 'leaf', state: 'mismatch' }])).toBe('candidates');
  });
});
