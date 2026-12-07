import type { PhotoOrgan } from './capture';

// Adding Pl@ntNet changes which services can receive a photo. Older consent
// records are accepted again in the app after the new disclosure is shown.
export const AI_CONSENT_VERSION = 2;
export const MAX_IDENTIFY_BODY_BYTES = 4_000_000;
export const MAX_IDENTIFY_PHOTO_BYTES = 1_500_000;

export type IdentifyPhoto = {
  /** Base64 JPEG or PNG without a data URL prefix. */
  data: string;
  organ: PhotoOrgan;
};

export type IdentifyErrorCode =
  | 'invalid_request'
  | 'consent_required'
  | 'too_large'
  | 'rate_limited'
  | 'not_configured'
  | 'provider_error';
