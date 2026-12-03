import { type PlantNewsItem, type PlantNewsSnapshot } from '../plantNews';
import { formatPlantNewsDay, organizePlantNews, presentPlantNewsHeadline } from '../plantNewsPresentation';

const recipe: PlantNewsItem = {
  source: 'ozu',
  url: 'https://www.city.ozu.ehime.jp/soshiki/kenkou/69954.html',
  title: '「薬膳」を取り入れてみませんか',
  publishedOn: '2026-12-01',
};
const flowers: PlantNewsItem = {
  source: 'makino',
  url: 'https://makinomigoro.jp/guide/18704/',
  title: '野生の菊が見ごろです（11/20更新）',
  publishedOn: '2026-11-20',
};
const oldEvent: PlantNewsItem = {
  source: 'nibn',
  url: 'https://www.nibn.go.jp/pr/ex_press/20260701.html',
  title: '一般公開（薬用植物資源研究センター）',
  publishedOn: '2026-07-01',
};
const notice: PlantNewsItem = {
  source: 'mhlw',
  url: 'https://www.mhlw.go.jp/content/001681274.pdf',
  title: '事務連絡「有毒植物の誤食による食中毒防止の徹底について」',
  publishedOn: '2026-12-02',
};

describe('plant news presentation', () => {
  it('shows verified copy only for the matching source article and version', () => {
    expect(presentPlantNewsHeadline(recipe).headline).toBe('身近な食材で作る、大洲市の薬膳レシピ');
    const later = { ...recipe, publishedOn: '2026-12-02' };
    expect(presentPlantNewsHeadline(later)).toEqual({ headline: recipe.title });
    const other = { ...recipe, url: 'https://www.city.ozu.ehime.jp/soshiki/kenkou/other.html' as const };
    expect(presentPlantNewsHeadline(other)).toEqual({ headline: recipe.title });
  });

  it('attaches a source photo only to the edition the photo depicts', () => {
    const maple: PlantNewsItem = {
      source: 'palace',
      url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00237.html',
      title: 'モミジ通りの紅葉',
      publishedOn: '2026-12-02',
    };
    expect(presentPlantNewsHeadline(maple).photo).toBe('momiji');
    expect(presentPlantNewsHeadline({ ...maple, publishedOn: '2026-12-05' }).photo).toBeUndefined();
    expect(presentPlantNewsHeadline({ ...maple, title: 'モミジ通りの紅葉（追記）' }).photo).toBeUndefined();
  });

  it('removes duplicate title dates and retains differing dates as quoted context', () => {
    expect(presentPlantNewsHeadline(flowers)).toEqual({ headline: '野生の菊が見ごろ' });
    expect(presentPlantNewsHeadline({ ...flowers, publishedOn: '2026-11-21' })).toEqual({
      headline: '野生の菊が見ごろ',
      detail: '原文の見出しでは11月20日更新',
    });
    expect(formatPlantNewsDay('2026-12-01')).toBe('2026年12月1日');
  });

  it('groups two weeks of Japan calendar dates without promoting an old event or a safety notice', () => {
    const boundary: PlantNewsItem = { ...flowers, url: 'https://makinomigoro.jp/guide/boundary/', publishedOn: '2026-11-19' };
    const earlier: PlantNewsItem = { ...flowers, url: 'https://makinomigoro.jp/guide/old/', publishedOn: '2026-11-18' };
    const snapshot: PlantNewsSnapshot = {
      checkedAt: '2026-12-01T15:00:00Z',
      items: [notice, recipe, flowers, boundary, earlier, oldEvent],
      unavailable: [],
    };
    expect(organizePlantNews(snapshot, 'all', false)).toEqual({
      lead: recipe,
      recent: [flowers, boundary, notice],
      earlier: [earlier, oldEvent],
    });
    expect(organizePlantNews(snapshot, 'safety', false)).toEqual({
      recent: [notice],
      earlier: [],
      lead: undefined,
    });
    expect(organizePlantNews(snapshot, 'all', true)).toEqual({
      recent: [],
      earlier: [recipe, flowers, boundary, earlier, oldEvent, notice],
    });
  });
});
