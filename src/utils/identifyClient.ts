import { Platform } from 'react-native';
import { AI_CONSENT_VERSION, DEFAULT_IDENTIFY_URL } from '../constants/ai';
import { getPlantById } from '../data/plants';
import { IdentifyRequest, parseIdentifyResponse } from '../shared/identification';
import { CapturedPhoto } from '../types/capture';
import { IdentificationCandidate } from '../types/observation';
import { SubjectCategory, SUBJECT_CATEGORY_GUIDANCE } from '../types/subject';
import { prepareUploadPhoto } from './prepareUploadPhoto';
import { getCurrentSeason, isPlantInSeason } from './season';

/**
 * Covers the upload on a slow connection plus the server's own 20 s provider
 * timeout, so the server's error arrives first and a counted request is not
 * abandoned.
 */
const REQUEST_TIMEOUT_MS = 45_000;

export const IDENTIFY_URL =
  process.env.EXPO_PUBLIC_IDENTIFY_API_URL?.trim() ||
  (Platform.OS === 'web' ? '/api/identify' : DEFAULT_IDENTIFY_URL);

/**
 * Result of an identification attempt.
 *
 * IMPORTANT (safety): a random or guessed plant is never substituted. An
 * unconfident or unknown result is `unidentified`, and every failure throws.
 * `identified` carries a ranked candidate list (§7.5), never a single certainty.
 */
export type IdentifyOutcome =
  | { status: 'identified'; candidates: IdentificationCandidate[] }
  | { status: 'unidentified'; reason?: string }
  | { status: 'invalid_photo'; photoIndex: number }
  | { status: 'out_of_scope'; category: SubjectCategory; guidance: string };

export type IdentifyFailure = 'rate_limited' | 'unavailable';

export class IdentifyError extends Error {
  constructor(readonly failure: IdentifyFailure, message: string) {
    super(message);
  }
}

export async function identifyPlant(
  photos: CapturedPhoto[],
  {
    fetcher = fetch,
    prepare = prepareUploadPhoto,
  }: { fetcher?: typeof fetch; prepare?: (photo: CapturedPhoto) => Promise<string> } = {}
): Promise<IdentifyOutcome> {
  const body: IdentifyRequest = { consentVersion: AI_CONSENT_VERSION, photos: [] };
  // One at a time keeps full-size camera images from piling up in memory.
  for (const [photoIndex, photo] of photos.entries()) {
    try {
      body.photos.push({ data: await prepare(photo), organ: photo.organ });
    } catch {
      return { status: 'invalid_photo', photoIndex };
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let status: number;
  let payload: unknown;
  try {
    const response = await fetcher(IDENTIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    status = response.status;
    payload = await response.json().catch(() => undefined);
  } finally {
    clearTimeout(timeout);
  }

  if (status === 429) throw new IdentifyError('rate_limited', 'Identification limit reached');
  const failure = payload as { error?: unknown; photoIndex?: unknown } | undefined;
  if (status === 400 && failure?.error === 'invalid_photo' && typeof failure.photoIndex === 'number') {
    return { status: 'invalid_photo', photoIndex: failure.photoIndex };
  }
  if (status !== 200) throw new IdentifyError('unavailable', `Identification failed with HTTP ${status}`);

  const result = parseIdentifyResponse(payload);
  if (result.status === 'out_of_scope') {
    return { ...result, guidance: SUBJECT_CATEGORY_GUIDANCE[result.category] };
  }
  if (result.status === 'unidentified') return result;

  const season = getCurrentSeason();
  const candidates = result.candidates.flatMap(({ plantId, confidence, reason }, index) => {
    const plant = getPlantById(plantId);
    if (!plant) return [];
    return [{
      plant,
      score: {
        visionScore: confidence,
        seasonScore: isPlantInSeason(plant.season, season) ? 1 : 0,
        overallRank: index + 1,
      },
      reason,
    }];
  });
  return { status: 'identified', candidates };
}
