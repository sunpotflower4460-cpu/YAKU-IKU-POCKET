import { IdentificationCandidate } from '../types/observation';
import { getSafetyWarnings, LookalikeRisk } from '../data/safety';
import { getPlantById } from '../data/plants';

export interface CandidateSafetyResult {
  /** Any candidate itself is classified as dangerous (RED). */
  hasDangerousCandidate: boolean;
  /** Any candidate has a catalogued dangerous look-alike. */
  hasLookalikeRisk: boolean;
  /** Deduplicated look-alike warnings across all candidates. */
  warnings: LookalikeRisk[];
}

/**
 * Cross-checks every candidate in a result (not just the top-ranked one), so
 * a dangerous possibility is never hidden just because it didn't rank #1
 * (§7.5 "候補1位が安全側でも警告").
 */
export function assessCandidateSafety(candidates: readonly IdentificationCandidate[], relatedPlantIds: readonly string[] = []): CandidateSafetyResult {
  const plantIds = new Set([...candidates.map(({ plant }) => plant.id), ...relatedPlantIds]);
  const hasDangerousCandidate = [...plantIds].some((id) => getPlantById(id)?.danger === 'RED');

  const seen = new Set<string>();
  const warnings: LookalikeRisk[] = [];
  for (const id of plantIds) {
    for (const w of getSafetyWarnings(id)) {
      // Deduplicate by the dangerous species itself, not by the source candidate.
      // Multiple plausible candidates can share the same toxic look-alike (e.g.
      // ウド and フキ -> ハシリドコロ). Keeping candidate id in the key caused
      // duplicate warning rows and duplicate React keys in SafetyBanner.
      const key = w.inDbId ? `id:${w.inDbId}` : `name:${w.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      warnings.push(w);
    }
  }

  return { hasDangerousCandidate, hasLookalikeRisk: warnings.length > 0, warnings };
}
