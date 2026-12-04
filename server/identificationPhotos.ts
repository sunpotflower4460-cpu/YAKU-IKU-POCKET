import sharp from 'sharp';
import type { PhotoOrgan } from '../src/types/capture';
import { MAX_IDENTIFY_PHOTO_BYTES, type IdentifyPhoto } from '../src/types/identifyProtocol';
import type { PhotoIssue } from '../src/types/plantIdentification';

const MAX_EDGE = 1568;
const MAX_INPUT_PIXELS = 8_000_000;
const MIN_SHORT_EDGE = 240;

export type PreparedPhoto = { image: Buffer; organ: PhotoOrgan };
type PhotoAssessment =
  | { photo: PreparedPhoto }
  | { issue: PhotoIssue['kind'] }
  | { invalid: true };

/**
 * Inspect a small luminance image. These rules flag only extreme exposures
 * and nearly featureless frames, including strongly blurred photographs.
 */
async function checkDetail(image: Buffer): Promise<PhotoIssue['kind'] | undefined> {
  const { data, info } = await sharp(image)
    .resize(192, 192, { fit: 'inside' })
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });
  let dark = 0;
  let light = 0;
  let luminance = 0;
  for (const value of data) {
    luminance += value;
    if (value <= 45) dark += 1;
    if (value >= 247) light += 1;
  }
  if (dark / data.length >= 0.99 && luminance / data.length <= 24) return 'too_dark';
  if (light / data.length >= 0.98) return 'too_bright';

  let detail = 0;
  const { width, height } = info;
  for (let row = 1; row < height - 1; row += 1) {
    for (let col = 1; col < width - 1; col += 1) {
      const i = row * width + col;
      const laplacian = 4 * data[i] - data[i - 1] - data[i + 1] - data[i - width] - data[i + width];
      if (Math.abs(laplacian) >= 12) detail += 1;
    }
  }
  if (detail / ((width - 2) * (height - 2)) < 0.007) return 'detail_missing';
}

export async function assessIdentificationPhoto({ data, organ }: IdentifyPhoto): Promise<PhotoAssessment> {
  if (data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return { invalid: true };
  const bytes = Buffer.from(data, 'base64');
  if (bytes.length > MAX_IDENTIFY_PHOTO_BYTES) return { invalid: true };

  try {
    const original = sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' });
    const { format, width, height } = await original.metadata();
    if (format !== 'jpeg' && format !== 'png') return { invalid: true };
    if (!width || !height) return { invalid: true };
    if (Math.min(width, height) < MIN_SHORT_EDGE) return { issue: 'too_small' };

    const image = await original
      .rotate()
      .resize(MAX_EDGE, MAX_EDGE, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 90 })
      .toBuffer();
    const issue = await checkDetail(image);
    return issue ? { issue } : { photo: { image, organ } };
  } catch {
    return { invalid: true };
  }
}
