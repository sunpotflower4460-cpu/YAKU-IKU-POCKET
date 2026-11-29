import { load } from 'cheerio';
import {
  isNewsDay,
  isNewsArticleUrl,
  newsDayInJapan,
  NEWS_SOURCE_IDS,
  PLANT_NEWS_SOURCES,
  sortNews,
  withinNewsWindow,
  type NewsSourceId,
  type PlantNewsItem,
  type PlantNewsSnapshot,
} from '../src/data/plantNews';

type Candidate = { title: string; href?: string; day: string };
const MEDICINAL_PLANTS = /薬用植物|薬草|野草|ハーブ/;
const PLANT_FOOD = /薬膳|食養生|(?:野草|山菜|薬草|ハーブ).{0,12}(?:レシピ|料理|食文化)/;
const PROMOTION_OR_HEALTH_CLAIM = /完治|特効|万能薬|治療効果|即効|サプリメント|健康食品|割引/;
const UNRELATED_SEASONAL_TITLE = /セミの羽化|野鳥|水鳥|昆虫|臨時休園|開園時間|交通規制|駐車場|年末のご挨拶/;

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
  return channel.children('item').toArray().map((row) => ({
    title: $(row).children('title').text(),
    href: $(row).children('link').text().trim(),
    day: newsDayInJapan(Date.parse($(row).children('pubDate').text())),
  }));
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
  })).filter(({ title }) => !UNRELATED_SEASONAL_TITLE.test(title));
}

function parseNibn(html: string): Candidate[] {
  const $ = load(html);
  const rows = $('.infoItem > a');
  if (!rows.length) throw new Error('Missing research institute announcements');
  return rows.toArray().map((row) => ({
    title: $(row).find('.infoText > p').first().text(),
    href: $(row).attr('href'),
    day: japaneseDay($(row).find('.infoDate > p').first().text()),
  })).filter(({ title }) => MEDICINAL_PLANTS.test(title));
}

function parseTokyoHerbs(html: string): Candidate[] {
  const $ = load(html);
  const rows = $('.sp-news-headline');
  if (!rows.length) throw new Error('Missing botanical education announcements');
  return rows.toArray().map((row) => ({
    title: $(row).find('.col-sm-8 a').text(),
    href: $(row).find('.col-sm-8 a').attr('href'),
    day: dottedDay($(row).find('.col-sm-4 p').text()),
  })).filter(({ title }) => MEDICINAL_PLANTS.test(title) && !/ケシの開花状況/.test(title));
}

function parseOzu(xml: string): Candidate[] {
  const $ = load(xml, { xml: true });
  const feed = $('rdf\\:RDF');
  if (!feed.children('channel').length) throw new Error('Missing municipal RSS channel');
  return feed.children('item').toArray().map((row) => ({
    title: $(row).children('title').text(),
    href: $(row).children('link').text().trim(),
    day: newsDayInJapan(Date.parse($(row).children('dc\\:date').text())),
  })).filter(({ title }) => PLANT_FOOD.test(title));
}

const collectors = {
  mhlw: { url: PLANT_NEWS_SOURCES.mhlw.page, parse: parseMhlw, limit: 5 },
  makino: { url: 'https://makinomigoro.jp/category/guide/feed/', parse: parseMakino, limit: 8 },
  palace: { url: PLANT_NEWS_SOURCES.palace.page, parse: parsePalace, limit: 8 },
  nibn: { url: 'https://www.nibn.go.jp/', parse: parseNibn, limit: 5 },
  tokyoHerbs: { url: PLANT_NEWS_SOURCES.tokyoHerbs.page, parse: parseTokyoHerbs, limit: 4 },
  ozu: { url: 'https://www.city.ozu.ehime.jp/rss/10/soshiki-4-79.xml', parse: parseOzu, limit: 4 },
} satisfies Record<NewsSourceId, {
  url: `https://${string}`;
  parse: (document: string) => Candidate[];
  limit: number;
}>;

async function collectSource(source: NewsSourceId, now: Date, fetcher: typeof fetch): Promise<PlantNewsItem[]> {
  const { url, parse, limit } = collectors[source];
  const response = await fetcher(url, {
    signal: AbortSignal.timeout(6500),
    redirect: 'error',
    headers: { 'User-Agent': 'YAKU-IKU-POCKET Plant News (https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET)' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const document = await response.text();
  if (document.length > 1_000_000) throw new Error('Unexpected feed size');

  const items: PlantNewsItem[] = [];
  for (const { title, href, day } of parse(document)) {
    const headline = title.replace(/\s+/g, ' ').trim();
    const article = href && resolveArticleLink(source, href, url);
    if (!article || !headline || headline.length > 240 || !isNewsDay(day)) continue;
    if (!withinNewsWindow(source, day, now.getTime())) continue;
    if (source !== 'mhlw' && PROMOTION_OR_HEALTH_CLAIM.test(headline)) continue;
    items.push({ source, url: article, title: headline, publishedOn: day });
  }
  return sortNews(items).slice(0, limit);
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
