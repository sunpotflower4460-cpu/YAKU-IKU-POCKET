import { FIELD_BOOK_MAIN_TOPICS, FIELD_READINGS, FIELD_READING_TOPIC_IDS, FIELD_READING_TOPICS, filterFieldReadings, getFieldReading, getReadingChapter, searchFieldReadings } from '../fieldGuide';
import { readingSections, READER_HEALTH, READER_WISDOM } from '../fieldBookSections';
import { FIELD_GUIDE_HEALTH_NOTES } from '../fieldGuideHealthNotes';
import { FIELD_GUIDE_WISDOM_NOTES } from '../fieldGuideWisdomNotes';
import { OBSERVATION_ENVIRONMENTS } from '../observationPlaces';

describe('field guide discovery', () => {
  it('finds readings by kana, alternate names, and full-width scientific names', () => {
    expect(filterFieldReadings('　すすき　', 'plant').map(({ id }) => id)).toEqual(['susuki']);
    expect(filterFieldReadings('あし よしず', 'plant').map(({ id }) => id)).toEqual(['yoshi']);
    expect(filterFieldReadings('ＰＨＲＡＧＭＩＴＥＳ　ａｕｓｔｒａｌｉｓ', 'all').map(({ id }) => id)).toEqual(['yoshi']);
  });

  it('combines text, category, and bookmark filters', () => {
    expect(filterFieldReadings('大葉', 'all').map(({ id }) => id)).toEqual(['shiso', 'shiso-onigiri']);
    expect(filterFieldReadings('おおば', 'recipe', ['shiso', 'shiso-onigiri']).map(({ id }) => id)).toEqual(['shiso-onigiri']);
    expect(filterFieldReadings('大葉', 'recipe', ['shiso'])).toEqual([]);
    expect(filterFieldReadings('', 'all', [])).toEqual([]);
  });

  it('combines plant viewing seasons with search and bookmarks', () => {
    expect(filterFieldReadings('ゆず', 'plant', undefined, '冬').map(({ id }) => id)).toEqual(['yuzu']);
    expect(filterFieldReadings('ユズ', 'plant', undefined, '夏')).toEqual([]);
    expect(filterFieldReadings('', 'plant', ['nanakusa-porridge', 'shepherds-purse', 'lotus'], '春').map(({ id }) => id))
      .toEqual(['shepherds-purse']);
  });

  it('uses the topic reading order and combines the topic with the existing filters', () => {
    for (const [topic, entry] of Object.entries(FIELD_READING_TOPICS)) {
      expect(filterFieldReadings('', 'all', undefined, undefined, topic as keyof typeof FIELD_READING_TOPICS)
        .map(({ id }) => id)).toEqual(entry.readingIds);
    }
    expect(filterFieldReadings('せり', 'recipe', ['seri', 'seri-nabe'], undefined, 'kitchen').map(({ id }) => id))
      .toEqual(['seri-nabe']);
    expect(filterFieldReadings('にしきぎ', 'plant', undefined, '冬', 'seasonal').map(({ id }) => id))
      .toEqual(['nishikigi']);
  });

  it('keeps linked readings and habitat examples available as app routes', () => {
    expect(new Set(FIELD_READINGS.map(({ id }) => id)).size).toBe(FIELD_READINGS.length);
    for (const article of FIELD_READINGS) {
      for (const target of article.relatedIds ?? []) {
        expect(target).not.toBe(article.id);
        expect(getFieldReading(target)).toBeDefined();
      }
    }
    for (const habitat of OBSERVATION_ENVIRONMENTS) {
      expect(getFieldReading(habitat.exampleReadingId)?.kind).toBe('plant');
    }
  });

  it('gives every reading one position in the book contents', () => {
    const orderedIds = Object.values(FIELD_READING_TOPICS).flatMap(({ readingIds }) => readingIds);
    expect([...orderedIds].sort()).toEqual(FIELD_READINGS.map(({ id }) => id).sort());
    for (const id of orderedIds) {
      const match = getReadingChapter(id);
      expect(match?.chapter.readingIds[match.position]).toBe(id);
    }
    expect(getReadingChapter('missing-reading')).toBeUndefined();
  });

  it('starts the contents with the six study topics and covers every chapter once', () => {
    expect(FIELD_BOOK_MAIN_TOPICS.map(({ label }) => label)).toEqual(['野草', '薬草', '薬膳', 'スパイス', 'お茶', 'ハーブ']);
    expect(FIELD_READING_TOPIC_IDS.slice(0, 6)).toEqual(FIELD_BOOK_MAIN_TOPICS.map(({ topic }) => topic));
    expect([...FIELD_READING_TOPIC_IDS].sort()).toEqual(Object.keys(FIELD_READING_TOPICS).sort());
    for (const { topic } of FIELD_BOOK_MAIN_TOPICS) {
      const chapter = FIELD_READING_TOPICS[topic];
      const coverId = chapter.coverReadingId ?? chapter.readingIds[0];
      expect(getReadingChapter(coverId)?.topic).toBe(topic);
      expect(getFieldReading(coverId)?.photo.credit.original.url).toMatch(/^https:\/\//);
    }
  });

  it('finds technical words and kitchen ingredients inside the new topics', () => {
    const fiveFlavors = searchFieldReadings('鹹味', 'all', undefined, undefined, 'yakuzen');
    expect(fiveFlavors.map(({ article }) => article.id)).toEqual(['yakuzen-five-flavors']);
    const herbs = searchFieldReadings('レモンバーム', 'plant', undefined, undefined, 'aromatics');
    expect(herbs.map(({ article }) => article.id)).toEqual(['lemon-balm', 'lemongrass-herb']);
    const regionalTea = searchFieldReadings('あわばんちゃ', 'all', undefined, undefined, 'tea');
    expect(regionalTea.map(({ article }) => article.id)).toEqual(['goishi-and-awa-tea']);
    const recipe = searchFieldReadings('白いひと片', 'recipe', undefined, undefined, 'yakuzen');
    expect(recipe.map(({ article }) => article.id)).toEqual(['lily-bulb-rice']);
  });

  it('gives each reading separate targets for its outline', () => {
    for (const article of FIELD_READINGS) {
      const ids = readingSections(article).map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids[0]).toBe('start');
      expect(ids.at(-1)).toBe('references');
    }
  });

  it('leads from each chapter comparison to a reading in that chapter', () => {
    for (const chapter of Object.values(FIELD_READING_TOPICS)) {
      expect(chapter.readingIds).toContain(chapter.comparisonReadingId);
      expect(getFieldReading(chapter.comparisonReadingId)?.comparison).toBeDefined();
    }
  });

  it('finds cultural chapters and plant observation notes by their content', () => {
    expect(filterFieldReadings('ほとけのざ', 'culture').map(({ id }) => id)).toEqual(['nanakusa-porridge']);
    expect(filterFieldReadings('草地 胞子茎', 'plant').map(({ id }) => id)).toEqual(['horsetail']);
  });

  it('shows title and keyword matches first, followed by the matching section of the text', () => {
    const headlineHits = filterFieldReadings('花托', 'all');
    const results = searchFieldReadings('花托', 'all');
    expect(results.slice(0, headlineHits.length)).toEqual(headlineHits.map((article) => ({ article })));
    const hit = searchFieldReadings('成分名が読みにくい', 'culture', undefined, undefined, 'herbs');
    expect(hit.map(({ article, section }) => [article.id, section?.title])).toEqual([
      ['reading-licorice-labels', '二つの箱と、お薬手帳を持って'],
    ]);
  });

  it('searches the references and recipe directions only inside the selected filters', () => {
    const source = searchFieldReadings('医薬品医療機器総合機構', 'culture', ['reading-licorice-labels'], undefined, 'herbs');
    expect(source.map(({ article, section }) => [article.id, section?.id])).toEqual([['reading-licorice-labels', 'references']]);
    const recipe = searchFieldReadings('茶こしを通して', 'recipe', ['masala-chai'], undefined, 'spices');
    expect(recipe.map(({ article, section }) => [article.id, section?.id])).toEqual([['masala-chai', 'method']]);
    expect(searchFieldReadings('成分名が読みにくい', 'plant')).toEqual([]);
  });

  it('finds herbal and spice readings by food names and scholarly names without implying a local season', () => {
    expect(filterFieldReadings('ホーリーバジル', 'plant', undefined, undefined, 'ayurveda').map(({ id }) => id))
      .toEqual(['tulsi']);
    expect(filterFieldReadings('Emblica officinalis', 'plant', undefined, undefined, 'ayurveda').map(({ id }) => id))
      .toEqual(['amla']);
    expect(filterFieldReadings('ホーリーバジル', 'plant', undefined, '夏', 'ayurveda')).toEqual([]);
    expect(filterFieldReadings('かるだもん', 'recipe', undefined, undefined, 'spices').map(({ id }) => id))
      .toEqual(['masala-chai']);
  });

  it('finds new medicinal plants by their crude drug names and opens the corresponding health reading section', () => {
    const peony = filterFieldReadings('シャクヤク', 'plant', undefined, undefined, 'herbs');
    expect(peony.map(({ id }) => id)).toEqual(['peony-root']);
    expect(getReadingChapter('peony-root')?.topic).toBe('herbs');

    const health = searchFieldReadings('何当たり', 'culture', undefined, undefined, 'health');
    expect(health.map(({ article, section }) => [article.id, section?.id])).toEqual([
      ['reading-salt-on-labels', 'start'],
    ]);
    expect(searchFieldReadings('何当たり', 'culture', undefined, undefined, 'ayurveda')).toEqual([]);
  });

  it('finds tea by its everyday name and links a recipe search to the method', () => {
    const oolong = filterFieldReadings('うーろんちゃ', 'all', undefined, undefined, 'tea');
    expect(oolong.map(({ id }) => id)).toEqual(['oolong-tea-rolled']);

    const matcha = searchFieldReadings('茶筅で底の粉', 'recipe', undefined, undefined, 'tea');
    expect(matcha.map(({ article, section }) => [article.id, section?.id])).toEqual([
      ['matcha-chawan', 'method'],
    ]);
  });

  it('links sourced health notes to their readings and gives them an outline target', () => {
    for (const [id, note] of Object.entries(FIELD_GUIDE_HEALTH_NOTES)) {
      const article = getFieldReading(id);
      expect(article?.health).toBe(note);
      if (!article || !note) throw new Error(`Health note without a reading: ${id}`);
      expect(readingSections(article)).toContainEqual(READER_HEALTH);
      const links = note.sources.map(({ url }) => url);
      expect(links.length).toBeGreaterThan(0);
      expect(links.every((url) => url.startsWith('https://'))).toBe(true);
      expect(new Set(links).size).toBe(links.length);
    }
    expect(readingSections(getFieldReading('yoshi')!)).not.toContainEqual(READER_HEALTH);
  });

  it('opens the health section when a search matches a finding or recipe health note', () => {
    const roselle = searchFieldReadings('収縮期血圧', 'all', undefined, undefined, 'tea');
    expect(roselle.map(({ article, section }) => [article.id, section?.id])).toEqual([['hibiscus-infusion', 'health']]);
    const matcha = searchFieldReadings('カフェインを見積もる', 'recipe', undefined, undefined, 'tea');
    expect(matcha.map(({ article, section }) => [article.id, section?.id])).toEqual([['matcha-chawan', 'health']]);
  });

  it('gives each sourced wisdom note its own section alongside existing health notes', () => {
    for (const [id, note] of Object.entries(FIELD_GUIDE_WISDOM_NOTES)) {
      const article = getFieldReading(id);
      if (!article || !note) throw new Error(`Wisdom note without a reading: ${id}`);
      expect(article.wisdom).toBe(note);
      expect(readingSections(article)).toContainEqual(READER_WISDOM);
      expect(note.sources.every(({ url }) => url.startsWith('https://'))).toBe(true);
    }
    const sencha = getFieldReading('sencha-leaves')!;
    const sections = readingSections(sencha);
    expect(sections.indexOf(READER_WISDOM)).toBeLessThan(sections.indexOf(READER_HEALTH));
  });

  it('opens the practical prompt when an Ayurveda search matches it', () => {
    const hits = searchFieldReadings('朝の気温', 'culture', undefined, undefined, 'ayurveda');
    expect(hits.map(({ article, section }) => [article.id, section?.id])).toEqual([['ayurveda-ritucharya', 'wisdom']]);
  });

  it('keeps photo credits, map links, and food guidance with the expanded guide', () => {
    for (const article of FIELD_READINGS) {
      expect(article.sources.length).toBeGreaterThan(0);
      const comparisonPhotos = article.comparison?.photos.map(({ photo }) => photo) ?? [];
      for (const photo of [article.photo, ...comparisonPhotos]) {
        expect(photo.credit.author.trim()).not.toBe('');
        expect(photo.credit.original.url).toMatch(/^https:\/\//);
        expect(photo.credit.license.url).toMatch(/^https:\/\//);
      }
      if (article.kind === 'recipe') {
        expect(article.note).toContain('食用として販売');
        continue;
      }
      for (const section of article.sections) {
        if (section.photo) expect(section.photo.credit).toBeDefined();
      }
      if (article.kind === 'plant') {
        const environment = article.observation?.environment;
        if (environment) expect(OBSERVATION_ENVIRONMENTS.some(({ id }) => id === environment)).toBe(true);
        expect(article.note).toContain('観察の参考');
      }
    }
  });
});
