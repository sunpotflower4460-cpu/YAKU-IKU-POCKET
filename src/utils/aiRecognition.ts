import { PLANTS } from '../data/plants';
import { MAX_CAPTURE_PHOTOS, type CapturedPhoto } from '../types/capture';
import {
  AI_CONSENT_VERSION, MAX_IDENTIFY_BODY_BYTES, type IdentifyErrorCode, type IdentifyPhoto,
} from '../types/identifyProtocol';
import {
  NEXT_PHOTO_GUIDANCE, PHOTO_ISSUE_LABEL, TAXON_RANK_LABEL,
  type PhotoIssue, type PlantIdentificationOutcome, type PlantScanCandidate,
} from '../types/plantIdentification';
import { SUBJECT_CATEGORY_GUIDANCE } from '../types/subject';
import { IDENTIFY_URL } from './identifyEndpoint';
import { encodeScanPhoto } from './encodeScanPhoto';

const CLIENT_TIMEOUT_MS = 45_000;
const CAMERA_UPLOAD_EDGE = 1568;

export type ScanOutcome =
  | (PlantIdentificationOutcome & { usedRealAI: true })
  | { status: 'ai_off' }
  | { status: 'error'; usedRealAI: true; code: IdentifyErrorCode };

async function preparePhoto(photo: CapturedPhoto, maxEncodedLength: number): Promise<IdentifyPhoto | null> {
  for (const { edge, compress } of [{ edge: CAMERA_UPLOAD_EDGE, compress: 0.86 }, { edge: 1200, compress: 0.76 }]) {
    try {
      const data = await encodeScanPhoto(photo, edge, compress);
      if (data && data.length <= maxEncodedLength) {
        return { data, organ: photo.organ };
      }
    } catch {
      return null;
    }
  }
  return null;
}

const LOCAL_PLANTS = new Map(PLANTS.map((plant) => [plant.id, plant]));

function readOutcome(value: unknown, photoCount: number): PlantIdentificationOutcome {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid identification response');
  const outcome = value as PlantIdentificationOutcome;
  if (outcome.excludedPhotos && (!Array.isArray(outcome.excludedPhotos) || outcome.excludedPhotos.some((issue) =>
    !issue || !Number.isInteger(issue.photoIndex) || issue.photoIndex < 0 || issue.photoIndex >= photoCount ||
      !Object.prototype.hasOwnProperty.call(PHOTO_ISSUE_LABEL, issue.kind)))) {
    throw new Error('Invalid image assessment');
  }
  switch (outcome.status) {
    case 'identified': {
      if (!Array.isArray(outcome.candidates) || !outcome.review ||
          !Array.isArray(outcome.review.providers) || !outcome.review.providers.length ||
          outcome.review.providers.some((provider) => provider !== 'claude' && provider !== 'plantnet') ||
          !['agreement', 'single', 'broader'].includes(outcome.review.mode) ||
          !Array.isArray(outcome.review.cautionPlantIds) ||
          outcome.review.cautionPlantIds.some((id) => typeof id !== 'string') ||
          (outcome.nextPhoto !== undefined && !Object.prototype.hasOwnProperty.call(NEXT_PHOTO_GUIDANCE, outcome.nextPhoto))) break;
      // Keep the current app's knowledge and safety cards when a catalog ID matches.
      const [first, ...rest] = outcome.candidates.slice(0, 3).flatMap<PlantScanCandidate>((candidate) => {
        if (!candidate || typeof candidate !== 'object' || !candidate.score ||
            !Number.isInteger(candidate.score.overallRank) || candidate.score.overallRank < 1) return [];
        if (candidate.plant) {
          const plant = LOCAL_PLANTS.get(candidate.plant.id);
          const reason = typeof candidate.reason === 'string' && candidate.reason.length <= 200 &&
            !/食|毒|害|薬|味|摘|採取|触|摂取|服用|治療|安全|健康|収穫|調理|煎|煮|飲|におい|匂|香|https?:/u.test(candidate.reason)
            ? candidate.reason : undefined;
          return plant ? [{ ...candidate, plant, reason }] : [];
        }
        return typeof candidate.taxon?.scientificName === 'string' &&
          /^[A-Z0-9]{1,16}$/.test(candidate.taxon.id) &&
          Object.prototype.hasOwnProperty.call(TAXON_RANK_LABEL, candidate.taxon.rank) ? [candidate] : [];
      });
      if (first) return { ...outcome, candidates: [first, ...rest] };
      break;
    }
    case 'unidentified':
    case 'catalogue_unavailable':
      if (Object.prototype.hasOwnProperty.call(NEXT_PHOTO_GUIDANCE, outcome.nextPhoto) &&
          (outcome.cautionPlantIds === undefined || (Array.isArray(outcome.cautionPlantIds) &&
            outcome.cautionPlantIds.every((id) => typeof id === 'string')))) return outcome;
      break;
    case 'invalid_photo':
      if (Number.isInteger(outcome.photoIndex) && outcome.photoIndex >= 0 && outcome.photoIndex < photoCount) return outcome;
      break;
    case 'photo_quality':
      if (outcome.excludedPhotos?.length) return outcome;
      break;
    case 'out_of_scope':
      if (Object.prototype.hasOwnProperty.call(SUBJECT_CATEGORY_GUIDANCE, outcome.category) &&
          !['vascular_plant', 'bryophyte', 'plant_alga'].includes(outcome.category)) {
        return { ...outcome, guidance: SUBJECT_CATEGORY_GUIDANCE[outcome.category] };
      }
      break;
  }
  throw new Error('Invalid identification response');
}

export async function scanPlant(
  _discoveredIds: string[],
  photos: readonly CapturedPhoto[] = [],
  aiConsentGiven = false,
): Promise<ScanOutcome> {
  // No consent means no image preparation, network call, or invented result.
  if (!aiConsentGiven) return { status: 'ai_off' };
  if (!photos.length || photos.length > MAX_CAPTURE_PHOTOS) {
    return { status: 'error', usedRealAI: true, code: 'invalid_request' };
  }
  if (!IDENTIFY_URL) return { status: 'error', usedRealAI: true, code: 'not_configured' };

  const maxEncodedLength = Math.min(1_950_000, Math.floor((MAX_IDENTIFY_BODY_BYTES - 4096) / photos.length));
  const upload: IdentifyPhoto[] = [];
  const uploadedIndices: number[] = [];
  const localIssues: PhotoIssue[] = [];
  for (const [photoIndex, photo] of photos.entries()) {
    const prepared = await preparePhoto(photo, maxEncodedLength);
    if (!prepared) {
      localIssues.push({ photoIndex, kind: 'unreadable' });
      continue;
    }
    upload.push(prepared);
    uploadedIndices.push(photoIndex);
  }
  if (!upload.length) {
    return photos.length === 1 ? { status: 'invalid_photo', photoIndex: 0, usedRealAI: true }
      : { status: 'photo_quality', excludedPhotos: localIssues, usedRealAI: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
  try {
    const response = await fetch(IDENTIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ consentVersion: AI_CONSENT_VERSION, photos: upload }),
      signal: controller.signal,
    });

    const value = await response.json().catch(() => undefined);
    if (!response.ok) {
      const code = value?.error;
      const supported = code === 'rate_limited' || code === 'not_configured' ||
        code === 'consent_required' || code === 'too_large' || code === 'invalid_request';
      return { status: 'error', usedRealAI: true, code: response.status === 429 ? 'rate_limited' : supported ? code : 'provider_error' };
    }
    const outcome = readOutcome(value, upload.length);
    const excludedPhotos = [...localIssues, ...(outcome.excludedPhotos ?? []).map((issue) => ({
      ...issue, photoIndex: uploadedIndices[issue.photoIndex],
    }))].sort((a, b) => a.photoIndex - b.photoIndex);
    if (outcome.status === 'invalid_photo') {
      return { ...outcome, photoIndex: uploadedIndices[outcome.photoIndex], excludedPhotos, usedRealAI: true };
    }
    return { ...outcome, excludedPhotos, usedRealAI: true };
  } catch {
    return { status: 'error', usedRealAI: true, code: 'provider_error' };
  } finally {
    clearTimeout(timer);
  }
}
