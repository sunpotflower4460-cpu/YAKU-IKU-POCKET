import { IdentificationCandidate, IdentificationState } from '../types/observation';
import { TraitCheck } from '../types/traitCheck';

/** Model scores below this never count as the user settling on a species. */
export const LOW_MODEL_SCORE = 60;

/**
 * State to persist when the user saves an AI candidate
 * (APP_STORE_RELEASE_FINALIZATION.md §5).
 *
 * Saving normally records the user's own selection. It stays a provisional
 * candidate when the user found a mismatching trait in the field, or when the
 * model itself scored the match low or did not score it. The model score can
 * only lower the state, never raise it.
 */
export function stateForSavedCandidate(
  candidate: IdentificationCandidate | undefined,
  traitChecks: TraitCheck[] = []
): Extract<IdentificationState, 'candidates' | 'user_selected'> {
  if (traitChecks.some((check) => check.state === 'mismatch')) return 'candidates';
  const score = candidate?.score.visionScore;
  if (score === undefined || score < LOW_MODEL_SCORE) return 'candidates';
  return 'user_selected';
}
