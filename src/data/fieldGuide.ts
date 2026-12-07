import type { ImageSourcePropType } from 'react-native';
import { normalizeForSearch } from '../utils/kana';
import type { Season } from '../utils/season';
import {
  findReadingSection, readingTextSectionId, READER_HEALTH, READER_INGREDIENTS, READER_METHOD, READER_PHOTO,
  READER_REFERENCES, READER_START, READER_TIP, READER_WISDOM, type ReaderSection,
} from './fieldBookSections';
import { FIELD_GUIDE_AYURVEDA_READINGS } from './fieldGuideAyurveda';
import { FIELD_GUIDE_BOOK_READINGS } from './fieldGuideBookReadings';
import { FIELD_GUIDE_CHAPTERS } from './fieldGuideChapters';
import { FIELD_GUIDE_DEEP_READINGS } from './fieldGuideDeepReadings';
import { FIELD_GUIDE_FEATURES } from './fieldGuideFeatures';
import { fieldGuideFoodPhotos } from './fieldGuideFoodPhotos';
import { FIELD_GUIDE_GARDEN_HERBS } from './fieldGuideGardenHerbs';
import { FIELD_GUIDE_HEALTH_READINGS } from './fieldGuideHealth';
import { FIELD_GUIDE_HEALTH_NOTES, type GuideHealthNote } from './fieldGuideHealthNotes';
import { FIELD_GUIDE_HERB_READINGS } from './fieldGuideHerbs';
import { FIELD_GUIDE_KITCHEN_HERBS } from './fieldGuideKitchenHerbs';
import { FIELD_GUIDE_LIVING_READINGS } from './fieldGuideLiving';
import { FIELD_GUIDE_MATERIA_MEDICA } from './fieldGuideMateriaMedica';
import { FIELD_GUIDE_MEDICINAL_PLANTS } from './fieldGuideMedicinalPlants';
import { FIELD_GUIDE_MORE_READINGS } from './fieldGuideMoreReadings';
import { FIELD_GUIDE_OBSERVATION_STUDIES } from './fieldGuideObservationStudies';
import { FIELD_GUIDE_PANTRY_SPICES } from './fieldGuidePantrySpices';
import { FIELD_GUIDE_PHOTO_STORIES } from './fieldGuidePhotoStories';
import { FIELD_GUIDE_PLANT_READINGS } from './fieldGuidePlants';
import { ccBySa4, foodHygiene, watersidePhoto, wildPlantNote, wildPlantSafety } from './fieldGuideReferences';
import { FIELD_GUIDE_SEASONAL_PLANTS } from './fieldGuideSeasonalPlants';
import { FIELD_GUIDE_REGIONAL_TEA } from './fieldGuideRegionalTea';
import { FIELD_GUIDE_SPICE_READINGS } from './fieldGuideSpices';
import { FIELD_GUIDE_STUDY_READINGS } from './fieldGuideStudyReadings';
import { FIELD_GUIDE_TEA_READINGS } from './fieldGuideTea';
import { FIELD_GUIDE_WILDFLOWER_READINGS } from './fieldGuideWildflowerReadings';
import { FIELD_GUIDE_WISDOM_NOTES, type GuideWisdomNote } from './fieldGuideWisdomNotes';
import { FIELD_GUIDE_MORE_AYURVEDA, FIELD_GUIDE_MORE_SPICES } from './fieldGuideWorldPlants';
import { FIELD_GUIDE_YAKUZEN_READINGS } from './fieldGuideYakuzen';
import type { ObservationEnvironment } from './observationPlaces';

export type GuideSource = { label: string; url: `https://${string}` };

export type GuidePhoto = {
  source: ImageSourcePropType;
  description: string;
  resizeMode?: 'contain';
  credit: { author: string; original: GuideSource; license: GuideSource };
};

type GuideComparisonPhoto = { label: string; detail: string; photo: GuidePhoto };

export type GuidePhotoComparison = {
  title: string;
  introduction: string;
  photos: readonly [GuideComparisonPhoto, GuideComparisonPhoto];
};

type GuideSection = { title: string; paragraphs: string[]; photo?: GuidePhoto };

type PlantObservation = {
  timing: string;
  seasons: readonly [Season, ...Season[]];
  habitat: string;
  feature: string;
  environment: ObservationEnvironment;
};

type ReadingBase = {
  id: string;
  title: string;
  summary: string;
  opening?: readonly string[];
  searchTerms?: string[];
  relatedIds?: string[];
  photo: GuidePhoto;
  comparison?: GuidePhotoComparison;
  note?: string;
  health?: GuideHealthNote;
  wisdom?: GuideWisdomNote;
  sources: GuideSource[];
};

export type FieldReading = ReadingBase & (
  | { kind: 'plant'; scientificName: string; observation?: PlantObservation; sections: GuideSection[] }
  | { kind: 'recipe'; note: string; yield: string; ingredients: string[]; steps: string[]; tip?: string }
  | { kind: 'culture'; sections: GuideSection[] }
  | { kind: 'tip'; sections: GuideSection[]; next?: 'camera' | 'map' }
);

export type ReadingCategory = FieldReading['kind'] | 'all';

export const READING_CATEGORY_LABELS = {
  plant: '植物',
  recipe: '料理',
  culture: '暮らし',
  tip: '観察の知恵',
} as const;

type ReadingChapterSection = {
  title: string;
  readingIds: readonly [string, ...string[]];
};

type ReadingChapter = {
  title: string;
  summary: string;
  opening: readonly string[];
  coverReadingId?: string;
  comparisonReadingId: string;
  sections: readonly [ReadingChapterSection, ...ReadingChapterSection[]];
};

function readingChapter(chapter: ReadingChapter) {
  return { ...chapter, readingIds: chapter.sections.flatMap(({ readingIds }) => readingIds) };
}

export const FIELD_READING_TOPICS = {
  seasonal: readingChapter({
    title: '野草と季節の草木',
    coverReadingId: 'veronica-persica',
    comparisonReadingId: 'wildflower-first-look',
    summary: '花・葉・茎と季節を手がかりに、足元の草木に詳しくなる。',
    opening: [
      '花の色がよく似ていても、葉や茎を写したもう一枚から、別の手がかりが見えることがあります。まずは、春先の小さな青い花と白い花を見比べます。',
      'そのあとは季節ごとに。株を抜かずに見える特徴を覚えると、同じ道を次に歩く日も楽しみが増えます。',
    ],
    sections: [
      { title: 'まずは葉・茎・花を見比べる', readingIds: ['wildflower-first-look', 'veronica-persica', 'chickweed', 'narrow-leaf-vetch'] },
      { title: '冬から早春の枝と花', readingIds: ['winter-shade', 'camellia', 'wintersweet', 'ume', 'sasanqua', 'yatsude', 'nandina', 'winter-rosettes', 'japanese-daffodil', 'butterbur'] },
      { title: '春の小さな花を見比べる', readingIds: ['henbit', 'purple-deadnettle', 'philadelphia-fleabane', 'annual-fleabane'] },
      { title: '春の足元', readingIds: ['japanese-violet', 'shepherds-purse', 'dandelion', 'wood-sorrel', 'white-clover', 'horsetail', 'milk-vetch', 'ground-ivy', 'rice-field-vetch', 'yamabuki', 'mizubasho', 'saxifrage'] },
      { title: '夏の花と水辺', readingIds: ['lotus', 'lotus-on-a-second-visit', 'ladys-tresses', 'dayflower', 'lacecap-hydrangea', 'hamanasu', 'lilyturf', 'garlic-chives', 'yoshi'] },
      { title: '秋の色と穂', readingIds: ['textors-touch-me-not', 'susuki', 'green-foxtail', 'bristly-knotweed', 'spider-lily', 'farfugium', 'nishikigi'] },
      { title: '暮らしに残る草木', readingIds: ['aobana-paper', 'clover-name', 'nandina-ornaments'] },
    ],
  }),
  kitchen: readingChapter({
    title: '台所と食文化',
    comparisonReadingId: 'ginger',
    summary: '売り場の食材から、季節の献立と行事へ。',
    opening: [
      'せりの束には、季節によって根がついています。青じそやユズも、普段手に取る姿を入口にすると、育つ場所や使われてきた料理が見えてきます。',
      '食材の話を読んだあとで、ひと皿。行事の食卓にも足を延ばします。',
    ],
    sections: [
      { title: '食材の姿を知る', readingIds: ['seri-winter-table', 'seri', 'ginger', 'ginger-and-turmeric', 'shiso', 'myoga', 'mitsuba', 'yuzu', 'sansho', 'lotus-root-holes'] },
      { title: '香りと旬の献立', readingIds: ['ginger-tea', 'ginger-yudofu', 'seri-nabe', 'seri-yogoshi', 'yuzu-daikon', 'yuzu-miso-daikon', 'myoga-tofu', 'mitsuba-egg-soup', 'shiso-onigiri', 'lotus-root-kinpira', 'kuri-gohan', 'yomogi-shiratama', 'kuzu-mochi'] },
      { title: '行事と地域の食卓', readingIds: ['winter-solstice-yuzu', 'nanakusa-porridge', 'sakura-mochi-leaves', 'tono-kurikinton', 'kuzu-food-culture'] },
    ],
  }),
  observation: readingChapter({
    title: '写真で観察',
    comparisonReadingId: 'bloom-on-bare-branches',
    summary: '一枚目は全体、二枚目は特徴。写真を見返すところまで。',
    opening: [
      '花に近づく前に、木や株の全体を一枚。あとで写真を開くと、その一枚が花の位置や周りの環境を思い出させてくれます。',
      '撮る順番と、見返すときの手がかりを集めた章です。散歩に持ち出せるところから読んでみてください。',
    ],
    sections: [
      { title: '全景から小さな形へ', readingIds: ['bloom-on-bare-branches', 'winter-branch-photos', 'observation-photos', 'flower-details', 'after-the-flower', 'look-at-spikes'] },
      { title: '葉と茎のつながり', readingIds: ['plant-leaf-arrangement', 'three-leaflets', 'leaf-veins-in-light'] },
      { title: '園路と展示で記録する', readingIds: ['read-the-habitat', 'field-journal', 'plant-labels-in-gardens', 'field-seed-displays'] },
      { title: 'まちがえやすい姿', readingIds: ['fallen-flowers', 'wild-lookalikes', 'chives-and-daffodils'] },
    ],
  }),
  herbs: readingChapter({
    title: '薬草と生薬',
    coverReadingId: 'kikyo',
    comparisonReadingId: 'roots-and-ginseng',
    summary: '花のある株と、生薬の根・果実・種子を実写で読み比べる。',
    opening: [
      'みかんの皮から「陳皮」へ。ドクダミの名札から「十薬」へ。名前をたどると、同じ植物でも、資料が注目する部分は違います。',
      'キキョウの花から根の標本へ。クコの赤い実から乾いた枸杞子へ。植物園の名札と生薬の資料を見比べ、名前の先にある部位をたどります。',
    ],
    sections: [
      { title: '植物名から生薬名へ', readingIds: ['botanical-drug-names', 'chenpi', 'shiso-and-soyo', 'dokudami', 'mugwort', 'plantain', 'geranium'] },
      { title: '花を見たあと、根の標本へ', readingIds: ['kikyo', 'peony-root', 'japanese-angelica', 'mishima-saiko', 'roots-and-ginseng', 'kudzu', 'lithospermum-root'] },
      { title: '根と、地下を伸びる茎', readingIds: ['medicinal-root-rhizome', 'coptis-rhizome', 'skullcap-root', 'okera-rhizome', 'turmeric', 'rehmannia-drug', 'japanese-yam-drug', 'licorice-root', 'reading-licorice-labels'] },
      { title: '木の皮から生まれる生薬', readingIds: ['kihada-bark', 'magnolia-bark'] },
      { title: '果実と種子の読み分け', readingIds: ['wolfberry-fruit', 'gardenia', 'multiflora-rose-fruit', 'lotus-seed-drug', 'adlay-grain', 'cassia-seed', 'goshuyu-and-sanshuyu', 'goshuyu', 'sanshuyu'] },
      { title: '花や葉を使う資料', readingIds: ['chamomile', 'japanese-honeysuckle-drugs', 'japanese-mint', 'loquat-parts', 'bearberry-leaf'] },
    ],
  }),
  ayurveda: readingChapter({
    title: 'アーユルヴェーダと健康',
    comparisonReadingId: 'ayurveda-dinacharya',
    summary: '朝の習慣、季節の過ごし方、食卓の味。植物と暮らしを一緒に読む。',
    opening: [
      '身支度をする順番。雨の季節に思い出す食卓。インドで受け継がれてきた資料には、植物の名前とともに、毎日の過ごし方が書かれています。',
      '習慣や季節の話から入り、葉や実の姿を眺めます。植物がいまの健康食品や研究に出てくるときも、使われた部位や形までたどれます。',
    ],
    sections: [
      { title: 'インドの伝統医学を読む', readingIds: ['ayurveda-overview', 'ayurveda-dosha'] },
      { title: '一日、季節、食卓の知恵', readingIds: ['ayurveda-dinacharya', 'ayurveda-ritucharya', 'ayurveda-six-tastes'] },
      { title: '葉と小さな花の薬用植物', readingIds: ['tulsi', 'brahmi-bacopa', 'gotu-kola'] },
      { title: '根や果実が出てくる資料', readingIds: ['amla', 'ashwagandha', 'shatavari', 'neem', 'haritaki'] },
      { title: '健康食品と研究の読み方', readingIds: ['spices-and-extracts', 'supplement-label', 'health-claims'] },
    ],
  }),
  spices: readingChapter({
    title: 'スパイスと台所',
    comparisonReadingId: 'coriander',
    summary: '粒、木の皮、花のつぼみ。形から香りをたどる。',
    opening: [
      '瓶に入った細い粒、巻いた木の皮、緑のさや。香りの出どころを知ると、見慣れたスパイスの形が少し違って見えてきます。',
      '一袋ずつ、もとの植物の姿をたどってみます。章の最後に、カルダモンとショウガでチャイを一杯。',
    ],
    sections: [
      { title: '丸い実、細い粒、小さな種', readingIds: ['spice-pantry', 'cumin', 'caraway-and-cumin', 'ajwain-spice', 'coriander', 'fenugreek', 'fennel-fruit', 'mustard-seed', 'nigella-seeds'] },
      { title: '一つの実、いくつもの香り', readingIds: ['black-peppercorn', 'green-cardamom', 'black-cardamom', 'star-anise', 'nutmeg-and-mace', 'allspice-single'] },
      { title: '色の似た粉、酸味や煙の香り', readingIds: ['sumac-spice', 'paprika-powder'] },
      { title: '葉、花、樹皮の香り', readingIds: ['bay-laurel', 'saffron-stigma', 'cinnamon', 'clove', 'masala-chai'] },
    ],
  }),
  health: readingChapter({
    title: '健康と暮らし',
    comparisonReadingId: 'tea-and-caffeine',
    summary: '食卓と飲みもの、食品の表示、薬と一緒に使う前の相談。',
    opening: [
      '一杯のお茶と、棚で見つけた気になる瓶。まずは原材料や、一食分の表示を手がかりに、いつもの食卓から読んでいきます。',
      '身体のことを相談する日は、商品名や外箱の写真も持っていけます。公的な資料への入口を、買う前と使うときの場面に分けて集めました。',
    ],
    sections: [
      { title: '食卓と飲みもの', readingIds: ['tea-and-caffeine', 'meal-balance', 'whole-fruit-and-juice', 'reading-salt-on-labels'] },
      { title: 'パッケージと公的資料', readingIds: ['food-health-labels', 'functional-food-database', 'organic-labels', 'imported-supplements'] },
      { title: '薬との併用と、家族の相談', readingIds: ['herbs-and-medicines', 'supplements-in-pregnancy', 'children-and-supplements', 'keep-a-product-record'] },
    ],
  }),
  tea: readingChapter({
    title: '茶葉と淹れ方',
    coverReadingId: 'sencha-small-pot',
    comparisonReadingId: 'tea-leaf-processing',
    summary: '茶葉、炒った穀物、ハーブ。香りの違いを知って、家で淹れる。',
    opening: [
      '煎茶の青い香りから、ほうじ茶、紅茶へ。麦やハーブを使ったお茶も、袋の中をのぞくと素材の姿が見えてきます。',
      '茶葉から読む日と、淹れ方だけ開く日。目次から、いま知りたいところに進めます。',
    ],
    sections: [
      { title: '茶葉の色と香り', readingIds: ['tea-leaf-processing', 'sencha-leaves', 'fukamushi-sencha', 'gyokuro', 'kabuse-tea', 'kamairi-tea', 'matcha-tencha', 'black-tea-styles', 'oolong-tea-rolled', 'jasmine-tea'] },
      { title: '茶葉や茎から、各地の一杯へ', readingIds: ['hojicha-roast', 'genmaicha-roasted-rice', 'kukicha', 'bancha-local', 'goishi-and-awa-tea'] },
      { title: '穀物とハーブのお茶', readingIds: ['barley-tea', 'buckwheat-tea', 'black-soybean-tea', 'rooibos-tea', 'hibiscus-infusion', 'peppermint-infusion', 'lemongrass-infusion'] },
      { title: '家で淹れる二つの基本', readingIds: ['sencha-small-pot', 'matcha-chawan'] },
    ],
  }),
  yakuzen: readingChapter({
    title: '薬膳と季節の食卓',
    comparisonReadingId: 'yakuzen-five-flavors',
    summary: '薬膳の言葉を知り、季節の食材を一皿にどう組み合わせるか考える。',
    opening: [
      '季節が変わったら、野菜売り場をひと回り。薬膳の資料を開くと、味や香り、食材の組み合わせに目を向けてきた知恵が残っています。',
      '五味や四気の言葉を読んだら、なつめ、ゆり根、緑豆などの食材へ。台所で使う形を知り、季節の一皿につなげます。',
    ],
    sections: [
      { title: '薬膳の考え方を知る', readingIds: ['yakuzen-start', 'yakuzen-five-flavors', 'yakuzen-four-natures', 'yakuzen-seasonal-table'] },
      { title: '豆・種・乾物を見比べる', readingIds: ['jujube-and-goji', 'sesame-two-colors', 'mung-beans-pantry', 'yakuzen-dried-mushrooms', 'wood-ear-pantry'] },
      { title: '食材を選び、一皿を作る', readingIds: ['lily-bulb-food', 'nagaimo-at-market', 'winter-melon-soup', 'bitter-melon-tofu', 'lily-bulb-rice', 'sesame-rice-porridge'] },
    ],
  }),
  aromatics: readingChapter({
    title: 'ハーブの葉と香り',
    coverReadingId: 'sweet-basil',
    comparisonReadingId: 'herbs-first-look',
    summary: '葉の形と香りの立ち方を見比べ、料理に使うタイミングを知る。',
    opening: [
      'バジルの広くつやのある葉、ローズマリーの細い葉。ハーブ売り場では同じ棚に並びますが、姿や香りの出方は違います。',
      '葉を写真で覚えたら、市販の食材で香りを比べてみます。仕上げに添える葉から、ゆっくり香りを移す枝までたどります。',
    ],
    sections: [
      { title: '葉の形と、仕上げに添える香り', readingIds: ['herbs-first-look', 'sweet-basil', 'dill-herb', 'flat-leaf-parsley', 'chervil-herb', 'chives-herb', 'lemon-balm', 'spearmint-leaf'] },
      { title: '煮込みや焼きものの香り', readingIds: ['rosemary', 'common-thyme', 'oregano', 'sweet-marjoram', 'common-sage', 'french-tarragon', 'fresh-and-dried-herbs'] },
      { title: '東南アジアの台所の香り', readingIds: ['lemongrass-herb', 'vietnamese-coriander'] },
    ],
  }),
};

export type ReadingTopic = keyof typeof FIELD_READING_TOPICS;
export const FIELD_BOOK_MAIN_TOPICS = [
  { topic: 'seasonal', label: '野草', focus: '葉・花・季節の見どころ' },
  { topic: 'herbs', label: '薬草', focus: '植物と生薬の名前・部位' },
  { topic: 'yakuzen', label: '薬膳', focus: '食材・五味・季節の献立' },
  { topic: 'spices', label: 'スパイス', focus: '粒・実・樹皮の香り' },
  { topic: 'tea', label: 'お茶', focus: '茶葉の種類と淹れ方' },
  { topic: 'aromatics', label: 'ハーブ', focus: '葉の形と料理への使い方' },
] as const satisfies readonly { topic: ReadingTopic; label: string; focus: string }[];

export const FIELD_BOOK_MORE_TOPICS = ['kitchen', 'observation', 'ayurveda', 'health'] as const satisfies readonly ReadingTopic[];
export const FIELD_READING_TOPIC_IDS = [...FIELD_BOOK_MAIN_TOPICS.map(({ topic }) => topic), ...FIELD_BOOK_MORE_TOPICS];

export function isReadingTopic(value: unknown): value is ReadingTopic {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(FIELD_READING_TOPICS, value);
}

export function getReadingChapter(id: string) {
  const topic = FIELD_READING_TOPIC_IDS.find((value) => FIELD_READING_TOPICS[value].readingIds.includes(id));
  if (!topic) return undefined;
  const chapter = FIELD_READING_TOPICS[topic];
  return { topic, chapter, position: chapter.readingIds.indexOf(id) };
}

const herbsInCooking: GuideSource = {
  label: '農林水産省 ｜ 香辛野菜とつまもの',
  url: 'https://www.maff.go.jp/j/pr/aff/2108/spe1_03.html',
};

const [featuredPlant, ...otherPlantReadings] = FIELD_GUIDE_PLANT_READINGS;

const baseReadings: readonly FieldReading[] = [
  featuredPlant,
  ...FIELD_GUIDE_FEATURES,
  ...FIELD_GUIDE_AYURVEDA_READINGS,
  ...FIELD_GUIDE_SPICE_READINGS,
  ...FIELD_GUIDE_HERB_READINGS,
  ...FIELD_GUIDE_KITCHEN_HERBS,
  ...FIELD_GUIDE_BOOK_READINGS,
  ...FIELD_GUIDE_DEEP_READINGS,
  ...FIELD_GUIDE_MORE_READINGS,
  ...FIELD_GUIDE_PHOTO_STORIES,
  ...FIELD_GUIDE_LIVING_READINGS,
  ...FIELD_GUIDE_MATERIA_MEDICA,
  ...FIELD_GUIDE_SEASONAL_PLANTS,
  ...FIELD_GUIDE_REGIONAL_TEA,
  ...FIELD_GUIDE_MEDICINAL_PLANTS,
  ...FIELD_GUIDE_HEALTH_READINGS,
  ...FIELD_GUIDE_TEA_READINGS,
  ...FIELD_GUIDE_WILDFLOWER_READINGS,
  ...FIELD_GUIDE_STUDY_READINGS,
  ...FIELD_GUIDE_YAKUZEN_READINGS,
  ...FIELD_GUIDE_GARDEN_HERBS,
  ...FIELD_GUIDE_MORE_AYURVEDA,
  ...FIELD_GUIDE_MORE_SPICES,
  ...FIELD_GUIDE_OBSERVATION_STUDIES,
  ...FIELD_GUIDE_PANTRY_SPICES,
  ...otherPlantReadings,
  ...FIELD_GUIDE_CHAPTERS,
  {
    id: 'dokudami',
    kind: 'plant',
    title: 'ドクダミの白い十字',
    scientificName: 'Houttuynia cordata',
    observation: {
      timing: '初夏に白い総苞が開く',
      seasons: ['夏'],
      habitat: '湿り気のある半日陰',
      feature: '先のとがったハート形の葉と、花を囲む白い総苞片',
      environment: 'woodland',
    },
    summary: '白い花びらに見える4枚と、その中心に集まる小さな花を観察。',
    searchTerms: ['十薬', 'じゅうやく', 'ハート形'],
    relatedIds: ['botanical-drug-names', 'observation-photos'],
    photo: {
      source: require('../../assets/field-guide/dokudami.jpg'),
      description: 'ハート形の葉の間に、白い総苞が開いたドクダミ',
      credit: {
        author: '些細な日常',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Houttuynia-cordata-1.jpg' },
        license: ccBySa4,
      },
    },
    note: wildPlantNote,
    sections: [
      { title: '白い4枚の内側を見る', paragraphs: ['白い花びらのような部分は、花の集まりを囲む総苞片（そうほうへん）です。本当の花は、その内側の細長い軸に集まっています。白い部分と、中心の淡い黄色の部分を拡大して見てみましょう。'] },
      { title: '葉と生薬の名前', paragraphs: ['葉は先のとがったハート形で、茎の左右に一枚ずつ交互につきます。半日陰では地下茎で広がり、株がまとまって見られることもあります。薬用植物としての名前は「十薬（じゅうやく）」です。'] },
      { title: '花と葉を同じ茎で見る', paragraphs: ['白い部分だけに寄ると、葉がどの茎につくかが分かりにくくなります。全体を一枚撮ったあと、同じ茎の葉と花の集まりを近くから撮ると、写真を見返したときに位置関係が分かります。'] },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ ドクダミ', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003405.php' },
      { label: '森林総合研究所 多摩森林科学園 ｜ ドクダミ', url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/dokudami.html' },
      wildPlantSafety,
    ],
  },
  {
    id: 'mugwort',
    kind: 'plant',
    title: 'ヨモギと草餅の話',
    scientificName: 'Artemisia princeps',
    observation: {
      timing: '春は葉、夏の終わりから秋は小さな花の集まり',
      seasons: ['春', '夏', '秋'],
      habitat: '日が当たる草地や道ばた',
      feature: '深く切れ込んだ葉と、白っぽい葉裏',
      environment: 'grass',
    },
    summary: '深く切れ込む葉と、草餅に残る春の食文化。',
    searchTerms: ['蓬', '草もち', 'くさもち'],
    relatedIds: ['yomogi-shiratama', 'wild-lookalikes'],
    photo: fieldGuideFoodPhotos.mugwortLeaves,
    note: wildPlantNote,
    sections: [
      { title: '葉の輪郭を観察する', paragraphs: ['葉には羽のように切れ込みが入り、茎に沿って交互につきます。葉の形だけで判断せず、葉が茎のどこから出ているかも記録しておくと、資料と見比べやすくなります。'] },
      { title: '表と裏で色が違って見える', paragraphs: ['葉裏には白い毛が密に生えます。風で葉がめくれたときは、表しか見えない葉との色の違いを眺めてみましょう。触れたり折ったりせず、写真に写った葉の面を記録すると役立ちます。'] },
      {
        title: '草餅とひな節句',
        paragraphs: ['ヨモギを使う草餅は、栃木県ではひな節句に食べる習慣が伝わっています。同じ植物を、葉の形からも、地域の食文化からも知ることができます。'],
        photo: fieldGuideFoodPhotos.kusamochi,
      },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ ヨモギ', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003442.php' },
      { label: '農林水産省 ｜ 栃木県の草餅', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/31_24_tochigi.html' },
      wildPlantSafety,
    ],
  },
  {
    id: 'shiso',
    kind: 'plant',
    title: '青じそと赤じそ',
    scientificName: 'Perilla frutescens var. crispa',
    observation: {
      timing: '夏は葉、夏の終わりから秋は花穂',
      seasons: ['夏', '秋'],
      habitat: '畑や鉢、植物園の栽培展示',
      feature: '茎をはさんで向かい合う葉、縁のギザギザ',
      environment: 'display',
    },
    summary: '色や使われ方はさまざま。茎をはさんで向かい合う葉に注目。',
    searchTerms: ['紫蘇', 'シソ', '大葉', 'おおば'],
    relatedIds: ['shiso-and-soyo', 'shiso-onigiri', 'herbs-first-look'],
    photo: fieldGuideFoodPhotos.shisoLeaves,
    note: wildPlantNote,
    sections: [
      { title: '葉の縁と並び方', paragraphs: ['シソの葉は、茎をはさんで向かい合うように出ます。葉先はとがり、縁にはギザギザがあります。'] },
      { title: '食卓での使われ方', paragraphs: ['緑色の葉を持つ青じそは薬味に、赤じそは梅干しの色付けなどに使われます。青じその葉は、青果売り場で「大葉」の名前で並ぶこともあります。'] },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ シソ', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003386.php' },
      herbsInCooking,
    ],
  },
  {
    id: 'myoga',
    kind: 'plant',
    title: 'ミョウガの花は足元に',
    scientificName: 'Zingiber mioga',
    observation: {
      timing: '夏から秋に地面近くの花穂',
      seasons: ['夏', '秋'],
      habitat: '半日陰の栽培地や見本園',
      feature: 'すっと伸びる葉と、地表近くの花穂',
      environment: 'display',
    },
    summary: 'すっと伸びる葉と、地面近くにつく花穂の違いを知る。',
    searchTerms: ['茗荷', 'みょうがたけ', '花みょうが'],
    relatedIds: ['myoga-tofu', 'wild-lookalikes'],
    photo: {
      source: require('../../assets/field-guide/myoga.jpg'),
      description: '先のとがった細長い葉が伸びるミョウガ',
      credit: {
        author: 'Hiroshi Kumai',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Zingiber_mioga.jpg' },
        license: { label: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
      },
    },
    note: wildPlantNote,
    sections: [
      { title: '地面の近くにも目を向ける', paragraphs: ['ミョウガは先が長くとがった葉を伸ばします。花穂は地下茎から伸びる別の茎につき、重なった苞（ほう）の間から淡い黄色の花が咲きます。'] },
      {
        title: '「花みょうが」と「みょうがたけ」',
        paragraphs: ['一般に薬味として売られている「花みょうが」は花穂です。「みょうがたけ」は、光をあまり当てずに育てた若い芽を指します。'],
        photo: fieldGuideFoodPhotos.myogaBud,
      },
      { title: '庭の植物にも注意', paragraphs: ['庭に生えていた有毒なイヌサフランの球根をミョウガと誤認した食中毒が報告されています。料理には食用として販売されている食材を使いましょう。'] },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ ミョウガ', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/007253.php' },
      herbsInCooking,
      { label: '厚生労働省 ｜ イヌサフランの誤食事例', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000058791.html' },
    ],
  },
  {
    id: 'susuki',
    kind: 'plant',
    title: '草地に揺れるススキの穂',
    scientificName: 'Miscanthus sinensis',
    observation: {
      timing: '夏の終わりから秋に穂が伸び、冬は立ち枯れた姿',
      seasons: ['夏', '秋', '冬'],
      habitat: '日当たりのよい草地',
      feature: '放射状に伸びる細長い葉と、枝分かれした穂',
      environment: 'grass',
    },
    summary: '日当たりのよい草地に育つ秋の七草。穂の姿と「尾花」の名前を知る。',
    searchTerms: ['芒', '薄', 'おばな', '秋の七草', '十五夜', '月見', '茅'],
    relatedIds: ['read-the-habitat'],
    photo: {
      source: require('../../assets/field-guide/susuki.jpg'),
      description: '日が当たる草地に、白っぽい穂をつけたススキの株が並ぶ',
      credit: {
        author: '松岡明芳',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Japanese_pampas_grass_%E3%82%B9%E3%82%B9%E3%82%AD%E3%81%AE%E7%A9%82%E6%B3%A2PB080105.jpg' },
        license: { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' },
      },
    },
    note: wildPlantNote,
    sections: [
      { title: '日当たりのよい草地', paragraphs: ['ススキは日が当たる草地などに育つイネ科の多年草です。株から伸びる細長い葉と、茎の先でいくつにも分かれた穂に注目しましょう。観察は園路から行い、葉に触れずに姿を記録しましょう。'] },
      { title: '穂の色を季節で見比べる', paragraphs: ['伸び始めの穂は黄褐色を帯び、時期が進むと白っぽい毛が目立ちます。秋に撮った写真を冬の姿と並べると、穂が開いてからどのように変わったかを追えます。'] },
      { title: '十五夜と尾花', paragraphs: ['尾のような穂の姿から「尾花（おばな）」とも呼ばれます。秋の七草に数えられ、十五夜に飾る植物として親しまれてきました。かやぶき屋根の材料にも使われてきた植物です。'] },
    ],
    sources: [
      { label: '国立科学博物館 ｜ ススキ', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/27_susuki.html' },
      { label: '国土交通省 太田川河川事務所 ｜ ススキ', url: 'https://www.cgr.mlit.go.jp/ootagawa/Bio/plants/index076.htm' },
      wildPlantSafety,
    ],
  },
  {
    id: 'yoshi',
    kind: 'plant',
    title: '水辺のヨシとよしず',
    scientificName: 'Phragmites australis',
    observation: {
      timing: '夏から秋は穂、冬は枯れた茎のまとまり',
      seasons: ['夏', '秋', '冬'],
      habitat: '川や池の岸辺、流れのゆるい湿地',
      feature: '水辺にまとまって立つ背の高い茎',
      environment: 'wetland',
    },
    summary: '水辺にまとまって育つヨシ。茎は暮らしの日よけにも使われてきました。',
    searchTerms: ['アシ', '葦', '芦', '蘆', '湿地', '葦簀', 'すだれ'],
    relatedIds: ['read-the-habitat'],
    photo: {
      source: require('../../assets/field-guide/yoshi.jpg'),
      description: '水面のすぐそばに背の高いヨシがまとまって生えている',
      credit: {
        author: 'Krzysztof Ziarnek, Kenraiz',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Phragmites_australis_kz01.jpg' },
        license: ccBySa4,
      },
    },
    note: wildPlantNote,
    sections: [
      { title: '水辺に広がる株', paragraphs: ['アシとも呼ばれるイネ科の多年草です。地下茎を横に伸ばし、流れのゆるやかな川辺などでまとまって育ちます。水際に入らず、園路や木道から、茎の高さや群れの広がりを眺めてみましょう。'] },
      { title: '暮らしの道具に', paragraphs: ['ヨシの長い茎は、日よけの「よしず」やすだれの材料として使われてきました。植物を観察するときは、暮らしの中にどんな形で取り入れられてきたかも調べてみると楽しめます。'] },
      { title: 'ヨシ原にはほかの生きものも', paragraphs: ['ヨシがまとまって育つ場所は、鳥や水辺の小さな生きものにも利用されます。園路から少し離れて全体を眺めると、開けた水面と背の高い草が続く場所の違いが見えてきます。'] },
    ],
    sources: [
      { label: '国土交通省 太田川河川事務所 ｜ ヨシ（アシ）', url: 'https://www.cgr.mlit.go.jp/ootagawa/Bio/plants/index082.htm' },
      { label: '国立科学博物館 ｜ ヨシとよしず', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/28_yosi.html' },
      { label: 'キュー王立植物園 ｜ ヨシの学名（英語）', url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A30337627-2' },
      wildPlantSafety,
    ],
  },
  {
    id: 'shiso-onigiri',
    kind: 'recipe',
    title: '青じそと白ごまのおにぎり',
    summary: '市販の青じそと白ごまの香りを楽しむおにぎり。',
    searchTerms: ['大葉', 'おおば', 'シソ', 'おむすび'],
    relatedIds: ['shiso'],
    photo: { ...fieldGuideFoodPhotos.shisoLeaves, description: '材料になる青じそ。縁にギザギザがある緑の葉。' },
    note: '青じそは、食用として販売されているものを使ってください。',
    yield: 'おにぎり2個分',
    ingredients: ['温かいごはん 240 g', '青じそ（大葉） 6枚', '白いりごま 小さじ2', '塩 少々'],
    steps: [
      '手と調理器具を洗う。青じそを流水で洗い、水気を拭く。4枚を細く刻み、2枚は包む用に残す。',
      'ごはんに刻んだ青じそ、白ごま、塩を加えて混ぜる。',
      '半分ずつラップで包んで軽く握り、青じそを1枚ずつ添えて、作ったら早めに食べる。',
    ],
    tip: '青じそは水気をよく拭いてから刻むと、ごはんに混ぜやすくなります。',
    sources: [herbsInCooking, foodHygiene],
  },
  {
    id: 'myoga-tofu',
    kind: 'recipe',
    title: 'ミョウガとかつお節の冷ややっこ',
    summary: '市販のミョウガを細切りに。さっぱりした香りを冷たい豆腐に。',
    searchTerms: ['冷奴', '豆腐', 'とうふ', '茗荷'],
    relatedIds: ['myoga'],
    photo: fieldGuideFoodPhotos.myogaBud,
    note: 'ミョウガは、食用として販売されている花みょうがを使ってください。',
    yield: '2人分',
    ingredients: ['絹ごし豆腐 300 g', 'ミョウガ 2個', 'かつお節 ひとつまみ', 'しょうゆ 小さじ2'],
    steps: [
      '手と調理器具を洗う。ミョウガを流水で洗って水気を切り、縦に細く切る。',
      '冷やしておいた豆腐の水を切り、2等分して器に盛る。',
      'ミョウガとかつお節をのせ、食べる直前にしょうゆをかける。',
    ],
    tip: 'ミョウガは縦半分に切って、切り口を下に置いてから細切りにすると切りやすくなります。',
    sources: [herbsInCooking, foodHygiene],
  },
  {
    id: 'observation-photos',
    kind: 'tip',
    title: '全体・葉・花の3つの視点',
    summary: '1枚で迷ったら、同じ株を別の距離と角度から。',
    searchTerms: ['カメラ', '写真', '撮り方', '撮影', 'ピント'],
    relatedIds: ['dokudami', 'field-journal'],
    photo: {
      source: require('../../assets/field-guide/flower-detail.jpg'),
      description: 'ドクダミの花序を近くから撮った写真',
      credit: {
        author: 'Fukufukurou',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Houttuynia_cordata_inflorescence_close-up_-_Fukufukurou.jpg' },
        license: ccBySa4,
      },
    },
    note: '園路など安全な足場から撮りましょう。見えない部分を撮るために植物を折ったり抜いたりする必要はありません。',
    sections: [
      { title: 'まず、株の全体を撮る', paragraphs: ['葉だけに寄る前に、根元から先端まで、株の姿を撮ります。近くに別の植物があれば、どの株を撮っているか分かる位置から。'] },
      { title: '葉のつき方、次に花や実', paragraphs: ['葉と茎のつなぎ目にピントを合わせます。花や実があれば、同じ株のものをもう1枚。花や実のない季節は、見える部位だけを記録します。'] },
      { title: 'その場で写真を見返す', paragraphs: ['ピントが合っているか、別の株が混ざっていないかを確認します。見分けがつかないときは、候補のままで観察を続けましょう。'] },
    ],
    sources: [
      { label: 'Pl@ntNet ｜ 植物を観察するための写真（英語）', url: 'https://docs.plantnet.org/en/cookbook/making-a-good-observation/' },
      wildPlantSafety,
    ],
    next: 'camera',
  },
  {
    id: 'read-the-habitat',
    kind: 'tip',
    title: '日当たりと水辺を見比べる',
    summary: '同じ園内でも、光と水の具合が変わると植物の様子が変わる。',
    searchTerms: ['湿地', '草地', '林', '環境', '地図', 'マップ'],
    relatedIds: ['susuki', 'yoshi', 'lotus', 'winter-rosettes'],
    photo: watersidePhoto,
    note: '園内の案内に従い、園路から観察しましょう。水際や植栽に入らず、植物はそのまま残してください。',
    sections: [
      { title: '開けた草地と林の縁', paragraphs: ['草地では地面まで日が届くか、林の縁ではどこから木陰が始まるかを見ます。明るい側と暗い側で、草の高さや葉の形を見比べてみましょう。'] },
      { title: '水のそばと少し離れた場所', paragraphs: ['水際に目を向けたら、少し離れた乾いた地面も観察します。植物だけでなく、日当たりや地面の湿り具合もメモすると、次の季節に比べられます。'] },
    ],
    sources: [
      { label: '国立科学博物館 ｜ 附属自然教育園の環境', url: 'https://www.kahaku.go.jp/kenkyu/shisetsu/huzoku.html' },
      { label: '附属自然教育園 ｜ 利用案内', url: 'https://ins.kahaku.go.jp/riyou/' },
    ],
    next: 'map',
  },
];

export const FIELD_READINGS: readonly FieldReading[] = baseReadings.map((article) => {
  const health = FIELD_GUIDE_HEALTH_NOTES[article.id];
  const wisdom = FIELD_GUIDE_WISDOM_NOTES[article.id];
  return health || wisdom ? { ...article, health, wisdom } : article;
});

export function getFieldReading(id: string | undefined): FieldReading | undefined {
  return FIELD_READINGS.find((article) => article.id === id);
}

function readingWords(query: string) {
  return normalizeForSearch(query.normalize('NFKC')).trim().split(/\s+/).filter(Boolean);
}

function normalizeReadingText(values: readonly string[]) {
  return normalizeForSearch(values.join(' ').normalize('NFKC'));
}

function readingKeywords(article: FieldReading) {
  const observation = article.kind === 'plant' ? article.observation : undefined;
  return normalizeReadingText([
    article.title,
    article.summary,
    ...(article.kind === 'plant' ? [article.scientificName] : []),
    ...(observation ? [observation.timing, observation.habitat, observation.feature] : []),
    READING_CATEGORY_LABELS[article.kind],
    ...(article.searchTerms ?? []),
  ]);
}

export function filterFieldReadings(
  query: string,
  category: ReadingCategory,
  bookmarkedIds?: readonly string[],
  season?: Season,
  topic?: ReadingTopic,
): FieldReading[] {
  const words = readingWords(query);
  const topicIds = topic ? FIELD_READING_TOPICS[topic].readingIds : undefined;

  const matches = FIELD_READINGS.filter((article) => {
    const observation = article.kind === 'plant' ? article.observation : undefined;
    if (topicIds && !topicIds.includes(article.id)) return false;
    if (category !== 'all' && article.kind !== category) return false;
    if (bookmarkedIds && !bookmarkedIds.includes(article.id)) return false;
    if (season && !observation?.seasons.includes(season)) return false;
    if (words.length === 0) return true;
    const normalized = readingKeywords(article);
    return words.every((word) => normalized.includes(word));
  });
  return topicIds ? matches.sort((left, right) => topicIds.indexOf(left.id) - topicIds.indexOf(right.id)) : matches;
}

type ReadingSearchResult = { article: FieldReading; section?: ReaderSection };
type IndexedSection = { id: string; text: string };
const indexedSections = new Map<string, IndexedSection[]>();

function indexReadingSections(article: FieldReading): IndexedSection[] {
  const existing = indexedSections.get(article.id);
  if (existing) return existing;

  const body: IndexedSection[] = article.kind === 'recipe'
    ? [
      { id: READER_INGREDIENTS.id, text: normalizeReadingText([READER_INGREDIENTS.title, ...article.ingredients]) },
      { id: READER_METHOD.id, text: normalizeReadingText([READER_METHOD.title, ...article.steps]) },
      ...(article.tip ? [{ id: READER_TIP.id, text: normalizeReadingText([READER_TIP.title, article.tip]) }] : []),
    ]
    : article.sections.map(({ title, paragraphs, photo }) => ({
      id: readingTextSectionId(title),
      text: normalizeReadingText([title, ...paragraphs, ...(photo ? [photo.description] : [])]),
    }));
  const comparison = article.comparison;
  const photoText = comparison
    ? [comparison.title, comparison.introduction, ...comparison.photos.flatMap(({ label, detail, photo }) => [label, detail, photo.description])]
    : [article.photo.description];
  const health = article.health;
  const wisdom = article.wisdom;
  const sections = [
    { id: READER_START.id, text: normalizeReadingText([...(article.opening ?? []), article.note ?? '']) },
    { id: READER_PHOTO, text: normalizeReadingText(photoText) },
    ...body,
    ...(wisdom ? [{
      id: READER_WISDOM.id,
      text: normalizeReadingText([READER_WISDOM.title, wisdom.heading, ...wisdom.paragraphs, wisdom.tryToday ?? '']),
    }] : []),
    ...(health ? [{
      id: READER_HEALTH.id,
      text: normalizeReadingText([READER_HEALTH.title, health.heading, ...health.paragraphs, health.caution ?? '']),
    }] : []),
    { id: READER_REFERENCES, text: normalizeReadingText(article.sources.map(({ label }) => label)) },
  ];
  indexedSections.set(article.id, sections);
  return sections;
}

export function searchFieldReadings(
  query: string,
  category: ReadingCategory,
  bookmarkedIds?: readonly string[],
  season?: Season,
  topic?: ReadingTopic,
): ReadingSearchResult[] {
  const scoped = filterFieldReadings('', category, bookmarkedIds, season, topic);
  const words = readingWords(query);
  if (words.length === 0) return scoped.map((article) => ({ article }));

  const keywordMatches: ReadingSearchResult[] = [];
  const sectionMatches: ReadingSearchResult[] = [];
  for (const article of scoped) {
    const keywords = readingKeywords(article);
    const unmatchedWords = words.filter((word) => !keywords.includes(word));
    if (unmatchedWords.length === 0) {
      keywordMatches.push({ article });
      continue;
    }

    const match = indexReadingSections(article).find(({ text }) => unmatchedWords.every((word) => text.includes(word)));
    const section = match && findReadingSection(article, match.id);
    if (section) sectionMatches.push({ article, section });
  }
  return [...keywordMatches, ...sectionMatches];
}
