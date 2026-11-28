import type { ImageSourcePropType } from 'react-native';
import { normalizeForSearch } from '../utils/kana';

export type GuideSource = { label: string; url: `https://${string}` };

type GuidePhoto = {
  source: ImageSourcePropType;
  description: string;
  credit?: { author: string; original: GuideSource; license: GuideSource };
};

type GuideSection = { title: string; paragraphs: string[] };

type ReadingBase = {
  id: string;
  title: string;
  summary: string;
  searchTerms?: string[];
  relatedIds?: string[];
  photo: GuidePhoto;
  note?: string;
  sources: GuideSource[];
};

export type FieldReading = ReadingBase & (
  | { kind: 'plant'; scientificName: string; sections: GuideSection[] }
  | { kind: 'recipe'; note: string; yield: string; ingredients: string[]; steps: string[] }
  | { kind: 'tip'; sections: GuideSection[]; next?: 'camera' | 'map' }
);

export type ReadingCategory = FieldReading['kind'] | 'all';

export const READING_CATEGORY_LABELS = {
  plant: '植物',
  recipe: '料理',
  tip: '観察の知恵',
} as const;

const ccBySa3: GuideSource = { label: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' };
const ccBySa4: GuideSource = { label: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };

const wildPlantSafety: GuideSource = {
  label: '厚生労働省 ｜ 有毒植物による食中毒',
  url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html',
};
const foodHygiene: GuideSource = {
  label: '農林水産省 ｜ 家庭での食中毒予防',
  url: 'https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/point.html',
};
const herbsInCooking: GuideSource = {
  label: '農林水産省 ｜ 香辛野菜とつまもの',
  url: 'https://www.maff.go.jp/j/pr/aff/2108/spe1_03.html',
};
const wildPlantNote = '写真と文章は観察の参考です。野外の植物の採取・飲食・薬用の判断には使わないでください。';
const illustration = '盛り付けイメージ（AI生成）';

export const FIELD_READINGS: readonly FieldReading[] = [
  {
    id: 'dokudami',
    kind: 'plant',
    title: 'ドクダミの白い十字',
    scientificName: 'Houttuynia cordata',
    summary: '白い花びらに見える4枚と、その中心に集まる小さな花を観察。',
    searchTerms: ['十薬', 'じゅうやく', 'ハート形'],
    relatedIds: ['observation-photos'],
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
    summary: '深く切れ込む葉と、草餅に残る春の食文化。',
    searchTerms: ['蓬', '草もち', 'くさもち'],
    photo: {
      source: require('../../assets/field-guide/mugwort.jpg'),
      description: '羽状に切れ込んだ葉が重なるヨモギ',
      credit: {
        author: 'Sphl',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Yomogi.jpg' },
        license: ccBySa3,
      },
    },
    note: wildPlantNote,
    sections: [
      { title: '葉の輪郭を観察する', paragraphs: ['葉には羽のように切れ込みが入り、茎に沿って交互につきます。葉の形だけで判断せず、葉が茎のどこから出ているかも記録しておくと、資料と見比べやすくなります。'] },
      { title: '草餅とひな節句', paragraphs: ['ヨモギを使う草餅は、栃木県ではひな節句に食べる習慣が伝わっています。同じ植物を、葉の形からも、地域の食文化からも知ることができます。'] },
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
    summary: '色や使われ方はさまざま。茎をはさんで向かい合う葉に注目。',
    searchTerms: ['紫蘇', 'シソ', '大葉', 'おおば'],
    relatedIds: ['shiso-onigiri'],
    photo: {
      source: require('../../assets/field-guide/shiso.jpg'),
      description: '茎とギザギザした緑色の葉が見える青じそ',
      credit: {
        author: 'ChrisRuvolo',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Shiso_detail.jpg' },
        license: { label: 'CC BY-SA 2.5', url: 'https://creativecommons.org/licenses/by-sa/2.5/' },
      },
    },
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
    summary: 'すっと伸びる葉と、地面近くにつく花穂の違いを知る。',
    searchTerms: ['茗荷', 'みょうがたけ', '花みょうが'],
    relatedIds: ['myoga-tofu'],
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
      { title: '「花みょうが」と「みょうがたけ」', paragraphs: ['一般に薬味として売られている「花みょうが」は花穂です。「みょうがたけ」は、光をあまり当てずに育てた若い芽を指します。'] },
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
    photo: { source: require('../../assets/field-guide/shiso-onigiri.jpg'), description: illustration },
    note: '青じそは、食用として販売されているものを使ってください。',
    yield: 'おにぎり2個分',
    ingredients: ['温かいごはん 240 g', '青じそ（大葉） 6枚', '白いりごま 小さじ2', '塩 少々'],
    steps: [
      '手と調理器具を洗う。青じそを流水で洗い、水気を拭く。4枚を細く刻み、2枚は包む用に残す。',
      'ごはんに刻んだ青じそ、白ごま、塩を加えて混ぜる。',
      '半分ずつラップで包んで軽く握り、青じそを1枚ずつ添えて、作ったら早めに食べる。',
    ],
    sources: [herbsInCooking, foodHygiene],
  },
  {
    id: 'myoga-tofu',
    kind: 'recipe',
    title: 'ミョウガとかつお節の冷ややっこ',
    summary: '市販のミョウガを細切りに。さっぱりした香りを冷たい豆腐に。',
    searchTerms: ['冷奴', '豆腐', 'とうふ', '茗荷'],
    relatedIds: ['myoga'],
    photo: { source: require('../../assets/field-guide/myoga-tofu.jpg'), description: illustration },
    note: 'ミョウガは、食用として販売されている花みょうがを使ってください。',
    yield: '2人分',
    ingredients: ['絹ごし豆腐 300 g', 'ミョウガ 2個', 'かつお節 ひとつまみ', 'しょうゆ 小さじ2'],
    steps: [
      '手と調理器具を洗う。ミョウガを流水で洗って水気を切り、縦に細く切る。',
      '冷やしておいた豆腐の水を切り、2等分して器に盛る。',
      'ミョウガとかつお節をのせ、食べる直前にしょうゆをかける。',
    ],
    sources: [herbsInCooking, foodHygiene],
  },
  {
    id: 'observation-photos',
    kind: 'tip',
    title: '全体・葉・花の3つの視点',
    summary: '1枚で迷ったら、同じ株を別の距離と角度から。',
    searchTerms: ['カメラ', '写真', '撮り方', '撮影', 'ピント'],
    relatedIds: ['dokudami', 'read-the-habitat'],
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
    relatedIds: ['susuki', 'yoshi'],
    photo: {
      source: require('../../assets/field-guide/waterside.jpg'),
      description: '水元公園で水辺の植物と奥に広がる水面を写した風景',
      credit: {
        author: '江戸村のとくぞう',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Mizumoto_Park-1.jpg' },
        license: ccBySa4,
      },
    },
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

export function getFieldReading(id: string | undefined): FieldReading | undefined {
  return FIELD_READINGS.find((article) => article.id === id);
}

export function filterFieldReadings(
  query: string,
  category: ReadingCategory,
  bookmarkedIds?: readonly string[],
): FieldReading[] {
  const words = normalizeForSearch(query.normalize('NFKC')).trim().split(/\s+/).filter(Boolean);

  return FIELD_READINGS.filter((article) => {
    if (category !== 'all' && article.kind !== category) return false;
    if (bookmarkedIds && !bookmarkedIds.includes(article.id)) return false;
    const searchable = [
      article.title,
      article.summary,
      article.kind === 'plant' ? article.scientificName : '',
      READING_CATEGORY_LABELS[article.kind],
      ...(article.searchTerms ?? []),
    ].join(' ');
    const normalized = normalizeForSearch(searchable.normalize('NFKC'));
    return words.every((word) => normalized.includes(word));
  });
}
