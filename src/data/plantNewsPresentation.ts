import {
  NEWS_REFRESH_MS,
  PLANT_NEWS_SOURCES,
  makinoPeakSubject,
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
    headline: '赤が深まる、モミジ通り',
    detail: '11月30日の北の丸公園。並木のモミジと、その向かいで色づくニシキギを写真でたどります。',
    photo: 'momiji',
  },
  'https://www.city.ozu.ehime.jp/soshiki/kenkou/69954.html': {
    originalTitle: '「薬膳」を取り入れてみませんか',
    publishedOn: '2026-12-01',
    headline: '大洲の薬膳に、よもぎクッキー',
    detail: 'チンゲンサイのおかずも。身近な食材を使うレシピ集です。',
  },
  'https://makinomigoro.jp/guide/18741/': {
    originalTitle: '柑橘類の果実が見ごろです（11/27更新）',
    publishedOn: '2026-11-27',
    headline: 'ユズとダイダイ、葉にも違い',
    detail: '実の色と形。葉を支える柄の「翼」も、写真で見比べられます。',
  },
  'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00236.html': {
    originalTitle: 'カンツバキ',
    publishedOn: '2026-11-25',
    headline: '葉の奥に、桃色のカンツバキ',
    detail: '北の丸公園で花が開き始めたころの写真です。',
    photo: 'kantsubaki',
  },
};

function makinoHeadline(article: PlantNewsItem): Headline {
  const dated = article.title.match(/^(.+?)\s*[（(](\d{1,2})\/(\d{1,2})更新[）)]$/u);
  const title = dated?.[1] ?? article.title;
  const subject = makinoPeakSubject(title);
  let headline = title;
  if (subject) {
    if (article.highlight === 'greenhouseOverhead') {
      headline = `温室で見上げる、${subject}の花`;
    } else if (article.highlight === 'limestoneGarden') {
      headline = `石灰岩植生園にも、${subject}が見ごろ`;
    } else if (article.highlight === 'corridor') {
      headline = `回廊に咲く、${subject}`;
    } else if (article.highlight === 'kanranExhibition') {
      headline = `寒蘭展で出会う、${subject}`;
    } else if (subject.startsWith('野生の')) {
      headline = `牧野植物園から、${subject}の見ごろ便り`;
    } else if (subject.endsWith('の園芸品種')) {
      headline = `${subject}、牧野植物園で見ごろ`;
    } else {
      headline = `${subject}が見ごろ。牧野植物園から`;
    }
  }
  if (dated) {
    const [, month, day] = article.publishedOn.split('-');
    if (Number(month) !== Number(dated[2]) || Number(day) !== Number(dated[3])) {
      return { headline, detail: '原文の見出しでは' + Number(dated[2]) + '月' + Number(dated[3]) + '日更新' };
    }
  }
  return { headline };
}

function palaceHeadline(article: PlantNewsItem): Headline {
  // A bare species name can take an angle from its matched photo. Multi-topic
  // headlines and updates keep their full wording.
  const plant = article.title.match(/^([ァ-ヶー]{2,30})(の実)?$/u);
  if (!plant) return { headline: article.title };

  const [, name, fruit] = plant;
  const alt = article.thumbnail?.alt;
  if (alt?.includes(name)) {
    if (fruit && [`熟した${name}の実`, `${name}の熟した実`, `${name}の実が熟`].some((phrase) => alt.includes(phrase))) {
      return { headline: `${name}の実が熟すころ、園内の写真から` };
    }
    const color = alt.match(/(白い|黄色い|赤い|紫色の|桃色の|ピンクの)(?:([ァ-ヶー]+)の)?花/u);
    if (!fruit && color && (color[2] === name || alt.includes(`${name}の${color[1]}花`))) {
      return { headline: `${name}の${color[1]}花、北の丸公園から` };
    }
    if (alt.includes(`${name}の花`) && !fruit) {
      return { headline: `${name}の花を、園内の写真でのぞく` };
    }
  }
  return { headline: `${article.title}を訪ねて、皇居外苑の季節便り` };
}

export function presentPlantNewsHeadline(article: PlantNewsItem): Headline {
  const note = readingNotes[article.url];
  if (note?.publishedOn === article.publishedOn && note.originalTitle === article.title) {
    const { headline, detail, photo } = note;
    return { headline, detail, photo };
  }

  if (article.source === 'makino') return makinoHeadline(article);
  if (article.source === 'palace') return palaceHeadline(article);

  if (article.source === 'mhlw') {
    const notice = article.title.match(/^事務連絡\s*「([^」]+)」$/u);
    if (notice?.[1] === '有毒植物の誤食による食中毒防止の徹底について') {
      return { headline: '有毒植物の誤食を防ぐには。厚生労働省の通知', detail: '原文で食中毒防止のための事務連絡を確認できます。' };
    }
    if (notice) return { headline: notice[1], detail: '厚生労働省の事務連絡' };
  }

  if (article.source === 'nibn') {
    const event = article.title.match(/^(一般公開|薬草・花まつり)（(薬用植物資源研究センター[^（）]*)）$/u);
    if (event?.[1] === '一般公開') return { headline: `一般公開で知る、${event[2]}` };
    if (event) return { headline: '薬草と花に親しむ、薬草・花まつり', detail: event[2] + 'による案内です。' };
  }

  if (article.source === 'tokyoHerbs') {
    const course = article.title.match(/^「(.+)に関する講座」(令和\d+年度)カリキュラム(?:[＊*](.+))?$/u);
    if (course) return { headline: `${course[1]}を学ぶ、${course[2]}の講座`, detail: course[3] };
    const accord = article.title.match(/^神奈川県([^、]+)における、薬用植物国内栽培の促進に関する連携協定締結について$/u);
    if (accord) return { headline: `薬用植物の国内栽培を広げる連携協定、${accord[1]}で` };
  }

  if (article.source === 'ozu') {
    const tasting = article.title.match(/^「薬膳」の試食を配布します[。！!]?$/u);
    if (tasting) return { headline: '大洲市から、薬膳の試食の案内' };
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
