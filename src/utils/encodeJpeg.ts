import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

/**
 * Re-encode an image as a JPEG no larger than `maxEdge` and return raw base64.
 * The new JPEG carries none of the original file's metadata. Native bitmaps and
 * the encoder's temporary file are released before returning.
 */
export async function encodeJpeg(uri: string, maxEdge: number, quality: number): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  const rendered: { release?: () => void }[] = [];
  try {
    let image = await context.renderAsync();
    rendered.push(image);
    if (Math.max(image.width, image.height) > maxEdge) {
      context.resize(image.width >= image.height ? { width: maxEdge } : { height: maxEdge });
      image = await context.renderAsync();
      rendered.push(image);
    }
    const saved = await image.saveAsync({ base64: true, compress: quality, format: SaveFormat.JPEG });
    if (Platform.OS !== 'web') {
      // Only the base64 is used; do not leave a copy of the photo in the cache.
      void FileSystem.deleteAsync(saved.uri, { idempotent: true }).catch(() => {});
    }
    if (!saved.base64) throw new Error('Image encoder returned no data');
    return saved.base64.replace(/^data:image\/jpeg;base64,/, '');
  } finally {
    for (const image of rendered) image.release?.();
    (context as { release?: () => void }).release?.();
  }
}
