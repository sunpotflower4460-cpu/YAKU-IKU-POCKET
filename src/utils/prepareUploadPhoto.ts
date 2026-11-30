import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { CapturedPhoto } from '../types/capture';

/** Longest edge sent for identification; keeps five photos within the request limit. */
export const UPLOAD_MAX_EDGE = 1280;
const UPLOAD_QUALITY = 0.7;

/**
 * Resize and re-encode a captured photo before it leaves the device. The new
 * JPEG carries none of the original file's metadata. Returns raw base64.
 */
export async function prepareUploadPhoto(photo: CapturedPhoto): Promise<string> {
  const context = ImageManipulator.manipulate(photo.uri);
  let image = await context.renderAsync();
  if (Math.max(image.width, image.height) > UPLOAD_MAX_EDGE) {
    context.resize(image.width >= image.height ? { width: UPLOAD_MAX_EDGE } : { height: UPLOAD_MAX_EDGE });
    image = await context.renderAsync();
  }
  const { base64 } = await image.saveAsync({ base64: true, compress: UPLOAD_QUALITY, format: SaveFormat.JPEG });
  if (!base64) throw new Error('Image encoder returned no data');
  return base64.replace(/^data:image\/jpeg;base64,/, '');
}
