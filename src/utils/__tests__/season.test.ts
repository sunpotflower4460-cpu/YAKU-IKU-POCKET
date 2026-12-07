import { PLANTS, getPlantById } from '../../data/plants';
import { seasonForMonth, seasonForDate, isPlantInSeason, seasonsOf, nextSeasonStart } from '../season';

describe('seasonForMonth', () => {
  it('maps each month to the correct season', () => {
    expect(seasonForMonth(3)).toBe('春');
    expect(seasonForMonth(5)).toBe('春');
    expect(seasonForMonth(6)).toBe('夏');
    expect(seasonForMonth(8)).toBe('夏');
    expect(seasonForMonth(9)).toBe('秋');
    expect(seasonForMonth(11)).toBe('秋');
    expect(seasonForMonth(12)).toBe('冬');
    expect(seasonForMonth(1)).toBe('冬');
    expect(seasonForMonth(2)).toBe('冬');
  });
});

describe('seasonForDate', () => {
  it('derives the season from an arbitrary local date', () => {
    expect(seasonForDate(new Date(2026, 0, 15))).toBe('冬'); // January
    expect(seasonForDate(new Date(2026, 6, 1))).toBe('夏'); // July
  });
});

describe('isPlantInSeason (regression)', () => {
  it('still handles range and wrap-around patterns', () => {
    expect(isPlantInSeason('春〜秋（3月〜11月）', '夏')).toBe(true);
    expect(isPlantInSeason('秋〜春', '冬')).toBe(true);
    expect(isPlantInSeason('通年', '夏')).toBe(true);
  });
});

describe('seasonsOf', () => {
  it.each([
    ['p065', ['春', '夏']],
    ['h044', ['春', '夏']],
    ['p027', ['春', '夏', '秋']],
    ['p008', ['春', '夏', '冬']],
  ])('keeps every season stated for %s', (id, expected) => {
    expect(seasonsOf(getPlantById(id)!.season)).toEqual(expect.arrayContaining(expected));
  });

  it('finds at least one season for every catalog plant', () => {
    for (const plant of PLANTS) expect(seasonsOf(plant.season).length).toBeGreaterThan(0);
  });

  it('wraps ranges across the new year', () => {
    expect(seasonsOf('秋〜春')).toEqual(['春', '秋', '冬']);
    expect(seasonsOf('11月〜1月')).toEqual(['秋', '冬']);
  });
});

describe('nextSeasonStart', () => {
  const day = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()];

  it.each([
    [new Date(2027, 2, 1), [2027, 6, 1]],
    [new Date(2027, 4, 31), [2027, 6, 1]],
    [new Date(2027, 5, 1), [2027, 9, 1]],
    [new Date(2027, 10, 30), [2027, 12, 1]],
    [new Date(2027, 11, 1), [2028, 3, 1]],
    [new Date(2028, 1, 29), [2028, 3, 1]],
  ])('moves %s to the first day of the following season', (from, expected) => {
    expect(day(nextSeasonStart(from))).toEqual(expected);
    expect(seasonForDate(nextSeasonStart(from))).not.toBe(seasonForDate(from));
  });
});
