import type { FieldReading, GuidePhoto, GuideSource } from './fieldGuide';
import { ccBySa3, ccBySa4, foodHygiene, recipeIllustration, watersidePhoto, wildPlantNote, wildPlantSafety } from './fieldGuideReferences';

const ccBy2: GuideSource = { label: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' };
const publicDomain: GuideSource = { label: 'パブリックドメイン', url: 'https://commons.wikimedia.org/wiki/Template:PD-self' };

const photos = {
  dandelion: {
    source: require('../../assets/field-guide/dandelion.jpg'),
    description: '黄色い小花が集まって咲くセイヨウタンポポを上から撮影',
    credit: {
      author: 'Furu Maru',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Taraxacum_Officinale.jpg' },
      license: ccBySa3,
    },
  },
  horsetail: {
    source: require('../../assets/field-guide/horsetail.jpg'),
    description: '地面から伸びた茶色いつくし。先端に胞子をつくる穂が見える',
    credit: {
      author: 'Kropsoq',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Equisetum_arvense.jpg' },
      license: ccBySa3,
    },
  },
  horsetailGreen: {
    source: require('../../assets/field-guide/horsetail-green.jpg'),
    description: '緑のスギナの栄養茎。節から細い枝が広がる',
    resizeMode: 'contain',
    credit: {
      author: 'AnRo0002',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:20130608Equisetum_arvense.jpg' },
      license: { label: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    },
  },
  plantain: {
    source: require('../../assets/field-guide/plantain-leaf.jpg'),
    description: 'オオバコの葉。つけ根から先に向かう太い葉脈が見える',
    credit: {
      author: 'Kinori',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Leaf_of_Plantago_asiatica.jpg' },
      license: publicDomain,
    },
  },
  plantainFlower: {
    source: require('../../assets/field-guide/plantain.jpg'),
    description: 'オオバコの細長い穂についた小さな花',
    resizeMode: 'contain',
    credit: {
      author: 'Kinori',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Flowers_of_Plantago_asiatica.jpg' },
      license: publicDomain,
    },
  },
  geranium: {
    source: require('../../assets/field-guide/geranium.jpg'),
    description: '紅紫色のゲンノショウコ。5枚の花びらと中心部が見える',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Geranium_thunbergii_(flower).JPG' },
      license: ccBySa4,
    },
  },
  kudzu: {
    source: require('../../assets/field-guide/kudzu.jpg'),
    description: 'クズの葉の間から、赤紫色の花がまとまって伸びている',
    credit: {
      author: 'あおもりくま',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Pueraria_montana_var_lobata_kudzu_Flower20170827_IMG_1664.jpg' },
      license: ccBySa4,
    },
  },
  camellia: {
    source: require('../../assets/field-guide/camellia.jpg'),
    description: 'つやのある緑の葉の間に、赤いヤブツバキの花が開いている',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Camellia_japonica_(flower).jpg' },
      license: ccBySa4,
    },
  },
  porridge: {
    source: require('../../assets/field-guide/nanakusa.jpg'),
    description: '刻んだ緑の葉が入った七草がゆ',
    credit: {
      author: 'Blue Lotus',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Nanakusa_gayu_on_Nanakusa_no_sekku.jpg' },
      license: ccBy2,
    },
  },
  daffodil: {
    source: require('../../assets/field-guide/daffodil.jpg'),
    description: '細長い葉と白い花をつけたスイセン。観賞用植物の観察例',
    credit: {
      author: 'そらみみ',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Flowers_of_Narcissus_tazetta_20200115.jpg' },
      license: ccBySa4,
    },
  },
  rosette: {
    source: require('../../assets/field-guide/rosette.jpg'),
    description: '地面近くで葉が広がるナズナのロゼット',
    credit: {
      author: 'Stefan.lefnaer',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Capsella_bursa-pastoris_sl9.jpg' },
      license: ccBySa4,
    },
  },
} satisfies Record<string, GuidePhoto>;

const kudzuTradition: GuideSource = {
  label: '農林水産省 ｜ 吉野本葛と葛餅',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/yosino_honkuzu.html',
};
const geraniumProfile: GuideSource = {
  label: '熊本大学薬学部薬用植物園 ｜ ゲンノショウコ',
  url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003488.php',
};
const winterLeaves: GuideSource = {
  label: '岡山理科大学 ｜ ロゼット葉',
  url: 'https://www1.ous.ac.jp/garden/hada/ecologicaldic/r/rozetto/rosette.htm',
};
const seasons: GuideSource = {
  label: '気象庁 ｜ 生物季節観測の考え方',
  url: 'https://www.data.jma.go.jp/sakura/data/faq.html',
};

export const FIELD_GUIDE_CHAPTERS: readonly FieldReading[] = [
  {
    id: 'dandelion',
    kind: 'plant',
    title: 'タンポポは花の横からも',
    scientificName: 'Taraxacum officinale',
    summary: '黄色い花を横から見ると、緑の部分にもう一つの観察の手がかりがあります。',
    searchTerms: ['セイヨウタンポポ', '蒲公英', '総苞', '綿毛', 'カントウタンポポ'],
    relatedIds: ['winter-rosettes', 'observation-photos'],
    photo: photos.dandelion,
    note: wildPlantNote,
    observation: {
      timing: '春に花。咲く時期には幅がある',
      habitat: '日当たりのよい草地や道ばた',
      feature: '花のつけ根の緑の部分と、地面に沿って広がる葉',
      environment: 'grass',
    },
    sections: [
      { title: '一つの花に見える集まり', paragraphs: ['黄色い部分には、細い花びらのように見える小さな花がたくさん集まっています。花の正面を近くから撮ると、中心と縁の小花を見比べられます。'] },
      { title: '横から見える総苞', paragraphs: ['花の集まりの下を包む緑の部分は総苞（そうほう）と呼ばれます。セイヨウタンポポでは外側の片が外へ反り返る傾向があります。カントウタンポポなどとの比較では総苞片の形も見ます。交雑した株もあるため、観察記録には見えた特徴をそのまま残しましょう。'] },
      { title: '花の後には綿毛', paragraphs: ['白い綿毛は、果実について風で運ばれる部分です。同じ草地を別の日に通ったら、花、まだ閉じている姿、綿毛のどれが目立つかを見比べてみましょう。'] },
    ],
    sources: [
      { label: '農研機構 ｜ セイヨウタンポポ', url: 'https://www.naro.go.jp/laboratory/nilgs/weedlist/w0100/w0110/066482.html' },
      { label: '国立科学博物館 ｜ タンポポと交雑', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/spring/01_tanpopo.html' },
      { label: '森林総合研究所 多摩森林科学園 ｜ カントウタンポポ', url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/kantotanpopo.html' },
    ],
  },
  {
    id: 'horsetail',
    kind: 'plant',
    title: 'つくしとスギナは同じ植物',
    scientificName: 'Equisetum arvense',
    summary: '早春の茶色いつくしと、後から伸びる緑のスギナ。二つの姿に役割があります。',
    searchTerms: ['ツクシ', '土筆', '杉菜', '胞子茎', '栄養茎'],
    relatedIds: ['field-journal', 'read-the-habitat'],
    photo: photos.horsetail,
    note: wildPlantNote,
    observation: {
      timing: '早春は茶色い胞子茎。その後に緑の栄養茎',
      habitat: '日当たりのよい道ばたや草地',
      feature: 'つくし先端の穂と、緑の茎の節から広がる枝',
      environment: 'grass',
    },
    sections: [
      { title: 'つくしの先の穂', paragraphs: ['つくしはスギナの胞子茎（ほうしけい）です。先端の穂に胞子をつくる器官があります。芽が低いので、園路からスマートフォンを少し下げて写すと、先端と茎が一緒に見えます。'] },
      {
        title: '後から現れる緑の姿',
        paragraphs: ['緑色の栄養茎（えいようけい）は、茎にいくつもの節があり、節を囲むように細い枝を伸ばします。胞子をつくる茎と、緑で光合成をする茎とで見た目が大きく異なります。'],
        photo: photos.horsetailGreen,
      },
      { title: '同じ場所で季節を追う', paragraphs: ['つくしが見えた時期と、緑の茎が広がった時期を別々に記録してみましょう。一度の写真では分からなかった変化を、後で並べて観察できます。'] },
    ],
    sources: [
      { label: '農研機構 ｜ スギナの二つの茎', url: 'https://www.naro.go.jp/laboratory/tarc/weed/oybeanweeds/025494.html' },
      { label: '国立科学博物館 ｜ スギナ', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/spring/36_sugina.html' },
    ],
  },
  {
    id: 'plantain',
    kind: 'plant',
    title: 'オオバコの葉脈と小さな花',
    scientificName: 'Plantago asiatica',
    summary: '広い葉に入った何本もの筋と、足元から伸びる細い花穂を見ます。',
    searchTerms: ['車前草', 'しゃぜんそう', '葉脈', 'ロゼット'],
    relatedIds: ['winter-rosettes', 'botanical-drug-names'],
    photo: photos.plantain,
    note: wildPlantNote,
    observation: {
      timing: '春から秋に細い花穂',
      habitat: '道ばたや草地の足元',
      feature: '根元から広がる幅のある葉と、目立つ太い葉脈',
      environment: 'grass',
    },
    sections: [
      { title: '地面に近い葉の筋', paragraphs: ['オオバコの卵形の葉は、株の根元から円を描くように広がります。葉のつけ根から先へ向かう太い筋が何本も見えるので、真上からの写真に残しておきましょう。'] },
      {
        title: '花穂は下から順に',
        paragraphs: ['葉の中心の近くから細い花茎が伸び、先に小さな花がまとまってつきます。穂の花は下から順に開きます。穂を拡大すると高さによって姿が異なることがあります。'],
        photo: photos.plantainFlower,
      },
      { title: '車前草の名前', paragraphs: ['車前草（しゃぜんそう）という呼び名があります。車輪の跡にも見られることにちなむとされ、足元で出会ってきた植物の一つです。'] },
    ],
    sources: [
      { label: '東邦大学薬学部付属薬用植物園 ｜ オオバコ', url: 'https://www.lab.toho-u.ac.jp/phar/yakusou/oobako.html' },
      { label: '医薬基盤・健康・栄養研究所 ｜ オオバコの形態', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_plant_data.cgi?id=41&lang=ja' },
    ],
  },
  {
    id: 'geranium',
    kind: 'plant',
    title: 'ゲンノショウコの花と実',
    scientificName: 'Geranium thunbergii',
    summary: '淡い色から紅紫の小さな花。熟した実には種を飛ばすしくみがあります。',
    searchTerms: ['現の証拠', 'ミコシグサ', '神輿草', 'フウロソウ', '種子'],
    relatedIds: ['botanical-drug-names', 'field-journal'],
    photo: photos.geranium,
    note: wildPlantNote,
    observation: {
      timing: '夏から秋に花。花の時期を過ぎると結実',
      habitat: '山野の草地や道ばた',
      feature: '切れ込みのある葉、5枚の花びら、細長い実',
      environment: 'grass',
    },
    sections: [
      { title: '花色に幅がある', paragraphs: ['ゲンノショウコはフウロソウ科の多年草です。花の色は紅紫色、淡い紅色、白色などがあります。色だけで候補を決めず、葉の切れ込みや花のつき方も一緒に観察しましょう。'] },
      { title: '実が熟すと種が飛ぶ', paragraphs: ['花の後にできる細長い実には、熟すと種を飛ばすしくみがあります。ミコシグサという別名もあります。花の写真と、自然に結実した姿の写真を並べると、咲いている間だけでは分からない姿を知ることができます。'] },
      { title: '薬草としての名前を読む', paragraphs: ['「現の証拠」という表記は、薬草として親しまれてきた歴史を伝えます。植物園の名札では和名と学名を一緒に確認すると、同じような花の資料を探す手がかりになります。'] },
    ],
    sources: [geraniumProfile, wildPlantSafety],
  },
  {
    id: 'kudzu',
    kind: 'plant',
    title: 'クズのつると秋の花',
    scientificName: 'Pueraria montana var. lobata',
    summary: '林の縁で伸びるつると、赤紫色の花。根のでんぷんは葛粉にもなります。',
    searchTerms: ['葛', '秋の七草', '葛粉', 'Pueraria lobata', 'つる植物'],
    relatedIds: ['kuzu-food-culture', 'kuzu-mochi'],
    photo: photos.kudzu,
    note: wildPlantNote,
    observation: {
      timing: '夏の終わりから秋に花',
      habitat: '日の当たる林の縁、道ばたのやぶ',
      feature: '3枚の小葉でできた葉、伸びるつる、赤紫色の花のまとまり',
      environment: 'woodland',
    },
    sections: [
      { title: '3枚が一組の葉', paragraphs: ['つるから出た一本の葉柄の先に、3枚の小葉（しょうよう）が一組でつきます。周囲の木などに伸びたつるを、まず数歩引いて眺め、どの向きに広がっているか見てみましょう。'] },
      { title: 'マメ科らしい花', paragraphs: ['クズは秋の七草の一つです。園路から撮った写真を拡大すると、赤紫色の花が一つずつ並ぶ様子や、マメ科に多いチョウのような花の形が見えます。'] },
      { title: '葛粉と呼び名', paragraphs: ['奈良の吉野本葛は、クズの根に含まれるでんぷんを生かした伝統食材です。資料では学名を Pueraria lobata と記すこともあります。資料を探すときは、二つの名前を知っておくと便利です。'] },
    ],
    sources: [
      { label: '国立科学博物館 ｜ クズ', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/12_kuzu.html' },
      { label: 'キュー王立植物園 ｜ クズの学名（英語）', url: 'https://powo.science.kew.org/taxon/967441-1' },
      kudzuTradition,
    ],
  },
  {
    id: 'camellia',
    kind: 'plant',
    title: '冬の林に咲くヤブツバキ',
    scientificName: 'Camellia japonica',
    summary: 'つやのある葉と赤い花。咲いた花だけでなく、足元に落ちた花にも目を向けます。',
    searchTerms: ['椿', 'ツバキ', '常緑', '冬の花', '落ち椿'],
    relatedIds: ['winter-rosettes', 'field-journal'],
    photo: photos.camellia,
    note: wildPlantNote,
    observation: {
      timing: '冬から春に花。暖かい地域では早く咲くことも',
      habitat: '常緑樹のある林や林の縁',
      feature: 'つやのある葉、赤い花、形を保って落ちた花',
      environment: 'woodland',
    },
    sections: [
      { title: '葉が残る木を見つける', paragraphs: ['ヤブツバキは常緑の木です。冬に花を探すときは、明るい園路から葉のつやと花の色に目を向けましょう。木全体の写真があると、花がどの高さにつくかも分かります。'] },
      { title: '落ちた花に残る形', paragraphs: ['花びらの基部と雄しべの一部がつながっているので、花が終わると形を保ったまま落ちることがあります。枝から落とさず、自然に落ちた花と木の花を見比べてみましょう。'] },
      { title: '冬から春への目印', paragraphs: ['同じ木で、つぼみ、開いた花、落ちた花のうち何が見えたかを記録すると、次に訪れたときに変化を追えます。'] },
    ],
    sources: [
      { label: '森林総合研究所 四国支所 ｜ ヤブツバキ', url: 'https://www.ffpri.go.jp/skk/kenkyushokai/sikokudoshokubutu/yabutubaki.html' },
      { label: '国立科学博物館 ｜ 冬の野の花・ヤブツバキ', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/winter/02_yabutubaki.html' },
    ],
  },
  {
    id: 'yomogi-shiratama',
    kind: 'recipe',
    title: '市販のよもぎ粉で白玉',
    summary: '食用のよもぎ粉を白玉粉に混ぜ、きな粉を添えた小さなおやつ。',
    searchTerms: ['ヨモギ', '蓬', '白玉団子', 'きなこ', 'きな粉', '和菓子'],
    relatedIds: ['mugwort'],
    photo: { source: require('../../assets/field-guide/yomogi-shiratama.jpg'), description: recipeIllustration },
    note: 'よもぎ粉は食用として販売されている粉末を使ってください。白玉粉の袋にある加熱時間も確認しましょう。',
    yield: '2人分',
    ingredients: ['白玉粉 100 g', '食用よもぎ粉 2 g', '水 90 ml程度', 'きな粉 大さじ2', '砂糖 大さじ1'],
    steps: [
      '白玉粉とよもぎ粉を混ぜ、水を少しずつ加えてこねる。まとまったら小さく分け、丸めて少し平らにする。',
      '沸騰した湯に入れ、浮かんでから白玉粉の袋に記載の時間を目安に加熱する。冷水で冷やして水気を切る。',
      'きな粉と砂糖を混ぜ、白玉を器に盛ってからかける。',
    ],
    tip: '水は一度に加えず、生地のまとまりを見て調整します。食べるときは一口ずつ、よくかみましょう。',
    sources: [
      { label: '火乃国食品工業 ｜ 白玉粉の調理例（PDF）', url: 'https://hi-kokufun.com/uploads/2022/01/siratama_2026.pdf' },
      foodHygiene,
    ],
  },
  {
    id: 'kuzu-mochi',
    kind: 'recipe',
    title: '本葛粉ときな粉の葛もち',
    summary: '食用の本葛粉に水と砂糖を合わせ、透明感のある葛もちに。',
    searchTerms: ['くず餅', '葛餅', 'くずもち', 'きなこ', '和菓子', '吉野葛'],
    relatedIds: ['kuzu-food-culture', 'kudzu'],
    photo: { source: require('../../assets/field-guide/kuzu-mochi.jpg'), description: recipeIllustration },
    note: '食用として販売されている本葛粉を使ってください。加熱中に粘りが強くなるので、火を弱めて混ぜましょう。',
    yield: '2人分',
    ingredients: ['本葛粉 40 g', '水 200 ml', '砂糖 25 g', 'きな粉 大さじ2'],
    steps: [
      '鍋で本葛粉と砂糖を水に溶かす。粉のかたまりがなくなってから火にかける。',
      '鍋底から混ぜ続け、粘りが出たら火を弱める。全体がつやのある半透明になり、白い部分が見えなくなるまで練る。',
      '水でぬらした容器に広げ、粗熱を取って冷蔵庫で冷やす。食べやすい大きさに切って、きな粉をかける。',
    ],
    tip: '水で溶いた葛粉は沈みやすいので、火にかける直前にも底から混ぜます。',
    sources: [
      { label: '農林水産省 ｜ 奈良県の葛餅', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/kuzu_mochi_nara.html' },
      foodHygiene,
    ],
  },
  {
    id: 'nanakusa-porridge',
    kind: 'culture',
    title: '七草がゆと「ほとけのざ」',
    summary: '正月に食べる七草がゆ。古くからの名前と植物図鑑の名前に違いがあります。',
    searchTerms: ['春の七草', '七草粥', '人日', '正月', 'ホトケノザ', 'コオニタビラコ', 'すずな', 'すずしろ'],
    relatedIds: ['wild-lookalikes', 'winter-rosettes'],
    photo: photos.porridge,
    note: '七草がゆを作るときは、食用として販売されている七草セットを使ってください。',
    sections: [
      { title: '1月7日と七草がゆ', paragraphs: ['1月7日の「人日（じんじつ）」は五節句の一つです。年の初めに家族の健康を願い、七草を入れたかゆを食べる習慣があります。地域によっては、身近な野菜を雑煮や白がゆに加えてきました。'] },
      { title: '古い名と今の植物名', paragraphs: ['七草でいう「すずな」はカブ、「すずしろ」はダイコンです。「ほとけのざ」はキク科のコオニタビラコを指すとされます。図鑑でホトケノザと呼ぶ紫の花の植物はシソ科です。'] },
      { title: '名前を知ったら資料を見比べる', paragraphs: ['行事の呼び名は古くから伝わったものです。図鑑では和名や学名、食材は包装の表示を見て、それぞれの資料で何を指しているかを確かめてみましょう。'] },
    ],
    sources: [
      { label: '北海道農政事務所 ｜ お正月の行事と料理', url: 'https://www.maff.go.jp/hokkaido/suishin/shokuiku/osyogatu_gyoji.html' },
      { label: '森林総合研究所 四国支所 ｜ ホトケノザの名前', url: 'https://www.ffpri.go.jp/skk/kenkyushokai/sikokudoshokubutu/hotokenoza.html' },
      wildPlantSafety,
    ],
  },
  {
    id: 'kuzu-food-culture',
    kind: 'culture',
    title: '葛餅と久寿餅、二つのくずもち',
    summary: '同じ「くずもち」の呼び名で知られるお菓子を、原料と地域の違いから読みます。',
    searchTerms: ['葛粉', '久寿餅', 'くず餅', '吉野本葛', '発酵小麦でんぷん', '郷土料理'],
    relatedIds: ['kudzu', 'kuzu-mochi'],
    photo: photos.kudzu,
    sections: [
      { title: '奈良の葛餅と葛粉', paragraphs: ['奈良の葛餅には、クズの根に含まれるでんぷんから作られた葛粉が使われてきました。加熱した葛粉で作るお菓子には、透明感とやわらかな食感が出ます。'] },
      { title: '関東で親しまれる久寿餅', paragraphs: ['東京や神奈川などで親しまれる久寿餅には、発酵させた小麦でんぷんを使うものがあります。歯切れのよさが特徴で、「くずもち」と呼んでも素材や食感に違いがあります。'] },
      { title: '売り場では原材料を読む', paragraphs: ['同じ音の名前でも、原材料が違うことがあります。お菓子を買うときは表示を見て、どんなでんぷんが使われているかと、食感の違いを一緒に楽しんでみましょう。'] },
    ],
    sources: [
      kudzuTradition,
      { label: '農畜産業振興機構 ｜ 久寿餅と発酵小麦デンプン', url: 'https://www.alic.go.jp/joho-s/joho07_002929.html' },
    ],
  },
  {
    id: 'botanical-drug-names',
    kind: 'culture',
    title: '植物名と生薬名を読み解く',
    summary: 'ドクダミと十薬を例に、植物の名札と生薬の資料で使う名前を見比べます。',
    searchTerms: ['薬草', '生薬', '漢方', '十薬', 'ジュウヤク', 'ゲンノショウコ', '学名'],
    relatedIds: ['dokudami', 'geranium', 'plantain'],
    photo: photos.geranium,
    note: '生薬の名前や薬用植物の解説は学習の資料です。野外の植物を自己判断で薬として使わないでください。',
    sections: [
      { title: '名札と資料で見る名前', paragraphs: ['植物園の名札には、和名と学名が並ぶことがあります。薬の原料となる生薬の資料には、植物の和名と異なる名前が載ることがあります。'] },
      { title: 'ドクダミと十薬', paragraphs: ['ドクダミの資料では、植物名のほかに「十薬（ジュウヤク）」という生薬名が載っています。ゲンノショウコのように、植物と生薬に同じ名前が用いられる例もあります。'] },
      { title: '名前と部位を別々に読む', paragraphs: ['薬用植物園の資料では、どの植物に由来するかと、どの部位を指すかが書き分けられています。植物の姿を調べるときと、名前の由来や歴史を読むときの両方で役立ちます。'] },
    ],
    sources: [
      { label: '厚生労働省 ｜ 日本薬局方 生薬総則（PDF）', url: 'https://www.mhlw.go.jp/content/11120000/001689414.pdf' },
      { label: '熊本大学薬学部薬用植物園 ｜ ドクダミと十薬', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003405.php' },
      geraniumProfile,
    ],
  },
  {
    id: 'wild-lookalikes',
    kind: 'tip',
    title: '似た葉の取り違えを防ぐ',
    summary: 'スイセンとニラなどの誤食事例から、判断を保留して観察する方法を知ります。',
    searchTerms: ['スイセン', 'ニラ', '誤食', '食中毒', '有毒植物', 'イヌサフラン', '安全', '未特定'],
    relatedIds: ['observation-photos', 'nanakusa-porridge'],
    photo: photos.daffodil,
    note: '食用と確実に判断できない植物は、採らず、食べず、人にも渡さないでください。',
    sections: [
      { title: '庭の草にも取り違えがある', paragraphs: ['スイセンの葉をニラと間違えた食中毒が報告されています。庭や畑で食べられる植物の近くに生えていたという理由だけでは、種類や安全性の手がかりになりません。'] },
      { title: '名前は保留して特徴を残す', paragraphs: ['気になる草に出会ったら、全体、葉のつき方、花や実など、見えた姿を撮ります。花がなく特徴が分かりにくいときは、日付と見えた特徴を観察メモに残しましょう。'] },
      { title: '食材は、表示を見て買う', paragraphs: ['料理に使う場合は、食用として販売されている食材の表示を確認してください。似た植物について調べるときは、厚生労働省や自治体の資料で実際に起きた取り違えを読むことができます。'] },
    ],
    sources: [
      wildPlantSafety,
      { label: '厚生労働省 ｜ スイセン類の自然毒と誤食事例', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000075843.html' },
      { label: '東京都健康安全研究センター ｜ ニラとスイセン', url: 'https://www.tmiph.metro.tokyo.lg.jp/lb_iyaku/plant/yudoku-top/suisen/' },
    ],
    next: 'camera',
  },
  {
    id: 'winter-rosettes',
    kind: 'tip',
    title: '冬の足元に広がるロゼット',
    summary: '花の少ない季節にも、地表に沿って円を描く葉の並びが見つかります。',
    searchTerms: ['冬', '越冬', '根生葉', '放射状', 'ナズナ', 'ロゼット'],
    relatedIds: ['dandelion', 'plantain', 'field-journal'],
    photo: photos.rosette,
    note: '葉の形だけで植物を判定せず、立ち入りできる園路から観察してください。',
    sections: [
      { title: '地面に近い葉の輪', paragraphs: ['葉が株の中心から地面近くに広がる形をロゼットと呼びます。秋に芽生えた草の中には、この姿で冬を越し、春に茎を伸ばして花をつけるものがあります。'] },
      { title: '真上と横から撮る', paragraphs: ['上からは葉の輪郭や並び方が、横からは葉と地面の距離が見えます。冬の姿で名前を決めきれなければ、場所の目安と日付を記録し、春に見える特徴も残しましょう。'] },
      { title: '同じ草地でも形はいろいろ', paragraphs: ['タンポポのように深く切れ込む葉もあれば、オオバコのように幅が広い葉もあります。どの葉も放射状に並ぶことがあるので、形の違いを資料や自分の写真と見比べてみましょう。'] },
    ],
    sources: [
      winterLeaves,
      { label: '森林総合研究所 多摩森林科学園 ｜ ナズナ', url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/nazuna.html' },
    ],
    next: 'map',
  },
  {
    id: 'field-journal',
    kind: 'tip',
    title: '季節の変化を観察ノートに',
    summary: '日付、環境、見えた姿を残して、同じ植物や場所の変化をあとで見比べます。',
    searchTerms: ['観察記録', '見返す', '季節', 'フェノロジー', '開花', '未特定', 'フィールドノート'],
    relatedIds: ['observation-photos', 'read-the-habitat', 'camellia'],
    photo: watersidePhoto,
    sections: [
      { title: '日付と見えた状態を残す', paragraphs: ['見つけた日と、つぼみ、開花、実、枯れた茎など、実際に見えた状態を短く書きます。名前が分からなくても「木陰に細長い葉。花は見えなかった」のように記録できます。'] },
      { title: '環境は大まかに', paragraphs: ['「林の縁」「園路から見える池のほとり」のように環境を添えます。全体の写真と近くの写真を一枚ずつ残すと、季節が変わっても前の記録と見比べやすくなります。'] },
      { title: '同じ姿勢と目安で見比べる', paragraphs: ['気象庁の生物季節観測では、開花をそろった基準で記録します。個人の観察でも、毎回同じくらいの距離と角度で撮り、見えた状態を同じ言い方で残すと変化が分かります。'] },
    ],
    sources: [
      seasons,
      { label: 'Pl@ntNet ｜ 植物を観察するための写真（英語）', url: 'https://docs.plantnet.org/en/cookbook/making-a-good-observation/' },
    ],
    next: 'camera',
  },
];
