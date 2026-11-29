export const NEWS_CATEGORY_LABELS = {
  safety: '安全情報',
  observation: '季節・観察',
  research: '研究・催し',
} as const;

export type NewsCategory = keyof typeof NEWS_CATEGORY_LABELS;

export const PLANT_NEWS_SOURCES = {
  mhlw: {
    name: '厚生労働省',
    category: 'safety',
    page: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html',
    articlePaths: ['/content/', '/topics/syokuchu/', '/stf/'],
  },
  makino: {
    name: '高知県立牧野植物園',
    category: 'observation',
    page: 'https://makinomigoro.jp/category/guide/',
    articlePaths: ['/guide/'],
  },
  palace: {
    name: '環境省 皇居外苑',
    category: 'observation',
    page: 'https://www.env.go.jp/garden/kokyogaien/news/Letter_of_season/index.html',
    articlePaths: ['/garden/kokyogaien/news/'],
  },
  nibn: {
    name: '医薬基盤・健康・栄養研究所',
    category: 'research',
    page: 'https://www.nibn.go.jp/activities/medical-herb.html',
    articlePaths: ['/pr/', '/activities/'],
  },
} as const satisfies Record<string, {
  name: string;
  category: NewsCategory;
  page: `https://${string}`;
  articlePaths: readonly string[];
}>;

export type NewsSourceId = keyof typeof PLANT_NEWS_SOURCES;
export const NEWS_SOURCE_IDS = Object.keys(PLANT_NEWS_SOURCES) as NewsSourceId[];

export type PlantNewsItem = {
  source: NewsSourceId;
  title: string;
  publishedOn: string;
  url: `https://${string}`;
};

export type PlantNewsSnapshot = {
  checkedAt: string;
  items: PlantNewsItem[];
  unavailable: NewsSourceId[];
};

export const NEWS_REFRESH_MS = 60 * 60 * 1000;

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

export function sortNews(items: PlantNewsItem[]): PlantNewsItem[] {
  const byDate = [...items].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
  const seen = new Set<string>();
  return byDate.filter(({ url }) => {
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNewsSourceId(value: unknown): value is NewsSourceId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PLANT_NEWS_SOURCES, value);
}

export function parsePlantNewsSnapshot(value: unknown): PlantNewsSnapshot | undefined {
  if (!isRecord(value) || typeof value.checkedAt !== 'string' || !Number.isFinite(Date.parse(value.checkedAt)) ||
      !Array.isArray(value.items) || value.items.length > 40 ||
      !Array.isArray(value.unavailable) || !value.unavailable.every(isNewsSourceId)) return undefined;

  const items: PlantNewsItem[] = [];
  for (const item of value.items) {
    if (!isRecord(item) || !isNewsSourceId(item.source) ||
        typeof item.url !== 'string' || !item.url.startsWith('https://') ||
        typeof item.title !== 'string' || !item.title.trim() || item.title.length > 240 ||
        typeof item.publishedOn !== 'string' || !isNewsDay(item.publishedOn)) return undefined;
    if (!isNewsArticleUrl(item.source, item.url)) return undefined;
    items.push({ source: item.source, url: item.url, title: item.title, publishedOn: item.publishedOn });
  }
  return { checkedAt: value.checkedAt, items: sortNews(items), unavailable: value.unavailable };
}

export function retainUnavailableNews(
  latest: PlantNewsSnapshot,
  previous: PlantNewsSnapshot | null,
): PlantNewsSnapshot {
  if (previous && Date.parse(previous.checkedAt) > Date.parse(latest.checkedAt)) return previous;
  if (!previous || latest.unavailable.length === 0) return latest;
  const saved = previous.items.filter(({ source }) => latest.unavailable.includes(source));
  return { ...latest, items: sortNews([...latest.items, ...saved]) };
}
