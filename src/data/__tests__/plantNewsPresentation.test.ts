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
    expect(presentPlantNewsHeadline(recipe).headline).toBe('大洲の薬膳に、よもぎクッキー');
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
    expect(presentPlantNewsHeadline(flowers)).toEqual({ headline: '牧野植物園から、野生の菊の見ごろ便り' });
    expect(presentPlantNewsHeadline({ ...flowers, publishedOn: '2026-11-21' })).toEqual({
      headline: '牧野植物園から、野生の菊の見ごろ便り',
      detail: '原文の見出しでは11月20日更新',
    });
    expect(formatPlantNewsDay('2026-12-01')).toBe('2026年12月1日');
  });

  it('edits fresh headlines from an eligible photo or the factual subject of the original', () => {
    const garden: PlantNewsItem = {
      source: 'palace',
      url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00234.html',
      title: 'ツワブキ',
      publishedOn: '2026-11-11',
      thumbnail: {
        url: 'https://www.env.go.jp/garden/content/000440711.jpg',
        alt: 'ツワブキの黄色い花のアップ',
        takenOn: '2026-11-09',
      },
    };
    expect(presentPlantNewsHeadline(garden).headline).toBe('ツワブキの黄色い花、北の丸公園から');
    const mixedPhoto = { ...garden, thumbnail: { ...garden.thumbnail!, alt: 'ツワブキの葉と黄色いキクの花' } };
    expect(presentPlantNewsHeadline(mixedPhoto).headline).toBe('ツワブキを訪ねて、皇居外苑の季節便り');
    expect(presentPlantNewsHeadline(oldEvent).headline).toBe('一般公開で知る、薬用植物資源研究センター');
    expect(presentPlantNewsHeadline(notice).headline).toBe('有毒植物の誤食を防ぐには。厚生労働省の通知');
    expect(presentPlantNewsHeadline({
      ...flowers,
      title: 'ナガラッパバナが見ごろです（11/20更新）',
      highlight: 'greenhouseOverhead',
    }).headline).toBe('温室で見上げる、ナガラッパバナの花');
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
