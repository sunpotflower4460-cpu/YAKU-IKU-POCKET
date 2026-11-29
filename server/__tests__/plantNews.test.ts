/** @jest-environment node */
import { collectPlantNews } from '../plantNews';
import { parsePlantNewsSnapshot, retainUnavailableNews, type PlantNewsSnapshot } from '../../src/data/plantNews';

const now = new Date('2026-11-28T01:00:00Z');

const officialPages: Record<string, string> = {
  'www.mhlw.go.jp': `
    <div id="h2_free4"></div><div class="m-grid"><table>
      <tr><th>２０２６年３月２７日</th><td><a href="/content/notice.pdf">有毒植物の誤食防止</a></td></tr>
      <tr><th>2022年10月17日</th><td><a href="/content/old.pdf">以前の通知</a></td></tr>
    </table></div>`,
  'makinomigoro.jp': `<rss><channel>
    <item><title>菊 &amp; 紅葉</title><link>https://makinomigoro.jp/guide/123/</link>
      <pubDate>Fri, 27 Nov 2026 17:01:00 +0000</pubDate></item>
    <item><title>同じ記事</title><link>https://makinomigoro.jp/guide/123/#part</link>
      <pubDate>Thu, 26 Nov 2026 13:00:00 +0000</pubDate></item>
    <item><title>外部サイト</title><link>https://example.org/guide/other/</link>
      <pubDate>Fri, 27 Nov 2026 10:00:00 +0000</pubDate></item>
    <item><title>日付未定の記事</title><link>https://makinomigoro.jp/guide/456/</link></item>
  </channel></rss>`,
  'www.env.go.jp': `
    <div class="c-head-line"><div class="c-head-line__date">2026年11月25日</div>
      <h3 class="c-head-line__title"><a href="/garden/kokyogaien/news/flower.html">カンツバキ</a></h3>
    </div>`,
  'www.nibn.go.jp': `
    <div class="infoItem"><a href="pr/ex_press/public-open.html"><div class="infoText">
      <div class="infoDate"><p>2026年7月1日</p></div><p>薬用植物資源研究センターの一般公開</p>
    </div></a></div>
    <div class="infoItem"><a href="pr/ex_press/other.html"><div class="infoText">
      <div class="infoDate"><p>2026年11月28日</p></div><p>別分野の研究報告</p>
    </div></a></div>`,
};

const fetchFixture: typeof fetch = async (input) => new Response(officialPages[new URL(String(input)).hostname]);

describe('plant news from official sources', () => {
  it('keeps relevant headlines and real publication dates in Japan time', async () => {
    const snapshot = await collectPlantNews(fetchFixture, now);
    expect(snapshot.unavailable).toEqual([]);
    expect(snapshot.items.map(({ title, publishedOn }) => [title, publishedOn])).toEqual([
      ['菊 & 紅葉', '2026-11-28'],
      ['カンツバキ', '2026-11-25'],
      ['薬用植物資源研究センターの一般公開', '2026-07-01'],
      ['有毒植物の誤食防止', '2026-03-27'],
    ]);
    expect(snapshot.items[2].url).toBe('https://www.nibn.go.jp/pr/ex_press/public-open.html');
    expect(parsePlantNewsSnapshot(snapshot)).toEqual(snapshot);
  });

  it('retains saved articles from offline or changed sources while updating the others', async () => {
    const previous = await collectPlantNews(fetchFixture, now);
    const fetchWithFailures: typeof fetch = async (input, init) => {
      const host = new URL(String(input)).hostname;
      if (host === 'www.mhlw.go.jp') return new Response(null, { status: 503 });
      if (host === 'www.env.go.jp') return new Response('<div>ページ構成が変わった</div>');
      return fetchFixture(input, init);
    };
    const next = await collectPlantNews(fetchWithFailures, new Date('2026-11-29T01:00:00Z'));
    expect(next.unavailable).toEqual(['mhlw', 'palace']);
    expect(next.items.map(({ source }) => source)).toEqual(['makino', 'nibn']);
    expect(retainUnavailableNews(next, previous)).toEqual({ ...next, items: previous.items });
    expect(retainUnavailableNews(previous, next)).toBe(next);
  });

  it('rejects invalid dates and links outside their official source', async () => {
    const snapshot: PlantNewsSnapshot = await collectPlantNews(fetchFixture, now);
    const [article] = snapshot.items;
    expect(parsePlantNewsSnapshot({ ...snapshot, items: [{ ...article, publishedOn: '2026-02-31' }] })).toBeUndefined();
    expect(parsePlantNewsSnapshot({ ...snapshot, items: [{ ...article, url: 'https://example.com/guide/123/' }] })).toBeUndefined();
  });
});
