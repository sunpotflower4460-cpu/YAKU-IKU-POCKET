import type { CapturedPhoto } from '../types/capture';

export async function encodeScanPhoto(photo: CapturedPhoto, edge: number, compress: number): Promise<string | undefined> {
  const image = new Image();
  image.src = photo.uri;
  await image.decode();
  const scale = Math.min(1, edge / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return undefined;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const jpeg = canvas.toDataURL('image/jpeg', compress);
  const prefix = 'data:image/jpeg;base64,';
  return jpeg.startsWith(prefix) ? jpeg.slice(prefix.length) : undefined;
}
