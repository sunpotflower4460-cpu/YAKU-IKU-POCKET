/** @jest-environment node */
import { collectPlantNews } from '../plantNews';
import { parsePlantNewsSnapshot, prioritizePlantNews, retainUnavailableNews, type PlantNewsSnapshot } from '../../src/data/plantNews';

const now = new Date('2026-11-28T01:00:00Z');
const palacePath = '/garden/kokyogaien/news/2022/06/post_486_00236.html';
const palaceArticle = `
  <div class="c-head-line">
    <div class="c-head-line__date">2026年11月25日</div>
    <h2 class="c-head-line__title">カンツバキ</h2>
    <span class="c-head-line__info--area">北の丸公園ブログ / 季節の便り</span>
  </div>
  <div class="p-component__block"><div class="wysiwyg">
    <h2>カンツバキ</h2>
    <p><img alt="カンツバキのつぼみ" src="/garden/content/000443301.jpg"><br>（2026年11月12日　園内で撮影）<br>
      <img alt="カンツバキの花" src="/garden/content/000443328.jpg"><br>（2026年11月19日　園内で撮影）</p>
    <h2>別の植物</h2>
    <p><img alt="ヒマラヤスギ" src="/garden/content/000443350.jpg"><br>（2026年11月24日　園内で撮影）</p>
  </div></div>`;

const officialPages: Record<string, string> = {
  'www.mhlw.go.jp': `
    <div id="h2_free4"></div><div class="m-grid"><table>
      <tr><th>２０２６年１１月２８日</th><td><a href="/content/notice.pdf">有毒植物の誤食防止</a></td></tr>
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
      <h3 class="c-head-line__title"><a href="${palacePath}">カンツバキ</a></h3>
      <span class="c-head-line__info--area">季節の便り / 秋の花</span>
    </div>
    <div class="c-head-line"><div class="c-head-line__date">2026年11月24日</div>
      <h3 class="c-head-line__title"><a href="/garden/kokyogaien/news/bird.html">北の丸公園の野鳥</a></h3>
      <span class="c-head-line__info--area">季節の便り / いきもの / 秋の花</span>
    </div>`,
  'www.nibn.go.jp': `
    <div class="infoItem"><a href="pr/ex_press/public-open.html"><div class="infoText">
      <div class="infoDate"><p>2026年7月1日</p></div><p>薬用植物資源研究センターの一般公開</p>
    </div></a></div>
    <div class="infoItem"><a href="pr/ex_press/other.html"><div class="infoText">
      <div class="infoDate"><p>2026年11月28日</p></div><p>別分野の研究報告</p>
    </div></a></div>`,
  'www.tokyo-shoyaku.com': `
    <div class="sp-news-headline">
      <div class="col-sm-8"><a href="./news.php?topic=197">薬用植物・生薬・漢方に関する講座</a></div>
      <div class="col-sm-4"><p>2026.<span>06</span>.<span>02</span>（火） 掲載</p></div>
    </div>
    <div class="sp-news-headline">
      <div class="col-sm-8"><a href="./news.php?topic=200">定款の改正について</a></div>
      <div class="col-sm-4"><p>2026.07.14（火） 掲載</p></div>
    </div>`,
  'www.city.ozu.ehime.jp': `<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/">
    <channel><title>大洲市役所RSS（健康増進課）</title></channel>
    <item><title>「薬膳」の試食を配布します！</title><link>https://www.city.ozu.ehime.jp/soshiki/kenkou/76113.html</link>
      <dc:date>2026-11-18T00:00:00+09:00</dc:date></item>
    <item><title>健康教室のご案内</title><link>https://www.city.ozu.ehime.jp/soshiki/kenkou/66885.html</link>
      <dc:date>2026-11-19T00:00:00+09:00</dc:date></item>
    <item><title>薬膳サプリメントの割引</title><link>https://www.city.ozu.ehime.jp/soshiki/kenkou/12345.html</link>
      <dc:date>2026-11-20T00:00:00+09:00</dc:date></item>
    <item><title>来月の薬膳レシピ</title><link>https://www.city.ozu.ehime.jp/soshiki/kenkou/12346.html</link>
      <dc:date>2026-12-01T00:00:00+09:00</dc:date></item>
  </rdf:RDF>`,
};

const fetchFixture: typeof fetch = async (input) => {
  const url = new URL(String(input));
  return new Response(url.pathname === palacePath ? palaceArticle : officialPages[url.hostname]);
};

describe('plant news from official sources', () => {
  it('keeps relevant headlines and real publication dates in Japan time', async () => {
    const snapshot = await collectPlantNews(fetchFixture, now);
    expect(snapshot.unavailable).toEqual([]);
    expect(snapshot.items.map(({ title, publishedOn }) => [title, publishedOn])).toEqual([
      ['有毒植物の誤食防止', '2026-11-28'],
      ['菊 & 紅葉', '2026-11-28'],
      ['カンツバキ', '2026-11-25'],
      ['「薬膳」の試食を配布します！', '2026-11-18'],
      ['薬用植物資源研究センターの一般公開', '2026-07-01'],
      ['薬用植物・生薬・漢方に関する講座', '2026-06-02'],
    ]);
    expect(snapshot.items.find(({ source }) => source === 'nibn')?.url).toBe('https://www.nibn.go.jp/pr/ex_press/public-open.html');
    expect(parsePlantNewsSnapshot(snapshot)).toEqual(snapshot);
  });

  it('shows constructive topics first and keeps official safety notices one tap away', async () => {
    const { items } = await collectPlantNews(fetchFixture, now);
    expect(prioritizePlantNews(items, 'all').map(({ source }) => source)).toEqual([
      'makino', 'palace', 'ozu', 'nibn', 'tokyoHerbs', 'mhlw',
    ]);
    expect(prioritizePlantNews(items, 'food').map(({ source }) => source)).toEqual(['ozu']);
    expect(prioritizePlantNews(items, 'safety').map(({ source }) => source)).toEqual(['mhlw']);
  });

  it('keeps a Makino setting only when the description connects it to the featured plant', async () => {
    const guideItems = `
      <item><title>ナガラッパバナが見ごろです（11/28更新）</title><link>https://makinomigoro.jp/guide/800/</link>
        <pubDate>Fri, 27 Nov 2026 17:01:00 +0000</pubDate>
        <description><![CDATA[<p>温室のらせん階段を上ると頭上でナガラッパバナが花を咲かせています。</p>]]></description>
      </item>
      <item><title>ヒメヒゴタイが見ごろです（11/28更新）</title><link>https://makinomigoro.jp/guide/801/</link>
        <pubDate>Fri, 27 Nov 2026 17:01:00 +0000</pubDate>
        <description><![CDATA[<p>石灰岩植生園ではイワレンゲが見ごろです。別の区画ではヒメヒゴタイが見ごろです。</p>]]></description>
      </item>`;
    const fetchWithSettings: typeof fetch = (input, init) => new URL(String(input)).hostname === 'makinomigoro.jp'
      ? Promise.resolve(new Response(`<rss><channel>${guideItems}</channel></rss>`))
      : fetchFixture(input, init);
    const snapshot = await collectPlantNews(fetchWithSettings, now);
    const guide = parsePlantNewsSnapshot(snapshot)?.items.filter(({ source }) => source === 'makino');
    expect(guide?.map(({ highlight }) => highlight)).toEqual(['greenhouseOverhead', undefined]);
  });

  it('takes the newest dated photo of the matching subject and keeps it in the published snapshot', async () => {
    const snapshot = await collectPlantNews(fetchFixture, now);
    const article = parsePlantNewsSnapshot(snapshot)?.items.find(({ source }) => source === 'palace');
    expect(article?.thumbnail).toEqual({
      url: 'https://www.env.go.jp/garden/content/000443328.jpg',
      alt: 'カンツバキの花',
      takenOn: '2026-11-19',
    });
    const altered = { ...article, thumbnail: { ...article?.thumbnail, url: 'https://example.org/photo.jpg' } };
    expect(parsePlantNewsSnapshot({ ...snapshot, items: [altered] })?.items[0]).toEqual({
      source: 'palace',
      title: 'カンツバキ',
      url: `https://www.env.go.jp${palacePath}`,
      publishedOn: '2026-11-25',
    });
  });

  it.each([
    palaceArticle.replace('2026年11月25日', '2026年11月26日'),
    palaceArticle.replace('<h2>カンツバキ</h2>', '<h2>別の植物</h2>'),
    palaceArticle.replace('</p>', '<br>写真提供：外部提供者</p>'),
    null,
  ])('keeps the headline when a photo could not be confirmed', async (document) => {
    const fetchArticle: typeof fetch = (input, init) => new URL(String(input)).pathname === palacePath
      ? Promise.resolve(new Response(document, { status: document ? 200 : 503 }))
      : fetchFixture(input, init);
    const snapshot = await collectPlantNews(fetchArticle, now);
    expect(snapshot.unavailable).toEqual([]);
    expect(snapshot.items.find(({ source }) => source === 'palace')).toMatchObject({ title: 'カンツバキ' });
    expect(snapshot.items.find(({ source }) => source === 'palace')?.thumbnail).toBeUndefined();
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
    expect(next.items.map(({ source }) => source)).toEqual(['makino', 'ozu', 'nibn', 'tokyoHerbs']);
    const retained = retainUnavailableNews(next, previous);
    expect(retained.items).toEqual(expect.arrayContaining(previous.items));
    expect(retained.items).toHaveLength(previous.items.length);
    expect(retainUnavailableNews(retained, previous)).toEqual(retained);
    expect(retainUnavailableNews(previous, next)).toBe(next);
  });

  it('rejects invalid dates and links outside their official source', async () => {
    const snapshot: PlantNewsSnapshot = await collectPlantNews(fetchFixture, now);
    const [article] = snapshot.items;
    expect(parsePlantNewsSnapshot({ ...snapshot, items: [{ ...article, publishedOn: '2026-02-31' }] })).toBeUndefined();
    expect(parsePlantNewsSnapshot({ ...snapshot, items: [{ ...article, publishedOn: '2026-11-29' }] })).toBeUndefined();
    expect(parsePlantNewsSnapshot({ ...snapshot, items: [{ ...article, url: 'https://example.com/guide/123/' }] })).toBeUndefined();
  });
});
