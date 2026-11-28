import type { ImageSourcePropType } from 'react-native';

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
  photo: GuidePhoto;
  note?: string;
  sources: GuideSource[];
};

export type FieldReading = ReadingBase & (
  | { kind: 'plant'; scientificName: string; sections: GuideSection[] }
  | { kind: 'recipe'; note: string; yield: string; ingredients: string[]; steps: string[] }
  | { kind: 'tip'; sections: GuideSection[]; next?: 'camera' | 'map' }
);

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
      { title: '葉と生薬の名前', paragraphs: ['葉は先のとがったハート形で、茎の左右に一枚ずつ交互につきます。薬用植物としての名前は「十薬（じゅうやく）」です。'] },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ ドクダミ', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003405.php' },
      wildPlantSafety,
    ],
  },
  {
    id: 'mugwort',
    kind: 'plant',
    title: 'ヨモギと草餅の話',
    scientificName: 'Artemisia princeps',
    summary: '深く切れ込む葉と、草餅に残る春の食文化。',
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
    id: 'shiso-onigiri',
    kind: 'recipe',
    title: '青じそと白ごまのおにぎり',
    summary: '市販の青じそと白ごまの香りを楽しむおにぎり。',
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
