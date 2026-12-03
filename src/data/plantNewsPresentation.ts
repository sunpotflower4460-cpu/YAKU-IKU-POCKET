import {
  NEWS_REFRESH_MS,
  PLANT_NEWS_SOURCES,
  newsDayInJapan,
  prioritizePlantNews,
  type NewsCategory,
  type PlantNewsItem,
  type PlantNewsSnapshot,
} from './plantNews';

const RECENT_DAYS = 14;
const DAY_MS = 24 * NEWS_REFRESH_MS;

export type PlantNewsPhoto = 'momiji' | 'kantsubaki';
type Headline = { headline: string; detail?: string; photo?: PlantNewsPhoto };
type ReadingNote = Headline & { originalTitle: string; publishedOn: string };

// Match the original item as well as its URL so a publisher can replace the page
// or issue a new update without inheriting copy written for an earlier version.
const readingNotes: Readonly<Partial<Record<string, ReadingNote>>> = {
  'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00237.html': {
    originalTitle: 'モミジ通りの紅葉',
    publishedOn: '2026-12-02',
    headline: '北の丸公園の紅葉',
    detail: 'モミジ並木と、向かいのニシキギ。環境省が11月30日の色づきを写真で紹介しています。',
    photo: 'momiji',
  },
  'https://www.city.ozu.ehime.jp/soshiki/kenkou/69954.html': {
    originalTitle: '「薬膳」を取り入れてみませんか',
    publishedOn: '2026-12-01',
    headline: '身近な食材で作る、大洲市の薬膳レシピ',
    detail: 'チンゲンサイのおかずや、よもぎクッキーなど。大洲市のページで、食生活改善推進協議会のレシピ集を読めます。',
  },
  'https://makinomigoro.jp/guide/18741/': {
    originalTitle: '柑橘類の果実が見ごろです（11/27更新）',
    publishedOn: '2026-11-27',
    headline: '牧野植物園で見比べる柑橘の実と葉',
    detail: 'ダイダイやユズの実を写真で紹介。葉を支える柄の「翼」の形も見比べられます。',
  },
  'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00236.html': {
    originalTitle: 'カンツバキ',
    publishedOn: '2026-11-25',
    headline: '北の丸公園で咲き始めたカンツバキ',
    detail: '濃い緑の葉に映える桃色の花。園内で花が開き始めた様子を、環境省が写真で紹介しています。',
    photo: 'kantsubaki',
  },
};

export function presentPlantNewsHeadline(article: PlantNewsItem): Headline {
  const note = readingNotes[article.url];
  if (note?.publishedOn === article.publishedOn && note.originalTitle === article.title) {
    const { headline, detail, photo } = note;
    return { headline, detail, photo };
  }

  if (article.source === 'makino') {
    const dated = article.title.match(/^(.+?)\s*[（(](\d{1,2})\/(\d{1,2})更新[）)]$/u);
    const headline = (dated?.[1] ?? article.title).replace(/が見ごろです[。！!]?$/u, 'が見ごろ');
    if (dated) {
      const [, month, day] = article.publishedOn.split('-');
      if (Number(month) !== Number(dated[2]) || Number(day) !== Number(dated[3])) {
        return { headline, detail: '原文の見出しでは' + Number(dated[2]) + '月' + Number(dated[3]) + '日更新' };
      }
    }
    return { headline };
  }

  if (article.source === 'mhlw') {
    const notice = article.title.match(/^事務連絡\s*「([^」]+)」$/u);
    if (notice) return { headline: notice[1], detail: '厚生労働省の事務連絡' };
  }

  if (article.source === 'nibn') {
    const event = article.title.match(/^(一般公開|薬草・花まつり)（(薬用植物資源研究センター[^（）]*)）$/u);
    if (event) return { headline: event[2] + 'の' + event[1] };
  }

  if (article.source === 'tokyoHerbs') {
    const course = article.title.match(/^「([^」]+)」(令和\d+年度カリキュラム)(?:[＊*](.+))?$/u);
    if (course) return { headline: course[1], detail: [course[2], course[3]].filter(Boolean).join('・') };
  }

  return { headline: article.title };
}

export function formatPlantNewsDay(value: string): string {
  const [year, month, day] = value.split('-');
  return year + '年' + Number(month) + '月' + Number(day) + '日';
}

export function organizePlantNews(
  snapshot: PlantNewsSnapshot | null,
  category: NewsCategory | 'all',
  saved: boolean,
): { lead?: PlantNewsItem; recent: PlantNewsItem[]; earlier: PlantNewsItem[] } {
  if (!snapshot) return { recent: [], earlier: [] };
  const items = prioritizePlantNews(snapshot.items, category);
  if (saved) return { recent: [], earlier: items };

  const cutoff = newsDayInJapan(Date.parse(snapshot.checkedAt) - (RECENT_DAYS - 1) * DAY_MS);
  const recent = items.filter(({ publishedOn }) => publishedOn >= cutoff);
  const lead = category === 'all'
    ? recent.find(({ source }) => PLANT_NEWS_SOURCES[source].category !== 'safety')
    : undefined;

  return {
    lead,
    recent: recent.filter((item) => item !== lead),
    earlier: items.filter(({ publishedOn }) => publishedOn < cutoff),
  };
}
