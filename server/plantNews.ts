import { load } from 'cheerio';
import {
  isNewsDay,
  isNewsArticleUrl,
  NEWS_SOURCE_IDS,
  PLANT_NEWS_SOURCES,
  sortNews,
  type NewsSourceId,
  type PlantNewsItem,
  type PlantNewsSnapshot,
} from '../src/data/plantNews';

type Candidate = { title: string; href?: string; day: string };
const DAY_MS = 24 * 60 * 60 * 1000;
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const MEDICINAL_PLANTS = /薬用植物|薬草|野草|ハーブ/;

function japanDay(date: Date): string {
  return Number.isFinite(date.getTime()) ? new Date(date.getTime() + JST_OFFSET_MS).toISOString().slice(0, 10) : '';
}

function japaneseDay(text: string): string {
  const match = text.normalize('NFKC').match(/(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日/);
  return match ? [match[1], match[2].padStart(2, '0'), match[3].padStart(2, '0')].join('-') : '';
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
    day: japanDay(new Date($(row).children('pubDate').text())),
  }));
}

function parsePalace(html: string): Candidate[] {
  const $ = load(html);
  const rows = $('.c-head-line');
  if (!rows.length) throw new Error('Missing seasonal articles');
  return rows.slice(0, 20).toArray().map((row) => ({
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
  })).filter(({ title }) => MEDICINAL_PLANTS.test(title));
}

const collectors = {
  mhlw: { url: PLANT_NEWS_SOURCES.mhlw.page, parse: parseMhlw, days: 365, limit: 5 },
  makino: { url: 'https://makinomigoro.jp/category/guide/feed/', parse: parseMakino, days: 90, limit: 8 },
  palace: { url: PLANT_NEWS_SOURCES.palace.page, parse: parsePalace, days: 90, limit: 8 },
  nibn: { url: 'https://www.nibn.go.jp/', parse: parseNibn, days: 365, limit: 5 },
} satisfies Record<NewsSourceId, {
  url: `https://${string}`;
  parse: (document: string) => Candidate[];
  days: number;
  limit: number;
}>;

async function collectSource(source: NewsSourceId, now: Date, fetcher: typeof fetch): Promise<PlantNewsItem[]> {
  const { url, parse, days, limit } = collectors[source];
  const response = await fetcher(url, {
    signal: AbortSignal.timeout(6500),
    redirect: 'error',
    headers: { 'User-Agent': 'YAKU-IKU-POCKET Plant News (https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET)' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const document = await response.text();
  if (document.length > 1_000_000) throw new Error('Unexpected feed size');

  const today = japanDay(now);
  const earliestDay = japanDay(new Date(now.getTime() - days * DAY_MS));
  const items: PlantNewsItem[] = [];
  for (const { title, href, day } of parse(document)) {
    const headline = title.replace(/\s+/g, ' ').trim();
    const article = href && resolveArticleLink(source, href, url);
    if (!article || !headline || headline.length > 240 || !isNewsDay(day)) continue;
    if (day < earliestDay || day > today) continue;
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
