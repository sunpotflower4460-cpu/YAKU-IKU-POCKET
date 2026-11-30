import { identifyPlant, IdentifyError, IdentifyFailure } from './identifyClient';
import { Plant } from '../types';
import { CapturedPhoto } from '../types/capture';
import { IdentificationCandidate } from '../types/observation';
import { SubjectCategory } from '../types/subject';

/**
 * §11 "同意画面": photos must not leave the device until the user has agreed to
 * the disclosure in Fieldbook settings. Callers pass the current consent value
 * from the store.
 */

/**
 * Discriminated outcome of a scan. A plant is only ever named by a real
 * identification; there is no sample or random result.
 *
 * - `identified`   : one or more candidates (§7.5 — never a single unearned
 *                    certainty). `plant`/`confidence`/`reason` mirror the top
 *                    candidate for callers that only care about the best
 *                    guess; `candidates` carries the full ranked list.
 * - `ai_off`       : the user has not agreed, so nothing was sent.
 * - `unidentified` : the AI could not confidently match a database plant.
 * - `out_of_scope` : Subject Router (v3 §12) classified the photo as
 *                    something other than a vascular plant (fungus, insect,
 *                    non-plant object, unclear image...). Carries an honest
 *                    category + guidance instead of a forced plant match.
 * - `error`        : the call failed (network/limit/timeout/malformed response).
 */
export type ScanOutcome =
  | {
      status: 'identified';
      plant: Plant;
      confidence: number; // 0-100
      isNewDiscovery: boolean;
      reason?: string;
      candidates: IdentificationCandidate[];
    }
  | { status: 'ai_off' }
  | { status: 'unidentified'; reason?: string }
  | { status: 'invalid_photo'; photoIndex: number }
  | { status: 'out_of_scope'; category: SubjectCategory; guidance: string }
  | { status: 'error'; failure: IdentifyFailure; message: string };

/**
 * Identify one specimen from its captured photos. With consent, all photos go
 * to the identification proxy in one request, which returns up to 3 ranked
 * candidates. Without consent nothing is sent.
 */
export async function scanPlant(
  discoveredIds: string[],
  photos: CapturedPhoto[],
  aiConsentGiven: boolean
): Promise<ScanOutcome> {
  if (!aiConsentGiven) return { status: 'ai_off' };
  try {
    const outcome = await identifyPlant(photos);
    if (outcome.status !== 'identified') return outcome;
    const top = outcome.candidates[0];
    return {
      status: 'identified',
      plant: top.plant,
      confidence: top.score.visionScore ?? 0,
      isNewDiscovery: !discoveredIds.includes(top.plant.id),
      reason: top.reason,
      candidates: outcome.candidates,
    };
  } catch (err) {
    console.warn('[AI] Identification failed:', err);
    return {
      status: 'error',
      failure: err instanceof IdentifyError ? err.failure : 'unavailable',
      message: err instanceof Error ? err.message : 'unknown error',
    };
  }
}
