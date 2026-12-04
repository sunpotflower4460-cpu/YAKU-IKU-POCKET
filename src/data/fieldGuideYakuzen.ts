import type { FieldReading, GuideSource } from './fieldGuide';
import { gingerRhizome } from './fieldGuideBookReadings';
import { fieldGuideExpansionPhotos as plates } from './fieldGuideExpansionPhotos';
import { fieldGuideFoodPhotos as food } from './fieldGuideFoodPhotos';
import { fieldGuidePlantPhotos as plants } from './fieldGuidePlantPhotos';
import { fieldGuideStudyPhotos as photos } from './fieldGuideStudyPhotos';
import { foodHygiene } from './fieldGuideReferences';
import { fieldGuideShelfPhotos as shelf } from './fieldGuideShelfPhotos';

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
const lilyBulb: GuideSource = {
  label: '北海道 後志総合振興局 ｜ ゆり根の産地と下ごしらえ',
  url: 'https://www.shiribeshi.pref.hokkaido.lg.jp/ss/srk/kankou/kankou/166473.html',
};
const sesameNutrients: GuideSource = {
  label: '文部科学省 食品成分データベース ｜ いりごま',
  url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=5_05018_7',
};
const bitterMelonCuisine: GuideSource = {
  label: '農林水産省 ｜ 沖縄のゴーヤーチャンプルー',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/47_11_okinawa.html',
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
    relatedIds: ['yakuzen-five-flavors', 'yakuzen-four-natures', 'yakuzen-seasonal-table', 'meal-balance', 'ayurveda-overview'],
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
    relatedIds: ['winter-melon-soup', 'lily-bulb-rice', 'bitter-melon-tofu', 'yuzu-miso-daikon', 'yakuzen-start', 'ayurveda-ritucharya'],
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
  {
    id: 'yakuzen-four-natures',
    kind: 'culture',
    title: '温・熱・涼・寒、薬膳で食材を読むもう一つの言葉',
    summary: '味の分類に続いて「四気」を読みます。資料にある温かさの言葉と、器の温度を考えます。',
    opening: ['ショウガの香りがする汁は、冷めてもショウガの汁です。薬膳の資料に出てくる「温」も、ショウガなどの食材を選ぶときに使われてきた言葉です。'],
    searchTerms: ['四気', '四性', '五性', '食性', '温熱涼寒', '平性', '薬膳'],
    relatedIds: ['yakuzen-five-flavors', 'yakuzen-seasonal-table', 'ginger', 'ayurveda-six-tastes'],
    photo: gingerRhizome,
    sections: [
      { title: '資料には「平」という字も出てくる', paragraphs: ['中医学の食材分類では、温・熱・涼・寒の四気を使います。「平」を加えて五性とする資料もあります。どれも伝統の中で食材の性質を表してきた言葉です。'] },
      { title: '今夜の器には、何を足したいか', paragraphs: ['伝統の分類を読んだあとは、湯気があると香りが立つ、冷やすと口当たりが変わる、と台所で起きたことも紙の隣に書きます。材料を選ぶ昔の言葉と、自分が料理で確かめられることを並べておくと覚えやすくなります。'] },
    ],
    sources: [{ label: '鹿児島大学 ｜ 薬膳の食材の選び方と食性（PDF）', url: 'https://www3.kufm.kagoshima-u.ac.jp/ecdr/amitani_yakuzen.pdf#page=5' }, yakuzenTradition],
  },
  {
    id: 'sesame-two-colors',
    kind: 'culture',
    title: '白ごまと黒ごま、色を選ぶ日と香りを選ぶ日',
    summary: 'ごまの種の色と、炒る・する・練るという違い。袋の表示から、皿での使い方を考えます。',
    searchTerms: ['黒ごま', '白ごま', '胡麻', 'いりごま', 'すりごま', '練りごま', 'Sesamum indicum'],
    relatedIds: ['sesame-rice-porridge', 'yakuzen-five-flavors', 'meal-balance'],
    photo: shelf.blackSesame,
    comparison: {
      title: '小皿に少しずつ、ごまの粒を見比べる',
      introduction: '色の差と、つぶしたときに立つ香りを観察します。',
      photos: [
        { label: '黒ごま', detail: '黒い種皮が見える。米や豆腐にのせると粒の色がよく分かる。', photo: shelf.blackSesame },
        { label: '白ごま', detail: '淡い色の粒。すりごまや練りごまなど、加工の形も袋で見る。', photo: shelf.sesame },
      ],
    },
    sections: [
      { title: 'まず「いり」「すり」「練り」を読む', paragraphs: ['いりごまは粒の食感を残しやすく、すりごまは和え衣となじみます。練りごまはペースト状なので、汁やたれの全体に香りを広げたいときに使えます。色と加工の二つを袋の表で見て選びます。'] },
      { title: 'する前と、すった直後を比べる', paragraphs: ['使う分だけ小さなすり鉢に入れて、粒のままと香りを比べます。いつもの和えものに加えるときも、粒が残る程度と細かくしたときでは口当たりが変わります。'] },
    ],
    health: {
      basis: 'nutrition',
      heading: '香りを足す種実として、使う分量から見る',
      paragraphs: ['いりごまには脂質、食物繊維、カルシウムなどが含まれます。成分表は100 g当たりの値なので、薬味として皿に加えた少量で考えると、食事全体での位置づけが見えやすくなります。'],
      caution: 'ごまにアレルギーがある場合は、ごま油や市販のたれ・練りごまの原材料も確認してください。',
      sources: [sesameNutrients, { label: '消費者庁 ｜ 食物アレルギー表示', url: 'https://www.caa.go.jp/policies/policy/food_labeling/food_sanitation/allergy/index.html' }],
    },
    sources: [sesameNutrients, mealGuide],
  },
  {
    id: 'lily-bulb-food',
    kind: 'culture',
    title: 'ゆり根は、白い一片ずつを味わう',
    summary: '重なった鱗片を外すところから。北海道の産地と、加熱するとほくりとする冬の食材を知ります。',
    searchTerms: ['ゆり根', '百合根', 'ユリ根', '鱗片', 'りんけい', '茶碗蒸し', 'ようていゆり根'],
    relatedIds: ['lily-bulb-rice', 'yakuzen-seasonal-table', 'nagaimo-at-market'],
    photo: shelf.lilyBulbs,
    note: '料理には食用として販売されているゆり根を使います。',
    sections: [
      { title: '丸いかたまりの外側から、一片ずつ', paragraphs: ['売り場で手にする白いかたまりは、厚みのある鱗片（りんぺん）が重なった鱗茎です。おがくずで包まれたものは表面を洗ってから外側の一片ずつを分け、間に入った細かな汚れも水で流します。'] },
      { title: '薄い一片は、汁に入れる順番を考える', paragraphs: ['火が通るとやわらかく、口の中でふっと崩れます。汁や茶碗蒸しは、一片の大きさをそろえると食感がまとまりやすくなります。炊き込みごはんに使う日は、洗って外すところまで先に済ませておけます。'] },
    ],
    health: {
      basis: 'nutrition',
      heading: '食物繊維を含む冬の食材',
      paragraphs: ['ゆでたゆり根の食品成分表には、食物繊維などが掲載されています。主菜と合わせる小鉢や、いろいろな野菜を使う献立の一品として使えます。'],
      sources: [{ label: '文部科学省 ｜ ゆでたゆり根の食物繊維', url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06297_7&MODE=8' }, mealGuide],
    },
    sources: [lilyBulb, { label: '農林水産省 ｜ ようていゆり根', url: 'https://www.maff.go.jp/j/shokusan/gi_act/notice/pnApplication/0300_index.html' }],
  },
  {
    id: 'mung-beans-pantry',
    kind: 'culture',
    title: '緑豆、緑の小粒からもやしや春雨へ',
    summary: '乾いた豆の粒と、その豆から作られる食材。身近な製品の原材料を読みます。',
    searchTerms: ['緑豆', 'りょくとう', 'ムング豆', 'mung bean', 'Vigna radiata', 'もやし', '緑豆春雨'],
    relatedIds: ['yakuzen-dried-mushrooms', 'black-soybean-tea', 'meal-balance'],
    photo: shelf.mung,
    sections: [
      { title: '豆の袋と、もやしの袋を見比べる', paragraphs: ['緑豆は小さく緑色の種皮をもつ豆です。発芽したものは緑豆もやし、でんぷんを加工した製品には緑豆春雨があります。売り場では緑豆以外の原料の製品も並ぶため、商品名と一緒に原材料を開いて読みます。'] },
      { title: '乾いた豆を買うときは、使い方も一緒に', paragraphs: ['皮つきの丸い粒と、皮を外して割ったものでは、煮たときの形の残り方が変わります。乾燥豆を使う日は、商品ごとの浸水や加熱の案内を確認してから台所の時間を組み立てます。'] },
    ],
    sources: [{ label: '農林水産省 ｜ 日本で食される豆と用途（PDF）', url: 'https://www.maff.go.jp/j/pr/aff/1606/pdf/1606_06.pdf#page=1' }, foodHygiene],
  },
  {
    id: 'nagaimo-at-market',
    kind: 'culture',
    title: '長芋と丸い芋、やまのいもの並ぶ棚',
    summary: '長いナガイモと丸いツクネイモ。同じ売り場で形と粘りを料理につなげます。',
    searchTerms: ['長芋', 'ながいも', 'つくねいも', '加賀丸いも', '山芋', 'とろろ', 'Dioscorea polystachya'],
    relatedIds: ['japanese-yam-drug', 'lily-bulb-food', 'lotus-root-holes'],
    photo: shelf.nagaimo,
    note: '食用として販売されている芋を使います。原材料やアレルギーの確認も、商品ごとに行います。',
    sections: [
      { title: '名前の広がりは、形からたどれる', paragraphs: ['売り場のやまのいもには、細長いナガイモ、丸みのあるツクネイモなどが並びます。農林水産省の産地資料では、丸い加賀丸いもの粘りの強さも紹介されています。どの品種か見ながら、料理で欲しい食感を思い浮かべます。'] },
      { title: '切る、すりおろす、火を通す', paragraphs: ['切った芋の断面と、すりおろしたときの手触りは違います。汁に入れるなら厚みをそろえ、仕上がりが変わる前後を見ておくと、次の買いもののときにどの形を選ぶか考えやすくなります。'] },
    ],
    sources: [{ label: '農林水産省 ｜ やまのいもの品種特性の資料（PDF）', url: 'https://www.hinshu2.maff.go.jp/info/sinsakijun/kijun/1238.pdf#page=9' }, { label: '農林水産省 ｜ 加賀丸いもの形と粘り', url: 'https://www.maff.go.jp/j/shokusan/gi_act/register/0017/index.html' }],
  },
  {
    id: 'wood-ear-pantry',
    kind: 'culture',
    title: 'きくらげ、乾物のひだが水で広がる',
    summary: '小さく縮んだ乾物を戻すと、薄いひだが広がります。汁と炒めものに合う切り方も。',
    searchTerms: ['きくらげ', '木耳', '乾燥きくらげ', '黒きくらげ', '食物繊維', '戻し方'],
    relatedIds: ['yakuzen-dried-mushrooms', 'winter-melon-soup', 'yakuzen-seasonal-table'],
    photo: shelf.woodEar,
    note: '食用として販売されたきくらげを使い、戻し方と加熱の表示を確認します。',
    sections: [
      { title: '戻す前に、小皿に必要な分を出しておく', paragraphs: ['乾いたきくらげは縁が巻き、小さく見えます。商品表示のとおりに水で戻すと広がるので、買った袋に書かれた一回分を目安にして量を取り分けます。'] },
      { title: '汁なら細めに、炒めものなら少し大きく', paragraphs: ['戻したあと、かたいところがあれば取り除きます。細く切ると汁の中でほかの具と一緒にすくいやすく、大きめに切ると歯ごたえが残ります。戻した分は早めに加熱して使います。'] },
    ],
    health: {
      basis: 'nutrition',
      heading: '食物繊維を調べるときは、乾・ゆでを選び分ける',
      paragraphs: ['きくらげの食品成分表は、乾燥品とゆでたものを別の食品として載せています。食事で使った重さを調べるときは、水を含んだ状態に合う食品を選びます。'],
      sources: [{ label: '文部科学省 ｜ ゆでたきくらげの食物繊維', url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=8_08007_7&MODE=8' }],
    },
    sources: [{ label: '農林水産省 ｜ きくらげを含む食用きのこの図鑑', url: 'https://www.maff.go.jp/j/pr/aff/2110/spe1_02.html' }, foodHygiene],
  },
  {
    id: 'lily-bulb-rice',
    kind: 'recipe',
    title: 'ゆり根の白いひと片を、ごはんに炊き込む',
    summary: 'ゆり根の鱗片を米の上へ。炊き上がりにほくりとした白い片が残ります。',
    searchTerms: ['ゆり根ごはん', '炊き込みごはん', '百合根', '冬の献立', 'ゆり根', '薬膳'],
    relatedIds: ['lily-bulb-food', 'sesame-rice-porridge', 'yakuzen-seasonal-table'],
    photo: shelf.lilyBulbs,
    note: '食用として販売されているゆり根と米を使います。炊飯器の炊き込み時の上限を確認してください。',
    yield: '米1合分',
    ingredients: ['米 1合', 'ゆり根 60 g（洗って外した鱗片）', '水 炊飯器の1合の目盛りまで', '塩 ひとつまみ'],
    steps: [
      '米を洗って炊飯釜に入れ、水と塩を加える。ゆり根の表面を洗い、外側から一片ずつ外してすき間の汚れを流す。',
      '大きい鱗片は半分に切る。水加減をした米の上に広げ、炊飯器の案内に沿って炊く。',
      '炊き上がったら鱗片に火が通っていることを確かめ、底からそっと返して盛る。',
    ],
    tip: 'ゆり根の片を崩しすぎないよう、最後はしゃもじで米を持ち上げるように混ぜます。',
    sources: [lilyBulb, { label: '農林水産省 ｜ 季節の炊き込みごはんと水加減', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/culture/wagohan/articles/2111/spe3_02.html' }, foodHygiene],
  },
  {
    id: 'bitter-melon-tofu',
    kind: 'recipe',
    title: 'ゴーヤーと豆腐、うすい半月をさっと炒める',
    summary: '沖縄のゴーヤーチャンプルーに着想を得た二人分。苦みと豆腐の口当たりを覚えます。',
    searchTerms: ['ゴーヤー', 'ゴーヤ', '苦瓜', 'にがうり', '豆腐', 'チャンプルー', '夏の献立'],
    relatedIds: ['yakuzen-five-flavors', 'yakuzen-seasonal-table', 'winter-melon-soup'],
    photo: shelf.bitterMelon,
    note: '食用として販売されているゴーヤーと木綿豆腐を使います。豆腐には大豆が含まれます。',
    yield: '2人分',
    ingredients: ['ゴーヤー 1/2本（可食部約100 g）', '木綿豆腐 150 g', '植物油 小さじ2', 'しょうゆ 小さじ1', 'かつお節 少々（好みで）'],
    steps: [
      'ゴーヤーを洗って縦半分に切り、スプーンで種とわたを除いて薄い半月切りにする。豆腐は水気を拭き、食べやすくちぎる。',
      'フライパンで油を熱し、豆腐の両面を焼く。ゴーヤーを加え、しんなりするまで炒めて両方に火を通す。',
      '鍋肌からしょうゆを回し入れて混ぜ、器に盛る。好みでかつお節を添える。',
    ],
    tip: 'ゴーヤーを同じ厚みに切ると、炒めたときの歯ごたえがそろいます。',
    sources: [bitterMelonCuisine, foodHygiene],
  },
  {
    id: 'sesame-rice-porridge',
    kind: 'recipe',
    title: '黒ごまをすって、炊いた米の粥に散らす',
    summary: '炊いたごはんを水で煮て、湯気のあるうちにすりごまを。粒と香りを覚える小さな一椀。',
    searchTerms: ['黒ごま粥', '胡麻粥', 'おかゆ', 'ごはんから', 'すりたて', '朝ごはん', '薬膳'],
    relatedIds: ['sesame-two-colors', 'lily-bulb-rice', 'meal-balance'],
    photo: shelf.blackSesame,
    note: '食用として販売されているいりごまを使います。ごまにアレルギーがある場合は使用を避けてください。',
    yield: '1人分',
    ingredients: ['炊いたごはん 100 g', '水 220 mL', '黒いりごま 小さじ1', '塩 少々（好みで）'],
    steps: [
      '小鍋にごはんと水を入れて中火にかける。煮立ったら弱火にしてごはんをほぐす。',
      '焦げつかないようときどき混ぜ、全体が熱くなり米が好みのやわらかさになるまで煮る。',
      '黒ごまをすり、火を止めた粥に散らす。好みで塩を少量加える。',
    ],
    tip: '粒の食感も残したいときは、ごまを半分だけすって、残りは粒のまま仕上げに使います。',
    sources: [sesameNutrients, foodHygiene],
  },
];
