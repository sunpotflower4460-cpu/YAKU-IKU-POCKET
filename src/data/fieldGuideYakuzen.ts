import type { FieldReading, GuideSource } from './fieldGuide';
import { gingerRhizome } from './fieldGuideBookReadings';
import { fieldGuideExpansionPhotos as plates } from './fieldGuideExpansionPhotos';
import { fieldGuideFoodPhotos as food } from './fieldGuideFoodPhotos';
import { fieldGuidePlantPhotos as plants } from './fieldGuidePlantPhotos';
import { fieldGuideStudyPhotos as photos } from './fieldGuideStudyPhotos';
import { foodHygiene } from './fieldGuideReferences';

const yakuzenTradition: GuideSource = {
  label: '日本調理科学会誌 ｜ 薬膳の食材・季節・調理法',
  url: 'https://www.jstage.jst.go.jp/article/cookeryscience/56/4/56_184/_article/-char/ja/',
};
const fiveTastes: GuideSource = {
  label: '鹿児島大学 ｜ 薬膳の食材選びと五味（PDF）',
  url: 'https://www3.kufm.kagoshima-u.ac.jp/ecdr/amitani_yakuzen.pdf#page=4',
};
const mealGuide: GuideSource = {
  label: '農林水産省 ｜ 食事バランスガイドの料理区分',
  url: 'https://www.maff.go.jp/j/syokuiku/kenzensyokuseikatsu/about_b_guide.html',
};
const winterMelon: GuideSource = {
  label: '農林水産省 ｜ 愛知のとうがん汁と冬瓜の旬',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/toganjiru_aichi.html',
};

export const FIELD_GUIDE_YAKUZEN_READINGS: readonly FieldReading[] = [
  {
    id: 'yakuzen-start',
    kind: 'culture',
    title: '薬膳の入口は、季節の食材といつもの皿',
    summary: '中医学から生まれた食事の考え方。季節、味、調理の仕方を一つの献立で見てみます。',
    opening: [
      '今日は何の野菜が手に入ったか。生で食べたいか、煮て香りを立てたいか。薬膳の読みものは、そうした普段の台所の問いから開けます。',
    ],
    searchTerms: ['薬膳', 'やくぜん', '中医学', '食養生', '薬膳料理', '献立', '入門', '組み合わせ'],
    relatedIds: ['yakuzen-five-flavors', 'yakuzen-seasonal-table', 'meal-balance', 'ayurveda-overview'],
    photo: plates.meal,
    note: '伝統の食事の考え方を紹介します。料理では食用として販売されている食材を使います。',
    sections: [
      { title: '中医学の資料で「食養生」を読む', paragraphs: ['薬膳は、中国で育まれた中医学の考え方を取り入れた食事です。資料では季節やその人の暮らしを考え、食材の性質や味、組み合わせに目を向けます。まず「何が旬か」「何と合わせるか」の二つから読むと、身近な食材を思い浮かべやすくなります。'] },
      { title: 'ふだんの一食で考えてみる', paragraphs: ['温かいごはん、豆腐や魚のおかず、季節の野菜。そこにユズの皮やショウガの香りを少し足すと、何をどんな場面で使ったかが分かりやすくなります。写真の朝食のように、食材一つと同じくらい、皿の組み合わせも手がかりです。'] },
      { title: '資料を開いたら、食材の形まで見る', paragraphs: ['同じ名前でも、生の果実、乾燥品、薬として調製したものでは扱いが違います。記事を読み進めるときは、元の植物と、実際に使う形や部位を合わせて覚えていきます。'] },
    ],
    sources: [yakuzenTradition, mealGuide],
  },
  {
    id: 'yakuzen-five-flavors',
    kind: 'culture',
    title: '酸・苦・甘・辛・鹹。薬膳の五味を舌から知る',
    summary: '薬膳に出てくる五つの味。ユズの酸味やショウガの辛みから、意味と使いどころを考えます。',
    opening: ['温かい汁の湯気にはショウガ。小鉢に絞ったユズは、口に入れる前から酸味を思わせます。材料の名前から、いちばん先に感じた味へ。'],
    searchTerms: ['五味', 'ごみ', '酸味', '苦味', '甘味', '辛味', '鹹味', 'かんみ', '薬膳', '味覚'],
    relatedIds: ['yakuzen-start', 'yuzu-daikon', 'ginger', 'ayurveda-six-tastes'],
    photo: plants.yuzu,
    comparison: {
      title: '酸味を足すユズ、辛みと香りを添えるショウガ',
      introduction: '料理に入れるときの役割と、口に残る味を手がかりにします。',
      photos: [
        { label: 'ユズ', detail: '果汁の酸味と、皮から立つ香り。どの部分を使うかで皿の印象が変わります。', photo: plants.yuzu },
        { label: 'ショウガ', detail: '香りと辛みのある根茎。汁や薬味など、加えるタイミングにも違いがあります。', photo: gingerRhizome },
      ],
    },
    sections: [
      { title: '読めると身近になる五つの文字', paragraphs: ['薬膳の資料には、酸（すっぱい）、苦（にがい）、甘（あまい）、辛（からい）、鹹（塩からい）という五つの味が登場します。資料では舌で感じる味に加え、食材の性質を説明する言葉としても用いられます。'] },
      { title: '一皿に、どんな味を足したか', paragraphs: ['作った皿を食べながら、先に感じた味と、あとに残った香りを言い分けます。例えば柚子大根なら、果汁の酸味と皮の香り。薬膳の言葉を手がかりに、自分が選んだ材料の働きを料理の中で覚えられます。'] },
    ],
    sources: [fiveTastes, yakuzenTradition],
  },
  {
    id: 'yakuzen-seasonal-table',
    kind: 'culture',
    title: '暑い日は冬瓜、寒い日の大根。季節と献立',
    summary: '薬膳の「五季」にふれ、地元の売り場に並ぶ野菜から汁ものや副菜を考えます。',
    searchTerms: ['薬膳', '季節', '旬', '五季', '長夏', '梅雨', '冬瓜', '大根', '献立'],
    relatedIds: ['winter-melon-soup', 'yuzu-miso-daikon', 'yakuzen-start', 'ayurveda-ritucharya'],
    photo: food.furofukiDaikon,
    sections: [
      { title: '資料では「長夏」という言葉にも出会う', paragraphs: ['薬膳の季節の読み方には、春、夏、秋、冬に「長夏」を加えるものがあります。四季の呼び名と並べながら、雨や湿気が多い時期にも暮らしや食事を見直してきたことを知る入り口になります。'] },
      { title: '暦を開いたら、売り場の野菜も見る', paragraphs: ['夏でも冬の字がつく冬瓜が並びます。煮ると透き通り、だしの味がなじみます。寒い時期に大根を選ぶなら、温かく煮て柚子味噌を少し添える方法も。今いる土地で手に入る材料を起点にして、一皿を考えます。'] },
    ],
    sources: [yakuzenTradition, winterMelon, { label: '農林水産省 ｜ 秋冬の柚子味噌', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/41_28_okayama.html' }],
  },
  {
    id: 'jujube-and-goji',
    kind: 'culture',
    title: 'なつめとクコ、乾物の棚の二つの赤い実',
    summary: 'ナツメの果実と小粒のクコ。植物の名前と、料理用の乾燥品の表示を見比べます。',
    searchTerms: ['なつめ', 'ナツメ', '大棗', 'タイソウ', 'クコ', '枸杞', 'ゴジベリー', '薬膳', '乾物', 'Ziziphus jujuba'],
    relatedIds: ['wolfberry-fruit', 'adlay-grain', 'yakuzen-seasonal-table', 'yakuzen-dried-mushrooms'],
    photo: photos.jujube,
    comparison: {
      title: 'ナツメの果実と、乾燥したクコ',
      introduction: '同じ赤い実でも、元の植物、粒の大きさ、料理に使う形が違います。',
      photos: [
        { label: 'ナツメの果実', detail: 'ひとつの実が大きく、中に硬い核があります。写真は枝から収穫した果実です。', photo: photos.jujube },
        { label: 'クコの乾燥果実', detail: '細長い小粒。袋の原材料を読んで、何の果実を使っているか確認できます。', photo: plates.wolfberryDried },
      ],
    },
    note: '料理には食用として販売されている乾物を使い、硬い種は取り除いてください。',
    sections: [
      { title: '大棗と枸杞子、資料の名前をほどく', paragraphs: ['資料で「大棗（たいそう）」はナツメの果実を使う生薬です。「枸杞子（くこし）」はクコの果実を使います。売り場では乾燥した果実も見かけるので、袋の用途と植物の名前を合わせて読みます。'] },
      { title: '乾物は、いつ加えるかを覚える', paragraphs: ['なつめのように大きいものと、小さいクコでは、料理に入れたときの食感が違います。使うときは商品が示す戻し方に沿って、一皿のどんな位置に置くと味や姿がよく分かるか考えます。'] },
    ],
    sources: [
      { label: '医薬基盤・健康・栄養研究所 ｜ ナツメと大棗', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=84&lang=ja' },
      { label: '医薬基盤・健康・栄養研究所 ｜ クコの果実を使う枸杞子', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=61&lang=ja' },
    ],
  },
  {
    id: 'yakuzen-dried-mushrooms',
    kind: 'culture',
    title: '干ししいたけは、傘と戻し汁に出番がある',
    summary: '乾物を水で戻したあとの、食感とうま味。汁ものの材料を選ぶときの小さな知恵。',
    searchTerms: ['干ししいたけ', '干し椎茸', 'しいたけ', '乾物', 'うま味', '戻し汁', 'だし', '薬膳'],
    relatedIds: ['winter-melon-soup', 'yakuzen-start', 'jujube-and-goji', 'meal-balance'],
    photo: photos.shiitake,
    note: '食用として販売されたしいたけを使い、戻し汁は加熱する料理に使ってください。',
    sections: [
      { title: '棚から出したら、傘の厚さを見る', paragraphs: ['厚いものと薄いものでは、水を含む速さが違います。乾物の袋の案内を確認し、戻すときは冷蔵庫で。軸を外すと切るときの手間が減り、傘を食べやすい大きさに整えられます。'] },
      { title: '香りが移った水も、汁ものの材料に', paragraphs: ['戻し汁は、こしてから煮ものや汁ものに使います。神奈川のけんちん汁の資料でも、干ししいたけは具とだしの両方に関わります。使った乾物と戻し方を覚えておくと、好みの味を作りやすくなります。'] },
    ],
    sources: [
      { label: '農林水産省 ｜ 乾しいたけの戻し方と戻し汁の活用', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/culture/wagohan/articles/2203/spe7_02.html' },
      { label: '農林水産省 ｜ 神奈川のけんちん汁', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/35_1_kanagawa.html' },
    ],
  },
  {
    id: 'winter-melon-soup',
    kind: 'recipe',
    title: '冬瓜としいたけの澄んだ汁',
    summary: '夏が旬の冬瓜を、小さな角切りに。しいたけとだしで、すっと箸が入るまで煮ます。',
    opening: ['冬の字がつく冬瓜は夏が旬の野菜です。愛知のとうがん汁を入口に、台所で作りやすい二人分の澄んだ汁にします。'],
    searchTerms: ['冬瓜', 'とうがん', '冬がん', '薬膳', '夏の野菜', '汁もの', '旬', 'しいたけ'],
    relatedIds: ['yakuzen-seasonal-table', 'yakuzen-dried-mushrooms', 'mitsuba-egg-soup'],
    photo: photos.winterMelon,
    note: '食用として販売されている冬瓜としいたけを使ってください。だしや調味料の原材料は、アレルギーがある方に出す前に確認します。',
    yield: '2人分',
    ingredients: ['冬瓜 250 g（皮と種を除いた重さ）', '生しいたけ 2枚', 'だし 400 mL', 'しょうゆ 小さじ1', '塩 少々'],
    steps: [
      '手と調理器具を洗う。冬瓜を洗い、皮と種を除いて約2 cm角に切る。しいたけは石づきを切り、薄切りにする。',
      'だしを煮立てて冬瓜としいたけを入れ、弱めの中火で煮る。冬瓜が透き通り、中心まですっと箸が入ることを確かめる。',
      'しょうゆを加えて味を見てから、好みで少量の塩を加える。器に盛り、温かいうちにいただく。',
    ],
    tip: '冬瓜の大きさをそろえると火の通り方が近づきます。時間は大きさや鍋で変わるので、中心のやわらかさを目安にします。',
    sources: [winterMelon, foodHygiene],
  },
];
