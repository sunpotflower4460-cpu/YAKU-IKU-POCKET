import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import type { CapturedPhoto } from '../types/capture';

export async function encodeScanPhoto(photo: CapturedPhoto, edge: number, compress: number): Promise<string | undefined> {
  const resize = Math.max(photo.width, photo.height) > edge
    ? [{ resize: photo.width >= photo.height ? { width: edge } : { height: edge } }]
    : [];
  const result = await manipulateAsync(photo.uri, resize, { base64: true, compress, format: SaveFormat.JPEG });
  return result.base64;
}
