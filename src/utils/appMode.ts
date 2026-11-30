// Single source of truth for demo vs. real identification.
//
// Demo mode (the user has not agreed to send photos to the AI provider) uses the
// weighted-random mock. Per the product directive, demo results are VIEW-ONLY:
// they must never be persisted as real observations, must not grant XP, and must
// not register plants to the collection. Only real identifications may be saved.
//
// Real identification goes through the app's own proxy (api/identify.ts). The
// app holds no provider key. See docs/SAFETY_POLICY.md.
//
// AI consent (§11 "同意画面"): `aiConsentGiven` is read from the store at the
// call site (components) so this module stays a plain, store-independent utility.

/** True when the app should use the random mock: consent not given. */
export function isDemoMode(aiConsentGiven: boolean): boolean {
  return !aiConsentGiven;
}

/** True when real identifications may be saved to the user's collection. */
export function canPersistObservations(aiConsentGiven: boolean): boolean {
  return !isDemoMode(aiConsentGiven);
}
