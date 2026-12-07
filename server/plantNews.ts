import { load } from 'cheerio';
import {
  isNewsDay,
  isNewsArticleUrl,
  makinoPeakSubject,
  newsDayInJapan,
  NEWS_SOURCE_IDS,
  parsePlantNewsThumbnail,
  PLANT_NEWS_SOURCES,
  sortNews,
  withinNewsWindow,
  type NewsSourceId,
  type MakinoHighlight,
  type PlantNewsItem,
  type PlantNewsSnapshot,
} from '../src/data/plantNews';

type Candidate = { title: string; href?: string; day: string; highlight?: MakinoHighlight };
const MEDICINAL_PLANTS = /薬用植物|薬草|野草|ハーブ/;
const PLANT_FOOD = /薬膳|食養生|(?:野草|山菜|薬草|ハーブ).{0,12}(?:レシピ|料理|食文化)/;
const PROMOTION_OR_HEALTH_CLAIM = /完治|特効|万能薬|治療効果|即効|サプリメント|健康食品|割引/;
const UNRELATED_SEASONAL_TITLE = /セミの羽化|野鳥|水鳥|昆虫|臨時休園|開園時間|交通規制|駐車場|年末のご挨拶/;
const PALACE_BLOG_ARTICLE = /^https:\/\/www\.env\.go\.jp\/garden\/kokyogaien\/news\/\d{4}\/\d{2}\/post_[\d_]+\.html$/u;
const PHOTO_RIGHTS_NOTICE = /無断転載|転載\s*(?:不可|禁止)|二次利用\s*(?:不可|禁止)|(?:写真|画像)\s*(?:提供|協力|[：:])|撮影者|撮影\s*[：:]|(?:提供|出典|出所)\s*[：:]|著作権|©/u;
const PHOTO_DATE = /^[（(]\s*\d{4}年\s*\d{1,2}月\s*\d{1,2}日[^()（）\n]{1,90}(?:で|にて)撮影\s*[）)]$/u;
const PALACE_PHOTO_LIMIT = 6;

function japaneseDay(text: string): string {
  const match = text.normalize('NFKC').match(/(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日/);
  return match ? [match[1], match[2].padStart(2, '0'), match[3].padStart(2, '0')].join('-') : '';
}

function dottedDay(text: string): string {
  const match = text.match(/\b(\d{4})\.(\d{2})\.(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : '';
}

function resolveArticleLink(source: NewsSourceId, href: string, base: string): PlantNewsItem['url'] | undefined {
  try {
    const url = new URL(href, base);
    url.hash = '';
    return isNewsArticleUrl(source, url.href) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function parseMhlw(html: string): Candidate[] {
  const $ = load(html);
  const table = $('#h2_free4').next('.m-grid').find('table');
  if (!table.length) throw new Error('Missing official notification table');
  return table.find('tr').toArray().map((row) => ({
    title: $(row).find('td a').first().text(),
    href: $(row).find('td a').first().attr('href'),
    day: japaneseDay($(row).find('th').first().text()),
  }));
}

function parseMakino(xml: string): Candidate[] {
  const $ = load(xml, { xml: true });
  const channel = $('rss > channel');
  if (!channel.length) throw new Error('Missing RSS channel');
  return channel.children('item').toArray().map((row) => {
    const item = $(row);
    const title = item.children('title').text();
    return {
      title,
      href: item.children('link').text().trim(),
      day: newsDayInJapan(Date.parse(item.children('pubDate').text())),
      highlight: makinoHighlight(title, item.children('description').text()),
    };
  });
}

function makinoHighlight(title: string, description: string): MakinoHighlight | undefined {
  const subject = makinoPeakSubject(title);
  if (!subject || !description) return undefined;
  // Keep a verified setting, not the publisher's article prose, in the feed.
  const snippet = load(description).root().text().replace(/\s+/g, ' ');
  if (subject === 'カンランの園芸品種' && snippet.includes('寒蘭展')) return 'kanranExhibition';
  const subjectSentences = snippet.split(/[。！？]/u).filter((sentence) => sentence.includes(subject));
  if (subjectSentences.some((sentence) => /温室.*頭上.*花を咲かせ/u.test(sentence))) return 'greenhouseOverhead';
  if (subjectSentences.some((sentence) => /石灰岩植生園.*(?:見ごろ|見頃)/u.test(sentence))) return 'limestoneGarden';
  if (subjectSentences.some((sentence) => /回廊では.*(?:咲き始め|花を咲かせ)/u.test(sentence))) return 'corridor';
  return undefined;
}

function parsePalace(html: string): Candidate[] {
  const $ = load(html);
  const rows = $('.c-head-line');
  if (!rows.length) throw new Error('Missing seasonal articles');
  return rows.slice(0, 30).toArray().filter((row) => (
    /[春夏秋冬]の花|植物|紅葉/.test($(row).find('.c-head-line__info--area').last().text())
  )).map((row) => ({
    title: $(row).find('.c-head-line__title a').text(),
    href: $(row).find('.c-head-line__title a').attr('href'),
    day: japaneseDay($(row).find('.c-head-line__date').text()),
  }));
}

function parseNibn(html: string): Candidate[] {
  const $ = load(html);
  const rows = $('.infoItem > a');
  if (!rows.length) throw new Error('Missing research institute announcements');
  return rows.toArray().map((row) => ({
    title: $(row).find('.infoText > p').first().text(),
    href: $(row).attr('href'),
    day: japaneseDay($(row).find('.infoDate > p').first().text()),
  }));
}

function parseTokyoHerbs(html: string): Candidate[] {
  const $ = load(html);
  const rows = $('.sp-news-headline');
  if (!rows.length) throw new Error('Missing botanical education announcements');
  return rows.toArray().map((row) => ({
    title: $(row).find('.col-sm-8 a').text(),
    href: $(row).find('.col-sm-8 a').attr('href'),
    day: dottedDay($(row).find('.col-sm-4 p').text()),
  }));
}

function parseOzu(xml: string): Candidate[] {
  const $ = load(xml, { xml: true });
  const feed = $('rdf\\:RDF');
  if (!feed.children('channel').length) throw new Error('Missing municipal RSS channel');
  return feed.children('item').toArray().map((row) => ({
    title: $(row).children('title').text(),
    href: $(row).children('link').text().trim(),
    day: newsDayInJapan(Date.parse($(row).children('dc\\:date').text())),
  }));
}

const collectors = {
  mhlw: { url: PLANT_NEWS_SOURCES.mhlw.page, parse: parseMhlw, limit: 5 },
  makino: { url: 'https://makinomigoro.jp/category/guide/feed/', parse: parseMakino, limit: 8 },
  palace: {
    url: PLANT_NEWS_SOURCES.palace.page,
    parse: parsePalace,
    limit: 8,
    relevant: (title: string) => !UNRELATED_SEASONAL_TITLE.test(title),
  },
  nibn: { url: 'https://www.nibn.go.jp/', parse: parseNibn, limit: 5, relevant: (title: string) => MEDICINAL_PLANTS.test(title) },
  tokyoHerbs: {
    url: PLANT_NEWS_SOURCES.tokyoHerbs.page,
    parse: parseTokyoHerbs,
    limit: 4,
    relevant: (title: string) => MEDICINAL_PLANTS.test(title) && !/ケシの開花状況/.test(title),
  },
  ozu: {
    url: 'https://www.city.ozu.ehime.jp/rss/10/soshiki-4-79.xml',
    parse: parseOzu,
    limit: 4,
    relevant: (title: string) => PLANT_FOOD.test(title),
  },
} satisfies Record<NewsSourceId, {
  url: `https://${string}`;
  parse: (document: string) => Candidate[];
  limit: number;
  relevant?: (title: string) => boolean;
}>;

const MAX_FEED_BYTES = 1_000_000;

/** Read a feed, stopping as soon as it is larger than any real one. */
async function readBounded(response: Response): Promise<string> {
  if (!response.body) return '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    bytes += value.byteLength;
    if (bytes > MAX_FEED_BYTES) {
      await reader.cancel();
      throw new Error('Unexpected feed size');
    }
    text += decoder.decode(value, { stream: true });
  }
}

async function fetchDocument(url: string, fetcher: typeof fetch, timeout: number): Promise<string> {
  const response = await fetcher(url, {
    signal: AbortSignal.timeout(timeout),
    redirect: 'error',
    headers: { 'User-Agent': 'YAKU-IKU-POCKET Plant News (https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET)' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return readBounded(response);
}

async function attachPalacePhoto(article: PlantNewsItem, fetcher: typeof fetch): Promise<PlantNewsItem> {
  if (!PALACE_BLOG_ARTICLE.test(article.url)) return article;
  try {
    const $ = load(await fetchDocument(article.url, fetcher, 1800));
    const page = $('.c-head-line').first();
    const body = $('.p-component__block .wysiwyg').first();
    const subject = body.children('h2').first();
    if (!page.find('.c-head-line__info--area').last().text().includes('北の丸公園ブログ') ||
        page.find('.c-head-line__title').text().replace(/\s+/g, ' ').trim() !== article.title ||
        japaneseDay(page.find('.c-head-line__date').text()) !== article.publishedOn ||
        subject.text().replace(/\s+/g, ' ').trim() !== article.title ||
        PHOTO_RIGHTS_NOTICE.test(body.text())) return article;

    // PDL 1.0 applies to the Ministry's own site photos. Use only a dated
    // photograph from this article's opening subject, where no credit is flagged.
    const thumbnails = subject.nextUntil('h2').find('img[alt][src]').toArray().flatMap((photo) => {
      const src = $(photo).attr('src') ?? '';
      const alt = $(photo).attr('alt')?.replace(/\s+/g, ' ').trim();
      if (!src.startsWith('/garden/content/') || !alt || /イメージ|参考画像|提供|転載/u.test(alt)) return [];
      let caption = photo.next;
      while (caption && (
        (caption.type === 'tag' && caption.name === 'br') ||
        (caption.type === 'text' && !caption.data.trim())
      )) caption = caption.next;
      const text = caption?.type === 'text' ? caption.data.trim() : '';
      if (!PHOTO_DATE.test(text)) return [];
      const thumbnail = parsePlantNewsThumbnail({
        url: new URL(src, article.url).href,
        alt,
        takenOn: japaneseDay(text),
      }, article);
      return thumbnail ? [thumbnail] : [];
    });
    const [thumbnail] = thumbnails.sort((left, right) => right.takenOn.localeCompare(left.takenOn));
    return thumbnail ? { ...article, thumbnail } : article;
  } catch {
    return article;
  }
}

async function collectSource(source: NewsSourceId, now: Date, fetcher: typeof fetch): Promise<PlantNewsItem[]> {
  const collector = collectors[source];
  const { url, parse, limit } = collector;
  const relevant: (title: string) => boolean = 'relevant' in collector ? collector.relevant : () => true;
  const document = await fetchDocument(url, fetcher, 6500);

  const rows = parse(document);
  const readable = rows.flatMap(({ title, href, day, highlight }) => {
    const headline = title.replace(/\s+/g, ' ').trim();
    const article = href && resolveArticleLink(source, href, url);
    return article && headline && headline.length <= 240 && isNewsDay(day) ? [{ headline, article, day, highlight }] : [];
  });
  // Rows that all fail to parse mean the page changed, not that there is no news.
  if (rows.length > 0 && readable.length === 0) throw new Error('No readable entries');

  const items: PlantNewsItem[] = [];
  for (const { headline, article, day, highlight } of readable) {
    if (!relevant(headline) || !withinNewsWindow(source, day, now.getTime())) continue;
    if (source !== 'mhlw' && PROMOTION_OR_HEALTH_CLAIM.test(headline)) continue;
    items.push({ source, url: article, title: headline, publishedOn: day, ...(highlight && { highlight }) });
  }
  const latest = sortNews(items).slice(0, limit);
  if (source !== 'palace') return latest;
  return Promise.all(latest.map((article, index) => index < PALACE_PHOTO_LIMIT ? attachPalacePhoto(article, fetcher) : article));
}

export async function collectPlantNews(fetcher = fetch, now = new Date()): Promise<PlantNewsSnapshot> {
  const results = await Promise.allSettled(NEWS_SOURCE_IDS.map((id) => collectSource(id, now, fetcher)));
  const items: PlantNewsItem[] = [];
  const unavailable: NewsSourceId[] = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') items.push(...result.value);
    else unavailable.push(NEWS_SOURCE_IDS[index]);
  });
  return { checkedAt: now.toISOString(), items: sortNews(items), unavailable };
}
