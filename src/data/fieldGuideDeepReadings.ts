import type { FieldReading, GuidePhoto, GuideSource } from './fieldGuide';
import { camelliaPhoto, cc0, ccBySa3, ccBySa4, foodHygiene, wildPlantNote, wildPlantSafety } from './fieldGuideReferences';

const palaceYatsude = {
  label: '環境省 北の丸公園 ｜ ヤツデ',
  url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00233.html',
} as const;
const palaceNishikigi = {
  label: '環境省 北の丸公園 ｜ モミジ通りの紅葉',
  url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00237.html',
} as const;
const palaceGoshuyu = {
  label: '環境省 北の丸公園 ｜ ゴシュユの実',
  url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00230.html',
} as const;
const palaceSanshuyu = {
  label: '環境省 北の丸公園 ｜ サンシュユの実',
  url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00228.html',
} as const;
const nishikigiReference = {
  label: '森林総合研究所 九州支所 ｜ ニシキギ',
  url: 'https://www.ffpri.go.jp/kys/business/jumokuen/jumoku/zukan/nisikigi.html',
} as const;
const goshuyuReference = {
  label: '熊本大学薬学部薬用植物園 ｜ ゴシュユ',
  url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003372.php',
} as const;
const sanshuyuReference = {
  label: '熊本大学薬学部薬用植物園 ｜ サンシュユ',
  url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003381.php',
} as const;
const waterDropwortSafety = {
  label: '厚生労働省 ｜ ドクゼリとセリの誤認事例',
  url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082096.html',
} as const;
const seriCuisine = {
  label: '宮城県 宮城旬鮮探訪 ｜ せり鍋',
  url: 'https://shunsentanbou.pref.miyagi.jp/feature/detail_105.html',
} as const;
const kahokuSeri = {
  label: '農林水産省 ｜ 地理的表示登録「河北せり」',
  url: 'https://www.maff.go.jp/j/shokusan/gi_act/register/0104/index.html',
} as const;
const camelliaReference = {
  label: '森林総合研究所 四国支所 ｜ ヤブツバキ',
  url: 'https://www.ffpri.go.jp/skk/kenkyushokai/sikokudoshokubutu/yabutubaki.html',
} as const;

function palacePhoto(source: GuidePhoto['source'], description: string, article: GuideSource): GuidePhoto {
  return {
    source,
    description,
    credit: {
      author: '環境省',
      original: { label: '写真の掲載記事', url: article.url },
      license: { label: '環境省の利用条件（PDL 1.0）', url: 'https://www.env.go.jp/mail.html' },
    },
  };
}

const yatsudeFlowers = palacePhoto(
  require('../../assets/field-guide/yatsude-flowers.jpg'),
  'ヤツデの小さな白い花。一つの丸いまとまりを近くから写した写真。',
  palaceYatsude,
);
const nishikigiFoliage = palacePhoto(
  require('../../assets/field-guide/nishikigi-foliage.jpg'),
  '園路のそばで葉が赤く色づいたニシキギ。',
  palaceNishikigi,
);
const nishikigiWings: GuidePhoto = {
  source: require('../../assets/field-guide/nishikigi-wings.jpg'),
  description: 'ニシキギの枝。枝に沿ってコルク質の板状の翼が伸びています。',
  credit: {
    author: 'AnRo0002',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:20150320Euonymus_alatus2.jpg' },
    license: cc0,
  },
};
const goshuyuFruit = palacePhoto(
  require('../../assets/field-guide/goshuyu-autumn.jpg'),
  '秋のゴシュユ。赤みを帯びた小さな実が集まっています。',
  palaceGoshuyu,
);
const sanshuyuFruit = palacePhoto(
  require('../../assets/field-guide/sanshuyu-fruit.jpg'),
  'サンシュユのつやのある、細長い赤い実。',
  palaceSanshuyu,
);
const seriNabePhoto: GuidePhoto = {
  source: require('../../assets/field-guide/seri-nabe.jpg'),
  description: '緑のせりが鍋いっぱいにのった仙台のせり鍋。',
  credit: {
    author: 'Hanabishi',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Serinabe.jpg' },
    license: cc0,
  },
};

export const FIELD_GUIDE_DEEP_READINGS: readonly FieldReading[] = [
  {
    id: 'winter-shade',
    kind: 'tip',
    title: '木陰の白、葉のあいだの赤',
    summary: '晩秋のヤツデと、冬から春のヤブツバキ。少し歩幅をゆるめると見えてくる花の話。',
    opening: [
      '木陰のヤツデに、白い球が浮かぶように見える時期があります。',
      'それから季節が進むと、今度はヤブツバキの葉のあいだに深い赤。花の少ない季節にも、目を向ける先はあります。',
    ],
    searchTerms: ['ヤツデ', 'ヤブツバキ', '冬', '木陰', '季節の観察', '白い花', '赤い花'],
    relatedIds: ['yatsude', 'camellia', 'fallen-flowers', 'field-journal'],
    photo: yatsudeFlowers,
    note: wildPlantNote,
    sections: [
      {
        title: '白い球に、そっと目を寄せる',
        paragraphs: [
          'ヤツデの写真を拡大すると、白い球の中に、小さな花が一つずつ見えてきます。柄の先に花があり、その柄は中心から外へ伸びています。',
          '次に公園で出会ったら、まず大きな葉、それから枝の先。視線を少し上げるだけで、一株の見え方が変わります。',
        ],
      },
      {
        title: '赤を見つけたら、足元も',
        paragraphs: [
          'ヤブツバキは冬も葉が残る木です。開いた赤い花が葉に隠れていることもあります。',
          '木を見上げたあとに、足元へ。花の形を保ったまま自然に落ちたものがあれば、枝にある花と置き場所の違いも含めて記録できます。',
        ],
        photo: camelliaPhoto,
      },
      {
        title: '同じ道を、もう一度',
        paragraphs: ['歩いた日と、白や赤をどの高さで見つけたか。それだけを手帳に残して、別の季節に同じ道を歩くと、前の写真の続きが撮れることがあります。'],
      },
    ],
    sources: [palaceYatsude, camelliaReference],
  },
  {
    id: 'seri-winter-table',
    kind: 'culture',
    title: '冬のせり、根まで味わう鍋',
    summary: '葉と茎、根で食感が変わる宮城のせり鍋。秋冬の「根せり」と春のせりを知る。',
    opening: [
      '鍋のふたを開けると、せりの緑が目に入ります。',
      '宮城のせり鍋では、葉や茎に混じって白い根も。店先に根つきのせりが並ぶ季節の話です。',
    ],
    searchTerms: ['根せり', '芹', '河北せり', '仙台せり鍋', '宮城', '食文化', '冬の食卓'],
    relatedIds: ['seri-nabe', 'seri', 'seri-yogoshi'],
    photo: seriNabePhoto,
    note: '料理には食用として販売されているせりを使います。根は食べる用途で根つきで売られているものを選びましょう。',
    sections: [
      {
        title: '秋冬の束には、根がついている',
        paragraphs: [
          '宮城の河北せりでは、秋冬に根つきで出回る「根せり」と、春に茎葉を中心に出荷するせりがあります。季節が変わると、同じ産地のせりでも売り場で出会う姿が違います。',
          'せり鍋の写真では、葉の緑と細長い茎が重なっています。食卓では根まで使う作り方があり、ひと束の中で違う食感を味わえます。',
        ],
      },
      {
        title: '茎と葉は、鍋の仕上げに',
        paragraphs: [
          '家庭の鍋なら、まず鶏肉と豆腐をだしで。せりの茎や葉は仕上げに加えます。',
          'だしが煮えるあいだに、食材の表示をひと目。店で買ったせりを使うレシピと、水辺の植物を眺める読みものを、続けて開けます。',
        ],
      },
    ],
    sources: [seriCuisine, kahokuSeri, waterDropwortSafety],
  },
  {
    id: 'yatsude',
    kind: 'plant',
    title: 'ヤツデの花がつくる白い球',
    scientificName: 'Fatsia japonica',
    summary: '大きな葉の上に、白い花の小さな集まり。木陰で見つかる二つの形。',
    opening: [
      '手のひらのようなヤツデの葉。その上をよく見ると、白い花が丸く集まっています。',
      '枝先だけを写真で見たときと、葉まで入れて見たとき。印象がずいぶん違う木です。',
    ],
    searchTerms: ['八手', '天狗の羽団扇', '白い花', '散形花序', '晩秋'],
    relatedIds: ['flower-details', 'camellia', 'nishikigi'],
    observation: {
      timing: '晩秋から初冬に白い花の集まり',
      seasons: ['秋', '冬'],
      habitat: '木陰や公園の植え込み',
      feature: '深く切れ込んだ大きな葉と、球のように集まる小花',
      environment: 'woodland',
    },
    photo: yatsudeFlowers,
    note: wildPlantNote,
    sections: [
      {
        title: '白い球の中をのぞく',
        paragraphs: [
          '丸いひとまとまりを拡大すると、中心の近くから小さな花の柄が放射状に伸びています。その先に一輪ずつ、白い花。',
          '枝先には丸いまとまりがいくつもあります。一つの球に寄ってから、木全体に視線を戻すと、つき方が見えてきます。',
        ],
      },
      {
        title: '葉の切れ込みをたどる',
        paragraphs: [
          '花を見たあと、今度は少し引いた写真へ。右下の大きな葉は、中心の近くまで切れ込んでいます。',
          '葉を撮るなら、縁のアップに加えて、葉柄から先までをもう一枚。切れ込みの深さが伝わります。',
        ],
        photo: palacePhoto(
          require('../../assets/field-guide/yatsude-leaves.jpg'),
          '白い花をつけたヤツデの全景。右下に深く切れ込む大きな葉が見えます。',
          palaceYatsude,
        ),
      },
      { title: '園路で、少し待つ', paragraphs: ['北の丸公園の記録には、花を訪ねる虫の話もあります。同じ花をしばらく眺めて、何か立ち寄ったら、その日の時刻や天気だけを添えておきます。'] },
    ],
    sources: [
      palaceYatsude,
      { label: '森林総合研究所 九州支所 ｜ ヤツデ', url: 'https://www.ffpri.go.jp/kys/business/jumokuen/jumoku/zukan/yatude.html' },
    ],
  },
  {
    id: 'nishikigi',
    kind: 'plant',
    title: 'ニシキギの紅葉と枝の翼',
    scientificName: 'Euonymus alatus',
    summary: '赤い葉が落ちたあと、枝に沿って残る「翼」を見にいく。',
    opening: [
      '北の丸公園のモミジ通り。その向かいでも、ニシキギの葉が赤くなります。',
      '葉に目を奪われる季節ですが、この木には落葉のあとに見やすくなる形があります。',
    ],
    searchTerms: ['錦木', '紅葉', 'コルク質', '枝の翼', '落葉'],
    relatedIds: ['winter-branch-photos', 'yatsude', 'sanshuyu'],
    observation: {
      timing: '秋は紅葉、落葉後は枝の翼',
      seasons: ['秋', '冬'],
      habitat: '庭園や公園の植栽',
      feature: '細い枝に沿って伸びるコルク質の翼',
      environment: 'display',
    },
    photo: nishikigiFoliage,
    note: wildPlantNote,
    sections: [
      { title: '赤い葉と、木の輪郭', paragraphs: ['北の丸公園の写真では、色づいた葉の下で細い幹が何本も見えます。葉の色に寄る前に、木が地面からどう広がっているかを一枚残しておくと、冬の姿へつながります。'] },
      {
        title: '枝に沿う、薄い板',
        paragraphs: [
          '細い枝に沿うコルク質の板を「翼」と呼びます。写真では枝の縁から張り出したところが、明るい背景に浮かび上がっています。',
          '見る位置を少しずらすと、翼の表面が見えたり、薄い断面だけに見えたりします。',
        ],
        photo: nishikigiWings,
      },
      { title: 'また同じ株の前へ', paragraphs: ['葉が落ちたら、秋と同じ園路から。名札と木の全景を残しておけば、紅葉の写真で見えなかった枝を、冬の一枚で探せます。'] },
    ],
    sources: [palaceNishikigi, nishikigiReference],
  },
  {
    id: 'goshuyu',
    kind: 'plant',
    title: 'ゴシュユ、夏と秋の実',
    scientificName: 'Tetradium ruticarpum',
    summary: '夏の黄緑から、秋の赤紫へ。ゴシュユの実を二枚の写真でたどる。',
    opening: [
      '小さな実がいくつも集まり、表面には細かな凹凸。',
      '北の丸公園のゴシュユです。秋の写真を見てから夏へさかのぼると、形を残したまま色が変わっていくのが分かります。',
    ],
    searchTerms: ['呉茱萸', '薬用植物', '生薬', 'ミカン科', 'カラハジカミ'],
    relatedIds: ['sanshuyu', 'goshuyu-and-sanshuyu', 'botanical-drug-names'],
    observation: {
      timing: '夏は緑の実、秋は赤みを帯びた実',
      seasons: ['夏', '秋'],
      habitat: '薬用植物園や公園の栽培展示',
      feature: '表面に凹凸のある小さな実が枝先でまとまる',
      environment: 'display',
    },
    photo: goshuyuFruit,
    note: wildPlantNote,
    sections: [
      {
        title: '実が色づく前に見えるもの',
        paragraphs: ['夏の実は黄緑色。葉と似た色に見えても、近くからの写真では、いくつもの丸い実がまとまっている輪郭を追えます。'],
        photo: palacePhoto(
          require('../../assets/field-guide/goshuyu-green.jpg'),
          '夏に撮影されたゴシュユ。黄緑色の小さな実が集まっています。',
          palaceGoshuyu,
        ),
      },
      { title: '秋の色になった実', paragraphs: ['秋には赤紫を帯びます。熟した実の皮が裂けて、黒い種がのぞくことも。色だけを覚えるより、日付と一緒に残しておくと、次の年の写真と比べられます。'] },
      { title: '名札から、呉茱萸へ', paragraphs: ['実に由来する生薬の名は「呉茱萸」。薬用植物園の資料には、この漢字と木の学名が別々に並びます。似た音の「サンシュユ」をたどると、別の木の写真に出会います。'] },
    ],
    sources: [palaceGoshuyu, goshuyuReference, wildPlantSafety],
  },
  {
    id: 'sanshuyu',
    kind: 'plant',
    title: 'サンシュユ、春の黄と秋の赤',
    scientificName: 'Cornus officinalis',
    summary: '葉が開く前の黄色い花と、秋の細長い赤い実。「秋珊瑚」の名で親しまれる木。',
    opening: [
      '春先の枝に黄色い小花がひらき、秋には同じ木に赤い実がつきます。',
      '春と秋の写真を机の上に並べたら、まず枝の線をたどってみたくなる木です。',
    ],
    searchTerms: ['山茱萸', '秋珊瑚', 'アキサンゴ', 'ハルコガネバナ', '薬用植物'],
    relatedIds: ['goshuyu', 'goshuyu-and-sanshuyu', 'after-the-flower'],
    observation: {
      timing: '春先に黄色い花、秋に赤い実',
      seasons: ['春', '秋'],
      habitat: '庭園や薬用植物園の栽培展示',
      feature: '枝先にまとまる黄色い小花と、つやのある細長い実',
      environment: 'display',
    },
    photo: sanshuyuFruit,
    note: wildPlantNote,
    sections: [
      {
        title: '葉が開く前の枝を見る',
        paragraphs: ['葉がまだ開いていない枝に、小さな黄色い花が房になってつきます。一房の写真では花の形がよく分かり、少し引くと枝につく房の間隔が見えてきます。'],
        photo: {
          source: require('../../assets/field-guide/sanshuyu-flowers.jpg'),
          description: '春のサンシュユ。枝に沿って、黄色い小さな花が束になって開いています。',
          credit: {
            author: 'Shuvaev',
            original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cornus_officinalis,_Morris_Arboretum_03.jpg' },
            license: ccBySa4,
          },
        },
      },
      { title: '秋珊瑚と呼ばれるころ', paragraphs: ['細長い赤い実にはつやがあり、葉の間から光を返します。その姿に付いた名が「秋珊瑚（あきさんご）」。写真では、実がどこに付いているかまで見てみてください。'] },
      { title: '春の写真の隣に', paragraphs: ['植物園で名札を見つけた木なら、秋にも同じ枝の周りを見直せます。日付と木の名を残しておくだけで、二枚が一つの観察記録になります。'] },
    ],
    sources: [palaceSanshuyu, sanshuyuReference],
  },
  {
    id: 'seri',
    kind: 'plant',
    title: '水辺に育つセリと、店頭のせり',
    scientificName: 'Oenanthe javanica',
    summary: '水辺で見るセリと、冬の売り場に並ぶせり。観察から食文化へ。',
    opening: [
      '水辺のセリは、少し離れて眺めると緑のひとまとまり。写真の中では、一枚の葉がいくつかの小葉に分かれているのが分かります。',
      '料理の話は売り場から。宮城には、根つきで出回る季節のせりがあります。',
    ],
    searchTerms: ['芹', 'せり鍋', '河北せり', '根せり', 'ドクゼリ', '春の七草'],
    relatedIds: ['seri-nabe', 'seri-yogoshi', 'nanakusa-porridge', 'wild-lookalikes'],
    observation: {
      timing: '春は葉、夏は白い小花の集まり',
      seasons: ['春', '夏'],
      habitat: '湿った土地や水辺',
      feature: 'いくつかの小葉に分かれる葉と、花茎の先に集まる白い小花',
      environment: 'wetland',
    },
    photo: {
      source: require('../../assets/field-guide/seri.jpg'),
      description: 'セリの葉が一面に伸びた栽培展示。葉がいくつかの小葉に分かれています。',
      credit: {
        author: 'KENPEI',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Oenanthe_javanica1.jpg' },
        license: ccBySa3,
      },
    },
    note: wildPlantNote,
    sections: [
      { title: '葉のつながりを残す', paragraphs: ['葉の形が見える写真を一枚。次は、茎のどこからその葉が伸びるか分かるところまで引いてみます。夏なら白い小花の集まりが見えることも。水際を歩かず、通行できる園路や木道から眺めます。'] },
      { title: '台所で出会う、秋冬のせり', paragraphs: ['宮城の河北せりでは、秋冬に根つきで出回るせりと、春に茎や葉を中心に出荷するせりがあります。手に取るときは、売り場で用途と食べる部位の表示を確かめます。'] },
      { title: '観察と料理を分ける', paragraphs: ['厚生労働省は、野外で採ったドクゼリをセリと誤認した食中毒事例を紹介しています。野外で見かけた株は写真に記録し、料理には食用として販売されているせりを使いましょう。'] },
    ],
    sources: [
      waterDropwortSafety,
      kahokuSeri,
      seriCuisine,
    ],
  },
  {
    id: 'seri-nabe',
    kind: 'recipe',
    title: '市販のせりと鶏肉の鍋',
    summary: 'だしを含んだ鶏肉と豆腐に、せりは仕上げに。宮城の鍋を家の台所で。',
    opening: [
      'せりの茎と葉を入れるのは仕上げ。先に鶏と豆腐の鍋を煮て、食卓へ運ぶころに緑を加えます。',
      '宮城のせり鍋を手がかりにした、二人分の作り方です。',
    ],
    searchTerms: ['芹', '仙台', 'せり鍋', 'セリ鍋', '根せり', '河北せり', '冬の鍋'],
    relatedIds: ['seri-winter-table', 'seri', 'seri-yogoshi', 'ginger-yudofu'],
    photo: seriNabePhoto,
    note: 'せりは食用として販売されているものを使ってください。根を使うときは食べる用途で根つきで販売されている製品を選んでください。',
    yield: '2人分',
    ingredients: ['せり 1束', '鶏もも肉 200 g', '木綿豆腐 150 g', 'だし汁 500 mL', 'しょうゆ 大さじ1と1/2', 'みりん 大さじ1'],
    steps: [
      'せりの茎と葉を流水でよく洗い、食べやすい長さに切る。食べる用途で売られている根を使う場合は、根の間の泥も流水でよく洗い落とす。',
      '豆腐を食べやすく切る。鶏肉を一口大に切ったら手と器具を洗い、加熱済みの食材には別の器具を使う。',
      'だし汁・しょうゆ・みりんを鍋に入れて煮立て、鶏肉と豆腐を加える。鶏肉は中心が75℃以上で1分以上になるまで加熱する。',
      '根を使う場合は先に鍋へ加えて火を通す。せりの茎と葉を最後に加えてさっと煮る。',
    ],
    tip: 'せりは食べる分ずつ鍋に加えると、葉と茎の食感の違いを楽しめます。',
    sources: [
      seriCuisine,
      { label: '農林水産省 ｜ 鶏肉の加熱と調理器具の扱い', url: 'https://www.maff.go.jp/j/fs/campylobacter.html' },
      waterDropwortSafety,
      foodHygiene,
    ],
  },
  {
    id: 'goshuyu-and-sanshuyu',
    kind: 'culture',
    title: '「茱萸」がつく二つの木',
    summary: '名札では似ていて、実を並べると印象が違う。ゴシュユとサンシュユの話。',
    opening: [
      '呉茱萸と山茱萸。薬用植物園の名札で、よく似た字に出会います。',
      '名前を声に出したら、秋の写真も並べてみます。二つの木の違いが、実のつき方に表れています。',
    ],
    searchTerms: ['呉茱萸', '山茱萸', 'ごしゅゆ', 'さんしゅゆ', '生薬名', '植物名', '漢字'],
    relatedIds: ['goshuyu', 'sanshuyu', 'botanical-drug-names', 'gardenia'],
    photo: goshuyuFruit,
    note: wildPlantNote,
    sections: [
      {
        title: '呉茱萸は、粒が枝先に集まる',
        paragraphs: [
          '先に見ているのはゴシュユ。赤みを帯びた小さな実が詰まり、粒の表面には凹凸があります。ミカン科の木です。',
          '薬用植物園の資料を開くと、写真のそばに植物の学名があり、生薬名は別の欄にあります。',
        ],
      },
      {
        title: '山茱萸は、細長い実に光が当たる',
        paragraphs: [
          'こちらはミズキ科のサンシュユ。つやのある赤い実が枝についています。',
          '春の姿も気になったら、下の読みものへ。葉が出る前の枝に咲く、黄色い花の写真があります。',
        ],
        photo: sanshuyuFruit,
      },
      { title: '名札に戻って読み直す', paragraphs: ['実の写真を見たあとで、展示名の読みと学名、資料にある生薬名を書き分けてみます。名前が似ていても、出典をたどれば、それぞれの木の記録として見返せます。'] },
    ],
    sources: [goshuyuReference, sanshuyuReference, palaceGoshuyu, palaceSanshuyu],
  },
  {
    id: 'winter-branch-photos',
    kind: 'tip',
    title: '冬の枝を、全景と横顔で撮る',
    summary: '葉が落ちた木にも写したいものがある。引きの一枚と、枝を近くからの一枚。',
    opening: [
      '秋に赤い葉を撮った木へ、冬にもう一度。',
      '葉のあいだから見えていた枝が、今度は写真の真ん中に来ます。ニシキギなら、縁に沿う薄い翼も写せます。',
    ],
    searchTerms: ['枝', '冬芽', '節', '翼', '落葉', '撮影', '観察ノート'],
    relatedIds: ['nishikigi', 'after-the-flower', 'observation-photos', 'field-journal'],
    photo: nishikigiWings,
    note: wildPlantNote,
    next: 'camera',
    sections: [
      { title: 'まず、どんな木だったか', paragraphs: ['園路から少し引いて、枝がどこから広がるかまで画面に入れます。名札があれば、読める写真も一枚。後から枝のアップだけを開いたときに役立ちます。'] },
      { title: '枝の横顔に寄る', paragraphs: ['翼の輪郭が出る角度を探します。特徴のあるところだけに寄りすぎず、その前後の枝も少し入れると、どこについているかが伝わります。'] },
      { title: '秋の一枚と並べてみる', paragraphs: ['同じ向きから撮った秋の写真があったら、隣に置いてみます。赤い葉の奥に冬に撮った枝を見つけると、歩いた道の記憶も少し戻ってきます。'], photo: nishikigiFoliage },
    ],
    sources: [nishikigiReference, palaceNishikigi],
  },
];
