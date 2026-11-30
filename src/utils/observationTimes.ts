import type { ScanRecord, UnidentifiedObservation } from '../types';

/** When each observation was made, whether or not a plant was named for it. */
export function observationTimes(
  scans: readonly ScanRecord[],
  unidentified: readonly UnidentifiedObservation[]
): string[] {
  return [
    ...scans.map((record) => record.scannedAt),
    ...unidentified.map((record) => record.observedAt),
  ];
}
