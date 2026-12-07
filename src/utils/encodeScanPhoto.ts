import type { CapturedPhoto } from '../types/capture';
import { encodeJpeg } from './encodeJpeg';

export async function encodeScanPhoto(photo: CapturedPhoto, edge: number, compress: number): Promise<string | undefined> {
  // The SDK 57 encoder releases native images and removes temporary JPEG files.
  return encodeJpeg(photo.uri, edge, compress);
}
