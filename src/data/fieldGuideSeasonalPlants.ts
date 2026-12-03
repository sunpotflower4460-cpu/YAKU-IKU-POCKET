import type { FieldReading, GuideSource } from './fieldGuide';
import { wildPlantNote, wildPlantSafety } from './fieldGuideReferences';
import { fieldGuideSeasonalPhotos as photos } from './fieldGuideSeasonalPhotos';

export const seasonalPlantSources = {
  daffodil: {
    label: '厚生労働省 ｜ スイセン類の自然毒と誤食事例',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000075843.html',
  },
  chives: {
    label: '野田市 草花図鑑 ｜ ニラ',
    url: 'https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1011808.html',
  },
  foxtail: {
    label: '奈良教育大学 ｜ エノコログサ',
    url: 'https://www.nara-edu.ac.jp/cnee/plants_of_NUE/ichiranhyou/syokubutsupage/enokorogusa.htm',
  },
  knotweed: {
    label: '森林総合研究所 多摩森林科学園 ｜ イヌタデ',
    url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/inudate.html',
  },
  milkVetch: {
    label: '国立環境研究所 ｜ ゲンゲ',
    url: 'https://www.nies.go.jp/biodiversity/invasive/DB/detail/80930.html',
  },
  greenManure: {
    label: '農研機構 ｜ 緑肥作物としてのレンゲ',
    url: 'https://www.naro.go.jp/laboratory/carc/organic/ryokuhi-sakumotsu/renge.html',
  },
  nandina: {
    label: '環境省 皇居外苑 ｜ 南天の実り',
    url: 'https://www.env.go.jp/garden/kokyogaien/news/2016/12/132017_1.html',
  },
} satisfies Record<string, GuideSource>;

export const FIELD_GUIDE_SEASONAL_PLANTS: readonly FieldReading[] = [
  {
    id: 'butterbur',
    kind: 'plant',
    title: 'フキノトウと大きなフキの葉',
    scientificName: 'Petasites japonicus',
    observation: {
      timing: '早春にフキノトウ、その後に大きな葉',
      seasons: ['春', '夏'],
      habitat: '湿り気のある林の縁や斜面',
      feature: '根元の花の集まりと、長い柄の先に広がる丸い葉',
      environment: 'woodland',
    },
    summary: '早春に現れる花芽と、その後に広がる大きな葉を実物写真で見比べる。',
    searchTerms: ['蕗', 'ふき', 'ふきのとう', '蕗の薹', '地下茎', '早春'],
    relatedIds: ['field-journal', 'read-the-habitat'],
    photo: photos.butterburBud,
    note: wildPlantNote,
    sections: [
      {
        title: '葉が広がる前の花芽',
        paragraphs: ['フキは地下茎を伸ばすキク科の植物です。早春に地上に出る花芽をフキノトウと呼びます。包むような葉の間に、小さい花の集まりがいくつも見えてきます。'],
      },
      {
        title: '丸い葉が広がる季節',
        paragraphs: ['時期が進むと、長い柄の先に丸みのある大きな葉が広がります。葉のつけ根には切れ込みが見えます。早春の写真を残して、葉が茂ったころの景色と並べると、姿が大きく変わったことが分かります。'],
        photo: photos.butterburLeaves,
      },
      {
        title: '花と葉の観察日に印をつける',
        paragraphs: ['一面が葉で覆われていても、花が目立つ時期は別です。「花芽が見えた日」「大きな葉が見えた日」を書き分けましょう。写真は園路から撮り、株や地下茎はそのまま残します。'],
      },
    ],
    sources: [
      { label: '森林総合研究所 多摩森林科学園 ｜ フキ', url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/fuki.html' },
      wildPlantSafety,
    ],
  },
  {
    id: 'japanese-daffodil',
    kind: 'plant',
    title: 'ニホンズイセンの白と黄',
    scientificName: 'Narcissus tazetta var. chinensis',
    observation: {
      timing: '冬から春先に白と黄色の花',
      seasons: ['冬', '春'],
      habitat: '庭園や植物園の植栽',
      feature: '白い花の中心にある黄色い杯形の部分と、細長い葉',
      environment: 'display',
    },
    summary: '白い花と中心の黄色い杯形。有毒でニラとの誤食事例がある植物。',
    searchTerms: ['水仙', 'すいせん', 'ニホンズイセン', '副花冠', '有毒植物', '誤食'],
    relatedIds: ['chives-and-daffodils', 'garlic-chives', 'wild-lookalikes'],
    photo: photos.daffodil,
    note: `${wildPlantNote} スイセンは葉や球根を含む全草が有毒です。`,
    sections: [
      {
        title: '花の中央にある小さな杯',
        paragraphs: ['ニホンズイセンの花では、白く開いた部分の中央に、黄色い杯のような副花冠（ふくかかん）が見えます。横からも撮ると、中央だけ突き出していることがよく分かります。'],
      },
      {
        title: '花が見えないときの細長い葉',
        paragraphs: ['葉は地面近くから細長く伸びます。花がなければニラなどに似て見えることがあり、庭で採った葉を食べた事故も報告されています。葉から食品を見分けようとせず、観察の記録を残しましょう。'],
      },
      {
        title: '園芸展示で花と名札を見る',
        paragraphs: ['園芸品種には、黄色い部分の大きさや色合いが異なるものがあります。庭園や植物園で品種名が分かる場合は、名札と花の形を一緒に記録すると、別の写真と比べられます。'],
      },
    ],
    sources: [
      seasonalPlantSources.daffodil,
      { label: '東京都保健医療局 ｜ スイセン', url: 'https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/09.html' },
    ],
  },
  {
    id: 'garlic-chives',
    kind: 'plant',
    title: 'ニラの白い花と細長い葉',
    scientificName: 'Allium tuberosum',
    observation: {
      timing: '夏の終わりから秋に白い花',
      seasons: ['夏', '秋'],
      habitat: '菜園や植物園の栽培展示',
      feature: '花茎の先で放射状に伸びた枝に、小さな白い花が集まる',
      environment: 'display',
    },
    summary: 'ふだん売り場で見るのは葉。栽培展示では花が集まる姿も見られる。',
    searchTerms: ['韮', 'にら', '花ニラ', '白い花', '菜園', '誤食'],
    relatedIds: ['chives-and-daffodils', 'japanese-daffodil', 'spider-lily'],
    photo: photos.chivesFlower,
    note: `${wildPlantNote} 料理に使うニラは食用として販売されているものを選びましょう。`,
    sections: [
      {
        title: '先端に集まる白い花',
        paragraphs: ['ニラは細長い葉の間から花茎を伸ばし、その先に小さな白い花をつけます。花の柄が一点から放射状に伸びるため、少し横から眺めると傘のような並びが分かります。'],
      },
      {
        title: '葉が伸びる株元も撮る',
        paragraphs: ['花だけの写真には、葉の長さや株元の様子が写りません。名前の分かる栽培展示なら、株の全体と花の中央を写真に残すと、売り場で見慣れた葉とのつながりが見えます。'],
        photo: photos.chivesLeaves,
      },
      {
        title: '食材の名前は表示で確かめる',
        paragraphs: ['葉が似て見えるスイセンをニラと取り違えた食中毒が報告されています。家庭菜園でも、どの株か分からない葉を口に入れず、料理には表示のある食材を使いましょう。'],
      },
    ],
    sources: [seasonalPlantSources.chives, seasonalPlantSources.daffodil],
  },
  {
    id: 'lacecap-hydrangea',
    kind: 'plant',
    title: 'ガクアジサイの縁と中心',
    scientificName: 'Hydrangea macrophylla f. normalis',
    observation: {
      timing: '初夏から梅雨のころに花の集まり',
      seasons: ['夏'],
      habitat: '庭園の半日陰や植物園の植栽',
      feature: '外側に大きな装飾花、中心に小さな花',
      environment: 'display',
    },
    summary: '額縁のように並ぶ装飾花と、中央に集まる花のつくりを写真で見る。',
    searchTerms: ['額紫陽花', 'がくあじさい', '紫陽花', '装飾花', '両性花', '梅雨'],
    relatedIds: ['flower-details', 'aobana-paper', 'observation-photos'],
    photo: photos.hydrangea,
    note: `${wildPlantNote} アジサイの葉を食べた食中毒事例があり、食べ物の飾りにも使わないでください。`,
    sections: [
      {
        title: 'まわりの大きな部分',
        paragraphs: ['まわりに点々とつく大きな部分は装飾花です。花びらのように開いて見える色のついた部分は、主に大きくなったがく片（がくへん）です。株ごとの色と、どこに並ぶかの両方を眺めましょう。'],
      },
      {
        title: '中央を拡大する',
        paragraphs: ['装飾花に囲まれた中心には、小さな花が多く集まります。つぼみと開いた花が混ざっているときは、中央を寄って撮ると雄しべや開き方を見比べられます。'],
      },
      {
        title: '花全体と中心を一枚ずつ',
        paragraphs: ['額縁のような輪郭と花のつくりを記録するには、全体と中心の両方が役立ちます。花を持ち上げず、歩道から写せる角度を選びましょう。'],
      },
    ],
    sources: [
      { label: '環境省 皇居外苑 ｜ ガクアジサイ', url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00208.html' },
      { label: '森林総合研究所 ｜ ガクアジサイのガク', url: 'https://www.ffpri.go.jp/tmk/midokoro/tanhou/6june/kakuajisai.html' },
      { label: '厚生労働省 ｜ アジサイの食中毒事例', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082116.html' },
    ],
  },
  {
    id: 'lilyturf',
    kind: 'plant',
    title: 'ヤブランの小さな紫の花',
    scientificName: 'Liriope muscari',
    observation: {
      timing: '夏から初秋に花、秋から冬に黒い種子',
      seasons: ['夏', '秋', '冬'],
      habitat: '木陰の地面、庭園の下草',
      feature: '株元から伸びる細い葉と、薄紫色の小花が並ぶ花茎',
      environment: 'woodland',
    },
    summary: '木陰に伸びる細い葉の間に、小さな花が咲く。花後の黒い粒にも注目。',
    searchTerms: ['藪蘭', 'やぶらん', 'リリオペ', '下草', '黒い種子', '斑入り'],
    relatedIds: ['flower-details', 'after-the-flower', 'read-the-habitat'],
    photo: photos.lilyturf,
    note: wildPlantNote,
    sections: [
      {
        title: '葉の間から伸びる花茎',
        paragraphs: ['細長い葉は株元から伸びます。その間に立つ花茎には薄紫色の小花が並びます。群れ全体を撮ったあと、近くの一つの花茎を拡大すると、つぼみと開いた花の両方が見えることがあります。'],
        photo: photos.lilyturfFlower,
      },
      {
        title: '花のあとに残る黒い粒',
        paragraphs: ['花のあとには、黒く丸い粒が残ります。果実の皮が早くに外れ、露出した種子が黒く熟れる様子です。写真を撮るときは、粒が花のついていた場所に並んでいるかも見てみましょう。'],
      },
      {
        title: '木陰の植栽で葉も比べる',
        paragraphs: ['庭園では葉に白い筋の入る斑入りも植えられます。葉だけを比べると見た目が異なるので、株の広がりや花茎の出方も観察すると、季節ごとの姿を見返しやすくなります。'],
      },
    ],
    sources: [
      { label: '野田市 草花図鑑 ｜ ヤブラン', url: 'https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1011108.html' },
      { label: '大阪市立長居植物園 ｜ ヤブラン', url: 'https://zukan.nagai-park.jp/official/20230124120723/' },
      wildPlantSafety,
    ],
  },
  {
    id: 'nandina',
    kind: 'plant',
    title: 'ナンテンの枝に残る赤い実',
    scientificName: 'Nandina domestica',
    observation: {
      timing: '初夏に白い花、秋から冬に色づく実',
      seasons: ['夏', '秋', '冬'],
      habitat: '庭園や植物園の植栽',
      feature: '一つの葉が細かな小葉に分かれ、実は枝先にまとまる',
      environment: 'display',
    },
    summary: '初夏の白い花から秋冬の赤い実へ。葉の細かな分かれ方も見る。',
    searchTerms: ['南天', 'なんてん', '赤い実', '複葉', '正月'],
    relatedIds: ['nandina-ornaments', 'after-the-flower', 'field-journal'],
    photo: photos.nandina,
    note: wildPlantNote,
    sections: [
      {
        title: '房になって色づく実',
        paragraphs: ['ナンテンはメギ科の常緑低木です。秋から冬に赤くなった実がまとまって見られます。白っぽい実をつける品種もあり、色だけでは種類を判断しにくいことがあります。'],
      },
      {
        title: '一枚の葉を枝からたどる',
        paragraphs: ['細い枝のように見える柄をたどると、先のとがった小葉が何組も分かれてつく複葉です。赤い実に寄る前に、実の房と葉が同じ枝に見える角度から写真を残しましょう。'],
      },
      {
        title: '花の時期の姿を見返す',
        paragraphs: ['初夏には白い小花が枝先にまとまります。名札のある展示なら、花がついた範囲を先に記録し、実が色づく時期に同じ向きから眺めると、房の位置を比べられます。'],
      },
    ],
    sources: [
      seasonalPlantSources.nandina,
      { label: '環境省 皇居外苑 ｜ ナンテン', url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00191.html' },
    ],
  },
  {
    id: 'green-foxtail',
    kind: 'plant',
    title: 'エノコログサの毛のような穂',
    scientificName: 'Setaria viridis',
    observation: {
      timing: '夏から秋に緑色の穂が目立つ',
      seasons: ['夏', '秋'],
      habitat: '日当たりのよい道ばたや空き地',
      feature: '細長い穂のまわりから突き出す緑色の剛毛',
      environment: 'grass',
    },
    summary: 'ねこじゃらしの名で親しまれる草。穂のまわりの剛毛と細い葉を観察する。',
    searchTerms: ['狗尾草', 'えのころぐさ', 'ねこじゃらし', '猫じゃらし', 'イネ科', '剛毛'],
    relatedIds: ['look-at-spikes', 'susuki', 'yoshi'],
    photo: photos.foxtail,
    note: wildPlantNote,
    sections: [
      {
        title: '穂の輪郭をつくる剛毛',
        paragraphs: ['穂の外側に、細い毛のようなものがいくつも伸びます。これは剛毛（ごうもう）と呼ばれます。逆光で穂の輪郭が見えると、粒が集まった部分から剛毛が突き出す様子を観察できます。'],
      },
      {
        title: '似た仲間は穂の形も変わる',
        paragraphs: ['同じ仲間には穂が大きく垂れたり、毛が黄色っぽく見えたりするものもあります。記録には穂の色に加えて、茎の先で立つか垂れるかと、周囲の株の高さも添えましょう。'],
        photo: photos.foxtailHabitat,
      },
      {
        title: '穂と葉を同じ株で',
        paragraphs: ['道ばたでは他の草の細い葉が重なります。穂から茎を目でたどり、どの葉と同じ株か分かる写真を先に撮ります。穂だけを拡大するのは、そのあとでも間に合います。'],
      },
    ],
    sources: [
      seasonalPlantSources.foxtail,
      { label: '岡山理科大学 生物地球学部 ｜ エノコログサと近い仲間', url: 'https://www1.ous.ac.jp/garden/hada/plantsdic/angiospermae/monocotyledoneae/gramineae/enokorogusa/aki-enokoro.htm' },
    ],
  },
  {
    id: 'bristly-knotweed',
    kind: 'plant',
    title: 'イヌタデの赤いつぶが並ぶ穂',
    scientificName: 'Persicaria longiseta',
    observation: {
      timing: '夏から秋に赤い花穂',
      seasons: ['夏', '秋'],
      habitat: '日が当たる道ばたや草地',
      feature: '赤い小さな花が密に並ぶ穂と、先のとがった葉',
      environment: 'grass',
    },
    summary: '赤まんまの呼び名でも親しまれる草。つぼみ、花、実が同じ穂に混ざる。',
    searchTerms: ['犬蓼', 'いぬたで', 'あかまんま', '赤まんま', '花穂'],
    relatedIds: ['look-at-spikes', 'green-foxtail', 'after-the-flower'],
    photo: photos.knotweed,
    note: wildPlantNote,
    sections: [
      {
        title: '同じ穂に違う段階がある',
        paragraphs: ['赤みを帯びた小花が穂に密に並びます。実も赤い部分に包まれたまま残るので、一つの穂につぼみ、開いた花、実が並ぶことがあります。見えた形の違いを拡大写真に残してみましょう。'],
      },
      {
        title: '穂を支える茎まで写す',
        paragraphs: ['花の近くを撮ると赤い粒の並びが分かります。少し離れて撮ると、穂が茎のどこにつくかや細長く先のとがる葉も一緒に分かります。二つの距離から残すと、思い出しやすくなります。'],
      },
      {
        title: '身近な色からついた別名',
        paragraphs: ['赤い粒の集まりから「赤まんま」とも呼ばれます。草地で近くに別の穂があれば、輪郭と粒の間隔を写真で比べ、どんな形からその名前が浮かぶか眺めてみましょう。'],
      },
    ],
    sources: [
      seasonalPlantSources.knotweed,
      { label: '岡山理科大学 生物地球学部 ｜ イヌタデ', url: 'https://www1.ous.ac.jp/garden/hada/plantsdic/angiospermae/dicotyledoneae/choripetalae/polygonaceae/inutade/inutade.htm' },
    ],
  },
  {
    id: 'japanese-violet',
    kind: 'plant',
    title: 'スミレの花を横から見る',
    scientificName: 'Viola mandshurica',
    observation: {
      timing: '春に紫色の花',
      seasons: ['春'],
      habitat: '日が当たる草地や道ばた',
      feature: '先の細い葉と、花の後ろへ伸びる距',
      environment: 'grass',
    },
    summary: '足元に紫の花。正面から一枚、横からもう一枚。',
    opening: [
      '春の草地で、小さな紫の花が目に留まります。',
      '写真を一枚撮ったら、その横顔も。花の後ろへ伸びる部分は、見る角度で印象が変わります。',
    ],
    searchTerms: ['菫', 'すみれ', '距', 'きょ', '紫の花', '春の草'],
    relatedIds: ['observation-photos', 'saxifrage', 'field-journal'],
    photo: photos.violet,
    note: wildPlantNote,
    sections: [
      {
        title: '正面と横で違う輪郭',
        paragraphs: ['花の後ろへ伸びる袋のような部分は「距（きょ）」と呼ばれます。正面からの写真を見て、横からの一枚も見る。花のどちら側に伸びるかが分かります。'],
      },
      {
        title: '葉が地面の近くから出る',
        paragraphs: ['花から視線を下げると、株元から先の細い葉が出ています。似た紫の花を見比べるなら、同じ株の葉も一緒に。スミレの仲間には違う形の葉もあります。'],
      },
      {
        title: '一株とその周りを残す',
        paragraphs: ['小さな花に寄る前に、株と地面が写る写真も撮っておきます。同じ種類を別の日に見つけたとき、足元の明るさや草の高さと一緒に見返せます。'],
      },
    ],
    sources: [
      { label: '奈良教育大学 ｜ スミレ', url: 'https://www.nara-edu.ac.jp/cnee/plants_of_NUE/ichiranhyou/syokubutsupage/sumire.htm' },
      { label: '福岡県 生物多様性情報総合プラットフォーム ｜ スミレ', url: 'https://biodiversity.pref.fukuoka.lg.jp/futsushu/picturebook/sumire.html' },
    ],
  },
  {
    id: 'milk-vetch',
    kind: 'plant',
    title: 'レンゲソウの花がつくる輪',
    scientificName: 'Astragalus sinicus',
    observation: {
      timing: '春に紅紫色の花が集まって咲く',
      seasons: ['春'],
      habitat: '春の田の周辺や日当たりのよい草地',
      feature: '花の柄の先に輪のように並ぶ小花と、複数の小葉からなる葉',
      environment: 'grass',
    },
    summary: 'ピンクの花が輪のように並ぶ春の草。田んぼと人の暮らしにもつながる。',
    searchTerms: ['蓮華草', 'れんげそう', 'ゲンゲ', 'げんげ', '田んぼ', '緑肥', 'マメ科'],
    relatedIds: ['rice-field-vetch', 'white-clover', 'flower-details'],
    photo: photos.milkVetch,
    note: `${wildPlantNote} 田や畑には入らず、立ち入れる道から観察しましょう。`,
    sections: [
      {
        title: '一輪ずつ外を向く花',
        paragraphs: ['レンゲソウはゲンゲとも呼ばれるマメ科の植物です。長い柄の先で紅紫色の小花が外向きに集まり、上から見ると輪のように見えます。横からの写真には、マメ科に多い花びらの重なりも写ります。'],
      },
      {
        title: '細い軸に沿って小葉が並ぶ',
        paragraphs: ['丸みのある小葉が一本の軸に沿って並んで、一枚の葉をつくります。花が集まる様子と葉の並びを同じ写真に入れると、花だけで見たときより特徴を思い出しやすくなります。'],
      },
      {
        title: '田んぼに広がる春の花',
        paragraphs: ['レンゲソウは田にまき、緑肥として利用されてきました。近くに花が集まる場所を見つけたら、まず道から見える範囲を眺め、花がまとまっている高さや広がりを記録してみましょう。'],
      },
    ],
    sources: [seasonalPlantSources.milkVetch, seasonalPlantSources.greenManure],
  },
];
