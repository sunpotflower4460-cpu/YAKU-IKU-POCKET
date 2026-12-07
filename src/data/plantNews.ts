export const NEWS_CATEGORY_LABELS = {
  observation: '季節・観察',
  food: '薬膳・食文化',
  research: '研究・催し',
  safety: '安全情報',
} as const;

export type NewsCategory = keyof typeof NEWS_CATEGORY_LABELS;

export const PLANT_NEWS_SOURCES = {
  mhlw: {
    name: '厚生労働省',
    category: 'safety',
    page: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html',
    articlePaths: ['/content/', '/topics/syokuchu/', '/stf/'],
    days: 365,
  },
  makino: {
    name: '高知県立牧野植物園',
    category: 'observation',
    page: 'https://makinomigoro.jp/category/guide/',
    articlePaths: ['/guide/'],
    days: 90,
  },
  palace: {
    name: '環境省 皇居外苑',
    category: 'observation',
    page: 'https://www.env.go.jp/garden/kokyogaien/news/Letter_of_season/index.html',
    articlePaths: ['/garden/kokyogaien/news/'],
    days: 90,
  },
  nibn: {
    name: '医薬基盤・健康・栄養研究所',
    category: 'research',
    page: 'https://www.nibn.go.jp/activities/medical-herb.html',
    articlePaths: ['/pr/', '/activities/'],
    days: 365,
  },
  tokyoHerbs: {
    name: '東京生薬協会',
    category: 'research',
    page: 'https://www.tokyo-shoyaku.com/news.php',
    articlePaths: ['/news.php?topic='],
    days: 365,
  },
  ozu: {
    name: '大洲市 健康増進課',
    category: 'food',
    page: 'https://www.city.ozu.ehime.jp/soshiki/kenkou/',
    articlePaths: ['/soshiki/kenkou/'],
    days: 120,
  },
} as const satisfies Record<string, {
  name: string;
  category: NewsCategory;
  page: `https://${string}`;
  articlePaths: readonly string[];
  days: number;
}>;

export type NewsSourceId = keyof typeof PLANT_NEWS_SOURCES;
export const NEWS_SOURCE_IDS = Object.keys(PLANT_NEWS_SOURCES) as NewsSourceId[];

export type PlantNewsThumbnail = {
  url: `https://${string}`;
  alt: string;
  takenOn: string;
};

const MAKINO_HIGHLIGHTS = ['greenhouseOverhead', 'limestoneGarden', 'corridor', 'kanranExhibition'] as const;
export type MakinoHighlight = typeof MAKINO_HIGHLIGHTS[number];

export type PlantNewsItem = {
  source: NewsSourceId;
  title: string;
  publishedOn: string;
  url: `https://${string}`;
  thumbnail?: PlantNewsThumbnail;
  highlight?: MakinoHighlight;
};

export type PlantNewsSnapshot = {
  checkedAt: string;
  items: PlantNewsItem[];
  unavailable: NewsSourceId[];
};

export const NEWS_REFRESH_MS = 60 * 60 * 1000;
const DAY_MS = 24 * NEWS_REFRESH_MS;
const JST_OFFSET_MS = 9 * NEWS_REFRESH_MS;

export function newsDayInJapan(time: number): string {
  const date = new Date(time + JST_OFFSET_MS);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}

export function withinNewsWindow(source: NewsSourceId, day: string, checkedAt: number): boolean {
  const oldest = newsDayInJapan(checkedAt - PLANT_NEWS_SOURCES[source].days * DAY_MS);
  return day >= oldest && day <= newsDayInJapan(checkedAt);
}

export function isNewsArticleUrl(source: NewsSourceId, href: string): href is PlantNewsItem['url'] {
  const { page, articlePaths } = PLANT_NEWS_SOURCES[source];
  // The server resolves relative links. Match its canonical URLs without
  // relying on unsupported URL properties in React Native.
  const origin = page.slice(0, page.indexOf('/', 'https://'.length));
  return !/[\s\\#]/.test(href) && articlePaths.some((path) => href.startsWith(origin + path));
}

export function isNewsDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function makinoPeakSubject(title: string): string | undefined {
  return title.trim().match(/^(.{1,55}?)が(?:見ごろ|見頃)(?:です)?[。！!]?(?:\s*[（(]\d{1,2}\/\d{1,2}更新[）)])?$/u)?.[1];
}

export function sortNews(items: PlantNewsItem[]): PlantNewsItem[] {
  const byDate = [...items].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
  const seen = new Set<string>();
  return byDate.filter(({ url }) => {
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}

export function prioritizePlantNews(items: PlantNewsItem[], category: NewsCategory | 'all'): PlantNewsItem[] {
  if (category !== 'all') return items.filter(({ source }) => PLANT_NEWS_SOURCES[source].category === category);
  const safety = items.filter(({ source }) => PLANT_NEWS_SOURCES[source].category === 'safety');
  const features = items.filter(({ source }) => PLANT_NEWS_SOURCES[source].category !== 'safety');
  return [...features, ...safety];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNewsSourceId(value: unknown): value is NewsSourceId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PLANT_NEWS_SOURCES, value);
}

export function parsePlantNewsThumbnail(
  value: unknown,
  article: Pick<PlantNewsItem, 'source' | 'publishedOn'>,
): PlantNewsThumbnail | undefined {
  if (article.source !== 'palace' || !isRecord(value) ||
      typeof value.url !== 'string' || !/^https:\/\/www\.env\.go\.jp\/garden\/content\/\d+\.jpg$/u.test(value.url) ||
      typeof value.alt !== 'string' || !value.alt.trim() || value.alt.length > 120 ||
      typeof value.takenOn !== 'string' || !isNewsDay(value.takenOn) || value.takenOn > article.publishedOn) return undefined;
  return { url: value.url as PlantNewsThumbnail['url'], alt: value.alt.trim(), takenOn: value.takenOn };
}

export function parsePlantNewsSnapshot(value: unknown): PlantNewsSnapshot | undefined {
  if (!isRecord(value) || typeof value.checkedAt !== 'string' || !Number.isFinite(Date.parse(value.checkedAt)) ||
      !Array.isArray(value.items) || value.items.length > 40 ||
      !Array.isArray(value.unavailable) || value.unavailable.length > NEWS_SOURCE_IDS.length ||
      !value.unavailable.every(isNewsSourceId)) return undefined;

  const checkedOn = newsDayInJapan(Date.parse(value.checkedAt));
  const items: PlantNewsItem[] = [];
  for (const item of value.items) {
    if (!isRecord(item) || !isNewsSourceId(item.source) ||
        typeof item.url !== 'string' || !item.url.startsWith('https://') ||
        typeof item.title !== 'string' || !item.title.trim() || item.title.length > 240 ||
        typeof item.publishedOn !== 'string' || !isNewsDay(item.publishedOn) || item.publishedOn > checkedOn) return undefined;
    if (!isNewsArticleUrl(item.source, item.url)) return undefined;
    const article = { source: item.source, url: item.url, title: item.title, publishedOn: item.publishedOn };
    const thumbnail = parsePlantNewsThumbnail(item.thumbnail, article);
    const highlight = article.source === 'makino' ? MAKINO_HIGHLIGHTS.find((value) => item.highlight === value) : undefined;
    items.push({ ...article, ...(thumbnail && { thumbnail }), ...(highlight && { highlight }) });
  }
  return { checkedAt: value.checkedAt, items: sortNews(items), unavailable: [...new Set<NewsSourceId>(value.unavailable)] };
}

export function hasUsableNews(snapshot: PlantNewsSnapshot): boolean {
  // Six official sources never all run dry at once: an empty result is a fault.
  return snapshot.unavailable.length < NEWS_SOURCE_IDS.length && snapshot.items.length > 0;
}

export function retainUnavailableNews(
  latest: PlantNewsSnapshot,
  previous: PlantNewsSnapshot | null,
): PlantNewsSnapshot {
  if (previous && Date.parse(previous.checkedAt) > Date.parse(latest.checkedAt)) return previous;
  if (!previous || latest.unavailable.length === 0) return latest;
  const represented = new Set(latest.items.map(({ source }) => source));
  const checkedAt = Date.parse(latest.checkedAt);
  const saved = previous.items.filter(({ source, publishedOn }) => (
    latest.unavailable.includes(source) && !represented.has(source) && withinNewsWindow(source, publishedOn, checkedAt)
  ));
  return { ...latest, items: sortNews([...latest.items, ...saved]) };
}
