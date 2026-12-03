import type { FieldReading, GuidePhoto, GuideSource } from './fieldGuide';
import { cc0, ccBySa3, ccBySa4, foodHygiene, wildPlantNote, wildPlantSafety } from './fieldGuideReferences';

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

export const FIELD_GUIDE_DEEP_READINGS: readonly FieldReading[] = [
  {
    id: 'yatsude',
    kind: 'plant',
    title: 'ヤツデの花がつくる白い球',
    scientificName: 'Fatsia japonica',
    summary: '手のひらのような大きな葉と、枝先の小さな白い花。全景と接写で見比べます。',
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
      { title: '一つの白い球にいくつもの花', paragraphs: ['枝先を双眼鏡やカメラで見ると、小さな花の柄が一つの点から放射状に伸びています。丸いまとまりが幾つも枝分かれしてつくので、一つの球と木全体の二つの縮尺で見ると構造が分かります。'] },
      {
        title: '葉の切れ込みをたどる',
        paragraphs: ['手のひらを広げたような葉には、中心に近いところまで切れ込みがあります。葉の縁だけを拡大した写真と、葉柄から葉先まで入った写真を並べると、全体の形を読み取れます。'],
        photo: palacePhoto(
          require('../../assets/field-guide/yatsude-leaves.jpg'),
          '白い花をつけたヤツデの全景。右下に深く切れ込む大きな葉が見えます。',
          palaceYatsude,
        ),
      },
      { title: '花壇に入らず、訪れる虫を待つ', paragraphs: ['北の丸公園では花に訪れる昆虫も観察されています。園路から同じ花の集まりを少し眺め、虫が立ち寄った時刻や天気をメモすると、別の日の記録とも比べられます。'] },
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
    summary: '赤い葉の奥に、枝に沿って張り出す「翼」。葉が落ちたあとの楽しみ方も。',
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
      { title: '紅葉した木を全体から見る', paragraphs: ['北の丸公園では、モミジ通りの向かいにあるニシキギが色づく様子が記録されています。葉の色に加えて、幹の太さや、地面から枝がどのように広がっているかを引きの写真に残しておきましょう。'] },
      { title: '枝を横から見る', paragraphs: ['ニシキギの枝には、コルク質の薄い板が枝に沿って伸びることがあります。これを「翼」と呼びます。背景に空や明るい地面が来る角度から見ると、枝の本体と翼の輪郭が追いやすくなります。'], photo: nishikigiWings },
      { title: '落葉後も同じ株を追う', paragraphs: ['葉が落ちたあとに同じ株を園路から見直すと、秋には葉に隠れていた枝の形が見えてきます。名札と全景を併せて残すと、枝の写真を後から見比べられます。'] },
    ],
    sources: [palaceNishikigi, nishikigiReference],
  },
  {
    id: 'goshuyu',
    kind: 'plant',
    title: 'ゴシュユ、夏と秋の実',
    scientificName: 'Tetradium ruticarpum',
    summary: '緑の実が集まる夏から、赤みを帯びる秋へ。ミカン科の木の実を写真で追います。',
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
        paragraphs: ['夏の実には黄緑色で小さな凹凸が見えます。色が似ている葉や枝と一緒に、実がどんな形にまとまってつくかを見てみましょう。'],
        photo: palacePhoto(
          require('../../assets/field-guide/goshuyu-green.jpg'),
          '夏に撮影されたゴシュユ。黄緑色の小さな実が集まっています。',
          palaceGoshuyu,
        ),
      },
      { title: '熟した実に注目する', paragraphs: ['秋には実が赤紫を帯び、熟すと果皮が裂けて黒い種が見えることがあります。写真の日付と実の色を併記すると、季節ごとの変化を残せます。'] },
      { title: '生薬の資料で読む漢字', paragraphs: ['ゴシュユの実に由来する生薬は「呉茱萸」と書きます。薬用植物園の資料には、植物の学名と生薬名が別々に載っています。名札を起点に調べると、似た読みの名前も整理できます。'] },
    ],
    sources: [palaceGoshuyu, goshuyuReference, wildPlantSafety],
  },
  {
    id: 'sanshuyu',
    kind: 'plant',
    title: 'サンシュユ、春の黄と秋の赤',
    scientificName: 'Cornus officinalis',
    summary: '葉が開く前の黄色い花と、秋のつやのある細長い実。「秋珊瑚」という別名も。',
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
        paragraphs: ['春先、葉がまだ開いていない枝に、黄色い小さな花がまとまって開きます。花の一房に寄る写真と、同じ木で花の房がいくつも見える写真があると、咲き方を比べられます。'],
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
      { title: '秋に赤くなる細長い実', paragraphs: ['秋に赤い実をつける姿は「秋珊瑚（あきさんご）」の名でも親しまれています。色に加え、実の形と枝へのつき方を写真に入れておくと、赤い実をつける別の樹木を調べるときにも使えます。'] },
      { title: '同じ木の花と実を記録', paragraphs: ['植物園で名札を見つけた木は、春と秋で同じ枝の周りを見直せます。日付と名札の記録を添えると、色だけでは結びつけにくい二つの姿を整理できます。'] },
    ],
    sources: [palaceSanshuyu, sanshuyuReference],
  },
  {
    id: 'seri',
    kind: 'plant',
    title: '水辺に育つセリと、店頭のせり',
    scientificName: 'Oenanthe javanica',
    summary: '水辺で見られるセリの姿と、冬に出回る栽培せり。料理の食材は販売時の表示で選びます。',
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
      { title: '茎と葉がつながる場所を見る', paragraphs: ['葉の形が分かる写真と、葉がどこから伸びているかが分かる全体の写真を残します。夏には白い小花が花茎の先に集まる姿も見られます。観察は通行できる園路や木道から行いましょう。'] },
      { title: '食材として出回るせり', paragraphs: ['宮城の河北せりでは、根つきで流通する秋冬のせりと、春に茎葉を中心に出荷するせりがあります。鍋物などに使うときは、売り場で用途と食べる部位の表示を確認しましょう。'] },
      { title: '観察と料理を分ける', paragraphs: ['厚生労働省は、野外で採ったドクゼリをセリと誤認した食中毒事例を紹介しています。野外で見かけた株は写真に記録し、料理には食用として販売されているせりを使いましょう。'] },
    ],
    sources: [
      waterDropwortSafety,
      { label: '農林水産省 ｜ 地理的表示登録「河北せり」', url: 'https://www.maff.go.jp/j/shokusan/gi_act/register/0104/index.html' },
      seriCuisine,
    ],
  },
  {
    id: 'seri-nabe',
    kind: 'recipe',
    title: '市販のせりと鶏肉の鍋',
    summary: '宮城のせり鍋を家庭で。だしを吸った鶏肉と豆腐に、せりを最後に合わせます。',
    searchTerms: ['芹', '仙台', 'せり鍋', 'セリ鍋', '根せり', '河北せり', '冬の鍋'],
    relatedIds: ['seri', 'seri-yogoshi', 'ginger-yudofu'],
    photo: {
      source: require('../../assets/field-guide/seri-nabe.jpg'),
      description: '緑のせりが鍋いっぱいにのった仙台のせり鍋。宮城の料理の盛り付け例。',
      credit: {
        author: 'Hanabishi',
        original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Serinabe.jpg' },
        license: cc0,
      },
    },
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
    summary: 'ゴシュユとサンシュユ。似た名前を、実の写真と薬用植物園の名札で読み解きます。',
    searchTerms: ['呉茱萸', '山茱萸', 'ごしゅゆ', 'さんしゅゆ', '生薬名', '植物名', '漢字'],
    relatedIds: ['goshuyu', 'sanshuyu', 'botanical-drug-names', 'gardenia'],
    photo: goshuyuFruit,
    note: wildPlantNote,
    sections: [
      { title: 'ゴシュユの実は小さくまとまる', paragraphs: ['「呉茱萸」と書くゴシュユはミカン科の木です。秋の写真では、凹凸のある粒が枝の先でまとまり、赤みを帯びています。薬用植物園の資料で植物名と生薬名を見比べられます。'] },
      { title: 'サンシュユの実は細長くつやがある', paragraphs: ['「山茱萸」と書くサンシュユはミズキ科の木です。写真では細長い赤い実に光が反射しています。春は黄色い花をつけるので、季節をまたいで写真を集めるのも観察の楽しみです。'], photo: sanshuyuFruit },
      { title: '名前をたどるときは表示を書き留める', paragraphs: ['「茱萸」の字を見かけたら、展示名の読み、植物の学名、資料に記された生薬名を別々に控えてみましょう。見た目の似た実を写真だけで判断せず、出典や名札から確認すると二つの木の記録を混ぜにくくなります。'] },
    ],
    sources: [goshuyuReference, sanshuyuReference, palaceGoshuyu, palaceSanshuyu],
  },
  {
    id: 'winter-branch-photos',
    kind: 'tip',
    title: '冬の枝を、全景と横顔で撮る',
    summary: '枝の翼や節、実がついていた場所。落葉した木の写真に残したい三つの手がかり。',
    searchTerms: ['枝', '冬芽', '節', '翼', '落葉', '撮影', '観察ノート'],
    relatedIds: ['nishikigi', 'after-the-flower', 'observation-photos', 'field-journal'],
    photo: nishikigiWings,
    note: wildPlantNote,
    next: 'camera',
    sections: [
      { title: '一枚目は木の全体と足元', paragraphs: ['園路から少し引いて、枝の広がりと幹の立ち上がりを画面に収めます。園の名札を見つけたら、文字が読める写真も続けて撮っておきます。'] },
      { title: '二枚目は横から、特徴の前後まで', paragraphs: ['例のニシキギでは枝の縁に伸びる翼に注目します。輪郭が見える方向を探し、特徴のある部分とその前後の枝を一緒に写すと、どこについていたかが分かります。'] },
      { title: '三枚目には季節の変化を残す', paragraphs: ['落葉前の株と冬の枝を同じ向きから撮り、日付を控えてみましょう。写真を並べたときに光の向きや背景もそろっていると、葉の有無や枝の見え方を追いやすくなります。'], photo: nishikigiFoliage },
    ],
    sources: [nishikigiReference, palaceNishikigi],
  },
];
