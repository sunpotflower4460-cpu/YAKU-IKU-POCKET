// Gate 0-3 determination (v3 §10.3, PR21).
//
// The gate a user has reached caps which PlantUse content categories can be
// shown for a given observation. This is deliberately conservative and
// data-driven (identification state + source origin + look-alike risk) —
// never inferred from AI confidence scores alone.

import { DangerLevel } from '../types';
import { IdentificationState } from '../types/observation';
import { PlantUse, PlantUseCategory, SourceOrigin, UseGate } from '../types/plantUse';

const RECORDED_STATES: readonly IdentificationState[] = ['user_selected', 'community_supported', 'expert_verified'];

/**
 * A reported non-field origin can qualify for general reference content.
 * The origin answers how the specimen was obtained. The verification state
 * tracks whether a qualified reviewer identified that specific specimen.
 */
const NON_FIELD_ORIGINS: readonly SourceOrigin[] = [
  'store_bought_food',
  'store_bought_herb',
  'home_grown_verified',
  'nursery_plant',
];

export function determineMaxGate(params: {
  origin: SourceOrigin;
  identificationState: IdentificationState;
  hasDangerousLookalike: boolean;
  /** Required to open Gate 2. A missing category defaults to lower access. */
  plantDanger?: DangerLevel;
}): UseGate {
  const { origin, identificationState, hasDangerousLookalike, plantDanger } = params;

  if (!RECORDED_STATES.includes(identificationState) || plantDanger === 'RED') return 'gate0';

  const hasNonFieldOrigin = NON_FIELD_ORIGINS.includes(origin);
  if (hasNonFieldOrigin && identificationState === 'expert_verified' && plantDanger === 'GREEN') return 'gate2';
  if (hasDangerousLookalike) return 'gate0';

  return hasNonFieldOrigin || origin === 'wild_observed' || origin === 'wild_collected' ? 'gate1' : 'gate0';
}

const GATE_RANK: Record<UseGate, number> = { gate0: 0, gate1: 1, gate2: 2, gate3: 3 };

/** The minimum gate required before a use category's content may be shown at all. */
export function requiredGateForCategory(category: PlantUseCategory): UseGate {
  switch (category) {
    case 'ecology':
    case 'culture':
      return 'gate0';
    case 'cultivation':
    case 'garden':
    case 'decoration':
      return 'gate1';
    case 'food':
    case 'drink':
    case 'preservation':
    case 'craft':
    case 'dye':
    case 'fragrance':
    case 'traditional_medicine':
    default:
      return 'gate2';
  }
}

export function isGateAtLeast(achieved: UseGate, required: UseGate): boolean {
  return GATE_RANK[achieved] >= GATE_RANK[required];
}

/**
 * Whether a use *category* has reached its required gate — the gate-rank
 * check only, with no `allowedOrigins` check. Do NOT use this to decide
 * whether to render a `PlantUse` card as unlocked; that check must also
 * enforce `allowedOrigins`, so use `isUseUnlocked` for that instead (PR34).
 * This stays exported for cases that need the gate-only fact — e.g.
 * distinguishing "gate not reached" from "origin not allowed" when composing
 * a locked-state message.
 */
export function isCategoryUnlocked(category: PlantUseCategory, achievedGate: UseGate): boolean {
  return isGateAtLeast(achievedGate, requiredGateForCategory(category));
}

/**
 * Whether a specific PlantUse card should render as unlocked (PR34). This is
 * the check the plant detail screen should call instead of
 * `isCategoryUnlocked` directly — `PlantUse.allowedOrigins` had been declared
 * on every use since PR22 but was never actually consulted anywhere, so a
 * card whose content is only valid for e.g. `store_bought_food` (a real,
 * cited recipe) would render as unlocked for ANY origin that reaches the
 * category's gate, including `nursery_plant` — an origin this app cannot
 * verify any better than a wild find (see NON_FIELD_ORIGINS's comment).
 *
 * An empty `allowedOrigins` is treated as "not origin-restricted" (unlocked
 * whenever the category gate is reached) rather than "never unlockable" —
 * every use currently in this app's content sets a non-empty list, but a
 * future one that genuinely has no origin restriction shouldn't be
 * permanently hidden by omission.
 */
export function isUseUnlocked(use: PlantUse, achievedGate: UseGate, origin: SourceOrigin): boolean {
  if (!isCategoryUnlocked(use.category, achievedGate)) return false;
  if (use.allowedOrigins.length === 0) return true;
  return use.allowedOrigins.includes(origin);
}
