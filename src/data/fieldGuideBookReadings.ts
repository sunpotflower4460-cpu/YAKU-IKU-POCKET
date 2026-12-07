import type { FieldReading, GuidePhoto, GuideSource } from './fieldGuide';
import { cc0, ccBy4, ccBySa3, ccBySa4, foodHygiene, wildPlantNote } from './fieldGuideReferences';

const wintersweetSource: GuideSource = {
  label: '東京都建設局 ｜ ロウバイの見ごろ',
  url: 'https://www.kensetsu.metro.tokyo.lg.jp/park/hanamigoro/12roubai',
};
const wintersweetBotany: GuideSource = {
  label: '熊本大学薬学部薬用植物園 ｜ ロウバイ',
  url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003566.php',
};
const umeSource: GuideSource = {
  label: '国立科学博物館 筑波実験植物園 ｜ ウメ',
  url: 'https://tbg.kahaku.go.jp/recommend/illustrated/result.php?name=%E3%82%A6%E3%83%A1',
};
const umeSafety: GuideSource = {
  label: '食品安全委員会 ｜ 青梅の自然毒',
  url: 'https://www.fsc.go.jp/fsciis/questionAndAnswer/show/mob07012000014',
};
const gingerCooking: GuideSource = {
  label: '農林水産省 ｜ 香辛野菜としてのショウガ',
  url: 'https://www.maff.go.jp/j/pr/aff/2108/spe1_03.html',
};
const gingerProduce: GuideSource = {
  label: '農畜産業振興機構 ｜ 新しょうがとひねしょうが',
  url: 'https://alic.go.jp/koho/kikaku03_001537.html',
};
const chenpiSource: GuideSource = {
  label: '医薬基盤・健康・栄養研究所 ｜ 生薬データベース チンピ',
  url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=82&lang=ja',
};

const wintersweetClose: GuidePhoto = {
  source: require('../../assets/field-guide/wintersweet-branch.jpg'),
  description: '葉のないロウバイの枝に、透けるような黄色の花とつぼみがついています。',
  credit: {
    author: 'Nesnad',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Chimonanthus_praecox_bloom_in_Kanagawa_-_2025_Feb_5.jpeg' },
    license: ccBy4,
  },
};
const wintersweetGroup: GuidePhoto = {
  source: require('../../assets/field-guide/wintersweet-flower.jpg'),
  description: 'ロウバイの枝に沿って、淡い黄色の花がいくつも下を向いています。',
  credit: {
    author: 'そらみみ',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Flowers_of_Chimonanthus_praecox_20180227.jpg' },
    license: ccBySa4,
  },
};
const pinkUme: GuidePhoto = {
  source: require('../../assets/field-guide/plum-pink.jpg'),
  description: '長居植物園の紅筆。葉が開く前の枝に、紅色の花とつぼみが並んでいます。',
  credit: {
    author: 'Laitche',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Flowers_of_Prunus_mume_(Armeniaca_mume%E2%80%98Benifude%E2%80%99)%2C_Nagai_Botanical_Garden%2C_January_2026_-0923.jpg' },
    license: ccBySa4,
  },
};
const whiteUme: GuidePhoto = {
  source: require('../../assets/field-guide/plum-white.jpg'),
  description: '白梅の花を正面から写した一枚。丸い花びらの奥に雄しべが見えます。',
  resizeMode: 'contain',
  credit: {
    author: 'Kakidai',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Prunus_mume.JPG' },
    license: ccBySa3,
  },
};
const gingerLeaves: GuidePhoto = {
  source: require('../../assets/field-guide/ginger-leaves.jpg'),
  description: '栽培中のショウガ。畑のうねに、細長い葉を伸ばす株が並びます。',
  credit: {
    author: 'Starheroine',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Ginger_plant_(Zingiber_officinale).jpg' },
    license: ccBySa4,
  },
};
export const gingerRhizome: GuidePhoto = {
  source: require('../../assets/field-guide/ginger-rhizome.jpg'),
  description: 'ショウガの根茎の節から芽が伸びた様子。下側に細い根も見えます。',
  resizeMode: 'contain',
  credit: {
    author: 'Olli Salmela（Dacnoh）',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Zingiber_officinale_fresh_rhizome.JPG' },
    license: ccBySa3,
  },
};
export const unshiuFruit: GuidePhoto = {
  source: require('../../assets/field-guide/unshiu-fruit.jpg'),
  description: '濃い緑の葉がついたウンシュウミカンの実。橙色の外皮が見えます。',
  resizeMode: 'contain',
  credit: {
    author: 'そらみみ',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Leaves_and_fruit_of_Citrus_unshiu.jpg' },
    license: ccBySa4,
  },
};
const chenpiSpecimen: GuidePhoto = {
  source: require('../../assets/field-guide/chenpi-specimen.jpg'),
  description: '北里大学東洋医学総合研究所所蔵の陳皮の標本。瓶に漢字のラベルが付いています。',
  resizeMode: 'contain',
  credit: {
    author: 'Hanabishi',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Chinpi.jpg' },
    license: ccBySa3,
  },
};

export const FIELD_GUIDE_BOOK_READINGS: readonly FieldReading[] = [
  {
    id: 'wintersweet',
    kind: 'plant',
    title: 'ロウバイ、冬の枝に透ける黄色',
    scientificName: 'Chimonanthus praecox',
    summary: '葉が出る前の枝に、薄く透ける黄色い花。横から見える重なりを写真でたどる。',
    opening: [
      '冬の庭で、葉のない枝にぽつりと黄色。ロウバイの花です。',
      '横から見ると、花の薄い部分を光が通ります。一本の枝に、閉じたつぼみと開きかけの花が並ぶこともあります。',
    ],
    searchTerms: ['蝋梅', '蠟梅', 'ろうばい', '冬の花', '芳香', '黄色い花'],
    relatedIds: ['ume', 'bloom-on-bare-branches', 'winter-shade'],
    photo: wintersweetClose,
    note: wildPlantNote,
    observation: {
      timing: '冬から早春、葉の出る前に開花',
      seasons: ['冬', '春'],
      habitat: '庭園や植物園の栽培展示',
      feature: 'つやのある黄色い花と、葉のない細い枝',
      environment: 'display',
    },
    sections: [
      {
        title: '黄色が重なる横顔',
        paragraphs: [
          '枝に向かって少し斜めに立つと、花がどちらを向いて開いているか分かります。薄く光る縁と、重なって色の濃く見えるところが一枚に入ります。',
          '植物園の資料では、花の内側に暗紫色が見えるものも紹介されています。園芸品種によって花の色が違うので、写真の横に名札も残しておくと役立ちます。',
        ],
      },
      {
        title: '一輪を撮ったあと、一本の枝を見る',
        paragraphs: [
          '少し引いた写真では、枝に沿って花がいくつも下を向いています。開き方の違いまで写ると、同じ木の中でも時間の進み方が揃っていないのが伝わります。',
          '枝を動かさずに自分の立つ位置だけ変えて、園路から見える横顔を探します。',
        ],
        photo: wintersweetGroup,
      },
      { title: '名前の梅から、ウメの枝へ', paragraphs: ['ロウバイはロウバイ科、ウメはバラ科です。冬から早春の葉のない枝という共通点を手がかりに、今度はウメの花の正面と横顔を見比べます。'] },
    ],
    sources: [wintersweetSource, wintersweetBotany, umeSource],
  },
  {
    id: 'ume',
    kind: 'plant',
    title: 'ウメ、つぼみと花が並ぶ枝',
    scientificName: 'Prunus mume',
    summary: '赤いつぼみと開いた花が、まだ葉のない枝に並ぶ。白梅の正面も見比べる。',
    opening: [
      '青空を背にしたウメの枝には、赤いつぼみと、もう開いた花。',
      '一本の枝を端から追うと、花の向きや開き方は少しずつ違います。正面を向いた一輪も探してみます。',
    ],
    searchTerms: ['梅', 'うめ', '白梅', '紅梅', '紅筆', '早春', 'つぼみ'],
    relatedIds: ['wintersweet', 'bloom-on-bare-branches', 'field-journal'],
    photo: pinkUme,
    comparison: {
      title: 'ウメの枝先と、一輪の正面',
      introduction: '枝の上では花の間隔を、一輪の正面ではおしべの集まりを見ます。',
      photos: [
        { label: '紅筆の枝', detail: '赤いつぼみと開いた花が並びます。', photo: pinkUme },
        { label: '白梅の正面', detail: '丸い花びらの内側に、細いおしべ。', photo: whiteUme },
      ],
    },
    note: wildPlantNote,
    observation: {
      timing: '冬から早春に、葉より先に花',
      seasons: ['冬', '春'],
      habitat: '庭園の植栽や栽培展示',
      feature: '葉のない枝に並ぶつぼみと花。品種によって色や花の形が異なる',
      environment: 'display',
    },
    sections: [
      {
        title: '一枝の中で、咲き方は少しずつ違う',
        paragraphs: [
          '紅筆の写真では、つぼみも開いた花も同じ枝にあります。花がいくつ咲いたか数えるより、まず枝の先から幹に向かって視線を動かすと、どんな間隔で花がつくか分かります。',
          '次に撮るなら、枝全体と、つぼみから開いた花まで入る近景。季節が進んだ日の写真だと見え方が変わります。',
        ],
      },
      {
        title: '白い花は、正面から',
        paragraphs: [
          '白梅を正面から見ると、丸い花びらの内側に細い雄しべが集まっています。ウメには八重や紅色の品種もあるので、花の色だけで名前を決めず、表示があれば品種名も控えておきます。',
        ],
      },
      { title: '花の記録は写真に、食材は表示から', paragraphs: ['公園で見つけた実は観察の記録に。食品安全委員会は、生の青梅や種について注意を案内しています。料理の材料には食用として販売されているものを選び、表示に沿って扱います。'] },
    ],
    sources: [
      umeSource,
      { label: '森林総合研究所 九州支所 ｜ ウメの花と品種', url: 'https://www.ffpri.go.jp/kys/business/jumokuen/jumoku/zukan/ume.html' },
      umeSafety,
    ],
  },
  {
    id: 'bloom-on-bare-branches',
    kind: 'tip',
    title: '葉のない枝に咲く花を、二枚で見る',
    summary: 'ロウバイとウメの写真から、枝につく位置と花の向きを残す撮り方を読む。',
    opening: [
      '葉が出る前の枝は、花のつく位置が見やすいものです。',
      'ロウバイは枝に沿って下向きの黄色。ウメは丸いつぼみと開いた花。見たいところを決めてから撮ると、同じ距離でも写真に違いが出ます。',
    ],
    searchTerms: ['ロウバイ', 'ウメ', '梅', '花の向き', '葉のない枝', '冬の観察', '写真'],
    relatedIds: ['wintersweet', 'ume', 'winter-branch-photos', 'field-journal'],
    photo: wintersweetGroup,
    comparison: {
      title: '葉のない枝、花はどちら向き？',
      introduction: '花の色と一緒に、枝のどこから、どの向きに開いているかを見ます。',
      photos: [
        { label: 'ロウバイの枝', detail: '黄色い花が、枝に沿って下を向いています。', photo: wintersweetGroup },
        { label: 'ウメの枝', detail: '花と丸いつぼみが、同じ枝の上に見えます。', photo: pinkUme },
      ],
    },
    note: wildPlantNote,
    next: 'camera',
    sections: [
      {
        title: '一枚目は、枝の向きまで画面に',
        paragraphs: [
          'つぼみと花を一緒に写せる一本を選びます。上から下まで入らなくても、枝がどちらへ伸びているか分かる長さがあると、花の位置を思い出せます。',
          '園路から見える枝で十分です。柵の外で立つ位置を変え、背景に他の枝が入り込みすぎない角度を探します。',
        ],
      },
      {
        title: '二枚目は、花の正面か横顔',
        paragraphs: [
          'ロウバイなら横から、花が向いている方向。ウメなら正面から、花びらと中央の重なり。目的を一つに絞って撮ると、帰ってから写真を比べやすくなります。',
          '二種を見比べるなら、同じ木から撮った一組ごとに日付と名札を添えます。',
        ],
      },
      { title: '次は、葉が出るころ', paragraphs: ['花のあった枝に、次に何が見えるか。撮った日と同じ向きを目安に、葉の出たころにもう一度眺めてみます。'] },
    ],
    sources: [wintersweetSource, umeSource],
  },
  {
    id: 'ginger',
    kind: 'plant',
    title: 'ショウガ、売り場の形から畑へ',
    scientificName: 'Zingiber officinale',
    summary: 'ごつごつした根茎と、そこから伸びる葉。新しょうがとひねしょうがの呼び名も。',
    opening: [
      '台所では、節のある塊のまま手に取るショウガ。畑では、その上に細長い葉が重なります。',
      '地上の姿を見たあとで、もう一度、売り場のショウガを眺めてみます。節がどこにあるかを見ると、二つの姿がつながります。',
    ],
    searchTerms: ['生姜', 'しょうが', '根茎', '新しょうが', 'ひねしょうが', '葉しょうが'],
    relatedIds: ['ginger-tea', 'ginger-yudofu', 'turmeric', 'masala-chai', 'myoga'],
    photo: gingerLeaves,
    comparison: {
      title: 'ショウガの葉と、地下の茎',
      introduction: '畑で葉を伸ばす株と、節から芽が出た根茎。台所で手に取る部分は、地下を伸びる茎です。',
      photos: [
        { label: '畑のショウガ', detail: '細長い葉が、畑のうねに沿って並びます。', photo: gingerLeaves },
        { label: '芽が出た根茎', detail: '節に芽があり、下には細い根も見えます。', photo: gingerRhizome },
      ],
    },
    note: wildPlantNote,
    observation: {
      timing: '栽培展示では夏から秋に葉が育つ',
      seasons: ['夏', '秋'],
      habitat: '畑や植物園の栽培展示',
      feature: '細長い葉と、地下で横に伸びる節のある根茎',
      environment: 'display',
    },
    sections: [
      { title: '葉の下に伸びるもの', paragraphs: ['葉が重なって立って見える地上部の下に、太った根茎があります。根茎は地下を伸びる茎で、節を持ちます。植物園で見た姿と青果売り場の形を並べると、部位の名前が覚えやすくなります。'] },
      {
        title: '節から芽が見える',
        paragraphs: ['写真では、薄茶色の根茎から緑色の芽が伸びています。地下の茎から葉のある部分へ。小さな写真の中に、畑で見る姿の始まりがあります。'],
      },
      { title: '新しょうがと、ひねしょうが', paragraphs: ['収穫後ほどなく出回る新しょうがは、甘酢づけなどに。貯蔵して出荷するひねしょうがは、すりおろして薬味にしたり、薄切りにして煮ものに加えたり。使いたい香りや食感から選べます。'] },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ ショウガの形態', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003392.php' },
      gingerProduce,
      gingerCooking,
    ],
  },
  {
    id: 'ginger-tea',
    kind: 'recipe',
    title: '薄切りのしょうがで、一杯',
    summary: '市販のショウガを薄く切り、湯で香りを出す。甘さは好みで、飲む分だけ。',
    opening: [
      '包丁を入れると、しょうがの香りが立ちます。すりおろす代わりに、薄く切って小鍋へ。',
      '湯の色が少し変わったらカップに注ぎます。甘みを足すなら、飲む直前にひとさじから。',
    ],
    searchTerms: ['しょうが湯', '生姜湯', 'ジンジャーティー', '飲みもの', '根しょうが'],
    relatedIds: ['ginger', 'ginger-yudofu', 'winter-solstice-yuzu'],
    photo: {
      source: require('../../assets/field-guide/ginger-tea.jpg'),
      description: '薄切りのショウガが浮かぶ温かい飲みもの。傍らに切ったショウガがあります。',
      credit: {
        author: 'congerdesign',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Ginger_tea.jpg' },
        license: cc0,
      },
    },
    note: 'ショウガは食用として販売されているものを使ってください。',
    yield: '1杯分',
    ingredients: ['ショウガ 6 g', '水 220 mL', '砂糖 小さじ1程度（好みで）'],
    steps: [
      'ショウガを流水で洗い、薄く切る。傷んだ部分は除く。',
      '小鍋に水とショウガを入れて火にかける。煮立ったら火を弱め、3分ほど煮る。',
      '火を止めてカップに注ぐ。甘みが欲しいときは砂糖を少しずつ溶かす。',
    ],
    tip: '香りを軽くしたいときは、カップへ注ぐ際に薄切りを取り出します。',
    sources: [gingerCooking, foodHygiene],
  },
  {
    id: 'chenpi',
    kind: 'culture',
    title: 'みかんの皮から、陳皮という名前へ',
    summary: '温州みかんの実と、薬用植物の資料で見かける陳皮の標本。原料の欄から読み解く。',
    opening: [
      '手でむけるみかんの皮。薬用植物の資料を開くと、同じみかんの仲間が「陳皮」の原料として登場します。',
      '実の写真と、標本のラベルを並べてみます。果物の名前と、資料が指す部位が見えてきます。',
    ],
    searchTerms: ['陳皮', 'チンピ', 'ちんぴ', '温州みかん', 'ウンシュウミカン', '薄皮', '果皮', '生薬', 'Citrus unshiu'],
    relatedIds: ['botanical-drug-names', 'licorice-root', 'yuzu', 'goshuyu-and-sanshuyu'],
    photo: unshiuFruit,
    comparison: {
      title: 'みかんの実と、陳皮の標本',
      introduction: '実を包む皮に目を向けると、薬用植物の資料でいう「果皮」がどこか分かります。',
      photos: [
        { label: 'ウンシュウミカン', detail: '濃い緑の葉の下に、橙色の果皮。', photo: unshiuFruit },
        { label: '陳皮の標本', detail: '瓶には乾いた果皮と、生薬名のラベル。', photo: chenpiSpecimen },
      ],
    },
    note: '植物と生薬の名前を学ぶ読みものです。家庭の果皮を自己判断で薬に用いないでください。',
    sections: [
      {
        title: '果皮は、実を包むところ',
        paragraphs: [
          '丸みのある橙色の実と、緑の葉がついたウンシュウミカン。図鑑では果実全体が見どころでも、生薬の資料ではむくときに触れる果皮に目を向けます。',
          '資料の「基原植物」は元になる植物、「部位」はそのどの部分を指すか。二つの欄を続けて読むと、名前が指すものを整理できます。',
        ],
      },
      {
        title: '標本の瓶にある「陳皮」',
        paragraphs: [
          '日本薬局方のチンピの欄は、ウンシュウミカンまたは Citrus reticulata の成熟した果皮を原料として挙げています。',
          '瓶に入った標本では、果物の写真で見た皮が、形を変えて残っています。薬用植物園や生薬の展示を訪ねたら、原料名と部位の欄まで読んでみてください。',
        ],
      },
      { title: '次は、別の名札で', paragraphs: ['名前が出てきたら、植物の名、部位、生薬名の三つを分けて控えます。呉茱萸や山茱萸のような字の似た名前でも、資料を読み返す手がかりになります。'] },
    ],
    sources: [
      chenpiSource,
      { label: '国立医薬品食品衛生研究所 ｜ 日本薬局方名称データベース チンピ', url: 'https://jpdb.nihs.go.jp/jp/DetailList_ja?keyword=%E3%83%81%E3%83%B3%E3%83%94&rs=False&submit=%E8%A9%B3%E7%B4%B0%E6%A4%9C%E7%B4%A2%28%E6%97%A5%E6%9C%AC%E8%AA%9E%E5%90%8D%29' },
      { label: '熊本大学薬学部薬用植物園 ｜ ウンシュウミカン', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003339.php' },
    ],
  },
];
