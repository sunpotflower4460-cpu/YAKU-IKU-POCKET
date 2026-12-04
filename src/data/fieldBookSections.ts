import type { FieldReading } from './fieldGuide';

export type ReaderSection = { id: string; title: string };

export const READER_START: ReaderSection = { id: 'start', title: '冒頭' };
export const READER_PHOTO = 'photo';
export const READER_INGREDIENTS: ReaderSection = { id: 'ingredients', title: '材料' };
export const READER_METHOD: ReaderSection = { id: 'method', title: '作り方' };
export const READER_TIP: ReaderSection = { id: 'tip', title: 'ひと工夫' };
export const READER_WISDOM: ReaderSection = { id: 'wisdom', title: '暮らしの知恵' };
export const READER_HEALTH: ReaderSection = { id: 'health', title: '健康との関わり' };
export const READER_REFERENCES = 'references';

export function readingTextSectionId(title: string) {
  return 'text:' + title;
}

export function readingSections(article: FieldReading): ReaderSection[] {
  const body = article.kind === 'recipe'
    ? [READER_INGREDIENTS, READER_METHOD, ...(article.tip ? [READER_TIP] : [])]
    : article.sections.map(({ title }) => ({ id: readingTextSectionId(title), title }));

  return [
    READER_START,
    { id: READER_PHOTO, title: article.comparison?.title ?? '写真' },
    ...body,
    ...(article.wisdom ? [READER_WISDOM] : []),
    ...(article.health ? [READER_HEALTH] : []),
    { id: READER_REFERENCES, title: article.kind === 'recipe' ? '食材と衛生の参考資料' : '参考資料' },
  ];
}

export function findReadingSection(article: FieldReading, id: unknown) {
  if (typeof id !== 'string') return undefined;
  return readingSections(article).find((section) => section.id === id);
}
