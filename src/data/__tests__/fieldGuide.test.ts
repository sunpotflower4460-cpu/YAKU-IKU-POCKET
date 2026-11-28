import { FIELD_READINGS, filterFieldReadings, getFieldReading } from '../fieldGuide';
import { OBSERVATION_ENVIRONMENTS } from '../observationPlaces';

describe('field guide discovery', () => {
  it('finds readings by kana, alternate names, and full-width scientific names', () => {
    expect(filterFieldReadings('　すすき　', 'plant').map(({ id }) => id)).toEqual(['susuki']);
    expect(filterFieldReadings('あし よしず', 'plant').map(({ id }) => id)).toEqual(['yoshi']);
    expect(filterFieldReadings('ＰＨＲＡＧＭＩＴＥＳ　ａｕｓｔｒａｌｉｓ', 'all').map(({ id }) => id)).toEqual(['yoshi']);
  });

  it('combines text, category, and bookmark filters', () => {
    expect(filterFieldReadings('大葉', 'all').map(({ id }) => id)).toEqual(['shiso', 'shiso-onigiri']);
    expect(filterFieldReadings('おおば', 'recipe', ['shiso', 'shiso-onigiri']).map(({ id }) => id)).toEqual(['shiso-onigiri']);
    expect(filterFieldReadings('大葉', 'recipe', ['shiso'])).toEqual([]);
    expect(filterFieldReadings('', 'all', [])).toEqual([]);
  });

  it('keeps linked readings and habitat examples available as app routes', () => {
    for (const article of FIELD_READINGS) {
      for (const target of article.relatedIds ?? []) {
        expect(target).not.toBe(article.id);
        expect(getFieldReading(target)).toBeDefined();
      }
    }
    for (const habitat of OBSERVATION_ENVIRONMENTS) {
      expect(getFieldReading(habitat.exampleReadingId)?.kind).toBe('plant');
    }
  });
});
