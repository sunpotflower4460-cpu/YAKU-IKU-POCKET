import { ScanRecord } from '../types';
import { localDayFromISO } from './date';
import { seasonForMonth } from './season';

/**
 * 'YYYY-MM' of the first month of the season that contains `day` ('YYYY-MM-DD').
 * Winter starts in December, so January and February belong to the previous
 * year's period.
 */
export function seasonPeriodKey(day: string): string {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  const season = seasonForMonth(month);
  const start = season === '春' ? 3 : season === '夏' ? 6 : season === '秋' ? 9 : 12;
  const startYear = season === '冬' && month < 3 ? year - 1 : year;
  return `${startYear}-${String(start).padStart(2, '0')}`;
}

/**
 * Seasonal quest progress: distinct in-season plants observed during the current
 * season. Earlier discoveries do not count, so a reward needs new activity.
 */
export function countSeasonalObservations(
  scanHistory: ScanRecord[],
  seasonalPlants: readonly { id: string }[],
  today: string
): number {
  const period = seasonPeriodKey(today);
  const inSeason = new Set(seasonalPlants.map((plant) => plant.id));
  const observed = new Set<string>();
  for (const record of scanHistory) {
    const day = localDayFromISO(record.scannedAt);
    if (day && inSeason.has(record.plantId) && seasonPeriodKey(day) === period) observed.add(record.plantId);
  }
  return observed.size;
}
