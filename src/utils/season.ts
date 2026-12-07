export type Season = '春' | '夏' | '秋' | '冬';

export const SEASON_ORDER: readonly Season[] = ['春', '夏', '秋', '冬'];

/** Pure month→season mapping (1-12), reusable for any date (not just "now"). */
export function seasonForMonth(month: number): Season {
  if (month >= 3 && month <= 5) return '春';
  if (month >= 6 && month <= 8) return '夏';
  if (month >= 9 && month <= 11) return '秋';
  return '冬';
}

/** Season for an arbitrary local Date — used e.g. to bucket past scan history. */
export function seasonForDate(date: Date): Season {
  return seasonForMonth(date.getMonth() + 1);
}

/** The first day of the season after the one `from` falls in. */
export function nextSeasonStart(from: Date): Date {
  // Seasons begin in March, June, September and December.
  const month = [2, 5, 8, 11].find((start) => start > from.getMonth());
  return month === undefined
    ? new Date(from.getFullYear() + 1, 2, 1)
    : new Date(from.getFullYear(), month, 1);
}

export function getCurrentSeason(): Season {
  return seasonForMonth(new Date().getMonth() + 1);
}

export interface SeasonConfig {
  icon: string;
  color: string;
  bg: string;
  desc: string;
}

export const SEASON_CONFIG: Record<Season, SeasonConfig> = {
  春: { icon: 'flower-outline', color: '#C2185B', bg: '#FFF0F5', desc: '春の野草・ハーブが見つかりやすくなっています' },
  夏: { icon: 'sunny-outline', color: '#E65100', bg: '#FFF3E0', desc: '夏の植物が見つかりやすくなっています' },
  秋: { icon: 'leaf-outline', color: '#6D4C41', bg: '#FBE9E7', desc: '秋の植物が見つかりやすくなっています' },
  冬: { icon: 'snow-outline', color: '#1565C0', bg: '#E3F2FD', desc: '冬でも見られる植物が出現します' },
};

// '春〜秋', also written '春（若葉）〜秋' or '春〜初夏'.
const SEASON_RANGE = /([春夏秋冬])(?:（[^（）]*）)?〜(?:初|晩|早)?([春夏秋冬])/g;
// '3月〜5月', also written '2月末〜4月'.
const MONTH_RANGE = /(\d{1,2})月[末頃]?〜(\d{1,2})月/g;

/** Every value from `start` to `end` on a cycle of `size`, wrapping around. */
function cycle(start: number, end: number, size: number): number[] {
  const length = ((end - start + size) % size) + 1;
  return Array.from({ length }, (_, offset) => (start + offset) % size);
}

/**
 * All seasons a plant's free-text season mentions: '通年' / '年中', named
 * seasons, season ranges, and month ranges. The union errs on the side of
 * showing a plant, so a dangerous one is not hidden while it can be mistaken.
 */
export function seasonsOf(plantSeason: string): Season[] {
  if (plantSeason.includes('通年') || plantSeason.includes('年中')) return [...SEASON_ORDER];

  const found = new Set<Season>(SEASON_ORDER.filter((season) => plantSeason.includes(season)));
  for (const [, from, to] of plantSeason.matchAll(SEASON_RANGE)) {
    for (const index of cycle(SEASON_ORDER.indexOf(from as Season), SEASON_ORDER.indexOf(to as Season), 4)) {
      found.add(SEASON_ORDER[index]);
    }
  }
  for (const [, from, to] of plantSeason.matchAll(MONTH_RANGE)) {
    for (const month of cycle(Number(from) - 1, Number(to) - 1, 12)) found.add(seasonForMonth(month + 1));
  }
  return SEASON_ORDER.filter((season) => found.has(season));
}

export function isPlantInSeason(plantSeason: string, season: Season): boolean {
  return seasonsOf(plantSeason).includes(season);
}

/** Return plants that belong to the given season, sorted rarity desc. */
export function getSeasonalPlants<T extends { season: string; rarity: number }>(
  season: Season,
  allPlants: T[]
): T[] {
  return allPlants
    .filter((p) => isPlantInSeason(p.season, season))
    .sort((a, b) => b.rarity - a.rarity);
}
