import { CapturedPhoto } from '../types/capture';
import { encodeJpeg } from './encodeJpeg';

/** Longest edge sent for identification; keeps five photos within the request limit. */
export const UPLOAD_MAX_EDGE = 1280;
const UPLOAD_QUALITY = 0.7;

/** Resize and re-encode a captured photo before it leaves the device. */
export function prepareUploadPhoto(photo: CapturedPhoto): Promise<string> {
  return encodeJpeg(photo.uri, UPLOAD_MAX_EDGE, UPLOAD_QUALITY);
}
