import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuidePlantPhotos as photos } from './fieldGuidePlantPhotos';
import { fieldGuidePlantSources as sources, foodHygiene, recipeIllustration, wildPlantNote, wildPlantSafety } from './fieldGuideReferences';

const yuzuDaikonTradition: GuideSource = {
  label: '農林水産省 ｜ 茨城県の柚子大根',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/yuzudaikon_ibaraki.html',
};

const lotusRootTradition: GuideSource = {
  label: '農林水産省 ｜ 茨城県のれんこんのきんぴら',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/renkonnokinpira_ibaraki.html',
};

export const FIELD_GUIDE_LIVING_READINGS: readonly FieldReading[] = [
  {
    id: 'yuzu-daikon',
    kind: 'recipe',
    title: 'ユズ香る大根の甘酢和え',
    summary: '大根の薄切りに、ユズの果汁と黄色い皮を合わせる冬の小鉢。',
    searchTerms: ['柚子', 'ゆず', '柚子大根', '甘酢', 'だいこん', '冬の副菜', '茨城'],
    relatedIds: ['yuzu', 'winter-solstice-yuzu'],
    photo: {
      source: require('../../assets/field-guide/yuzu-daikon.jpg'),
      description: recipeIllustration,
    },
    note: '食用として販売されている大根と、皮も料理に使えるユズを使います。調理後は冷蔵し、早めに食べましょう。',
    yield: '2人分',
    ingredients: [
      '大根 200g',
      '塩 小さじ1/4',
      '米酢 大さじ1',
      '砂糖 小さじ2',
      'ユズの果汁 小さじ1',
      'ユズの黄色い皮 少々',
    ],
    steps: [
      '大根とユズを流水で洗います。大根は皮をむいて薄いいちょう切りにし、塩をまぶします。5分ほど置いたら、出た水気を絞ります。',
      'ユズの皮は黄色い表面を少し取って細切りにします。果汁を搾り、種を除きます。',
      '米酢、砂糖、果汁を混ぜ、大根と細切りの皮を和えます。食べるまで冷蔵庫に入れておきます。',
    ],
    tip: '茨城県に伝わる柚子大根を参考にした少量の副菜です。皮を細く切ると、少量でも全体に香りが行き渡ります。',
    sources: [yuzuDaikonTradition, foodHygiene],
  },
  {
    id: 'aobana-paper',
    kind: 'culture',
    title: 'ツユクサの仲間が支えた青花紙',
    summary: '滋賀県草津の染織文化。栽培した「あおばな」の青を、布の下絵に使う。',
    searchTerms: ['青花紙', 'あおばながみ', 'オオボウシバナ', '草津', '滋賀', '友禅', '染め物', '下絵'],
    relatedIds: ['dayflower', 'flower-details'],
    photo: photos.aobana,
    sections: [
      {
        title: '草津で受け継がれてきた花',
        paragraphs: ['「あおばな」は、ツユクサの変種で青い花びらが大きいオオボウシバナです。滋賀県草津市では、江戸時代から青花紙の材料として栽培が続いてきました。身近なツユクサと、染織のために育てられた花に、青い花びらの共通点が見えます。'],
        photo: photos.dayflower,
      },
      {
        title: '水で消える青を下絵に',
        paragraphs: ['花の色素を染み込ませた和紙が青花紙です。水で落ちやすい青を利用し、友禅染や絞り染めで模様の下絵を描く道具として用いられました。草津市の資料では、浮世絵の青色にも使われたことが紹介されています。'],
      },
      {
        title: '花が開く時間と仕事の時間',
        paragraphs: ['あおばなの花は早朝に開き、昼ごろにはしぼみます。青花紙を支えた農家の花摘みが早朝から始まるのは、この短い開花時間に合わせるためでした。植物の一日の変化が、染織の道具づくりにもつながっています。'],
      },
    ],
    sources: [
      { label: '草津市 ｜ 染織技術を支える青花紙', url: 'https://www.city.kusatsu.shiga.jp/kusatsujuku/gakumonjo/aobanagami.html' },
      sources.dayflower,
    ],
  },
  {
    id: 'three-leaflets',
    kind: 'tip',
    title: '三つ葉の輪郭を写真で見比べる',
    summary: 'カタバミとシロツメクサ。小葉の数が同じときは、先の形と花に注目。',
    searchTerms: ['三小葉', '複葉', 'カタバミ', 'クローバー', 'シロツメクサ', '小葉', 'ハート形'],
    relatedIds: ['wood-sorrel', 'white-clover', 'mitsuba'],
    photo: photos.woodSorrelLeaf,
    note: wildPlantNote,
    sections: [
      {
        title: 'カタバミは小葉の先に切れ込み',
        paragraphs: ['まず、一枚の葉の柄がどこまで続くかを見ます。カタバミでは、その先に3枚の小葉が集まり、小葉の先にくっきりしたくぼみがあります。葉が開いているときは、上から輪郭を写せます。'],
      },
      {
        title: 'シロツメクサは丸みのある小葉',
        paragraphs: ['シロツメクサも、ふつう一枚の葉に小葉が3枚あります。よく見られる白い弧のような模様には個体差があります。丸みのある輪郭や、白い小花が球のように集まる姿を合わせて見ましょう。'],
        photo: photos.whiteCloverLeaf,
      },
      {
        title: '葉から同じ株の花まで',
        paragraphs: ['葉が重なり合っていると、別の草の花を一緒に写すことがあります。少し離れて株のつながりが分かる写真を先に撮り、次に小葉の輪郭へ寄ります。カタバミでは黄色い花、シロツメクサでは白い花の集まりが観察の手がかりになります。'],
      },
    ],
    sources: [sources.woodSorrel, sources.whiteClover, sources.cloverHistory, wildPlantSafety],
  },
  {
    id: 'lotus-root-kinpira',
    kind: 'recipe',
    title: 'レンコンのごまきんぴら',
    summary: 'レンコンの穴が見える輪切りを、ごま油と甘辛い味付けで炒める。',
    searchTerms: ['蓮根', 'れんこん', 'きんぴら', '茨城', '副菜', 'ごま'],
    relatedIds: ['lotus-root-holes', 'lotus'],
    photo: {
      source: require('../../assets/field-guide/lotus-root-kinpira.jpg'),
      description: recipeIllustration,
    },
    note: '食用として販売されているレンコンを使います。流水で洗い、食べる前に十分加熱しましょう。',
    yield: '2人分',
    ingredients: [
      'レンコン 150g',
      'ごま油 小さじ2',
      'しょうゆ 小さじ2',
      'みりん 小さじ2',
      '砂糖 小さじ1',
      '白いりごま 小さじ1',
    ],
    steps: [
      'レンコンをよく洗い、皮をむいて薄い輪切りにします。大きければ半月切りにして、水気を拭きます。',
      'フライパンにごま油を入れて中火で熱し、レンコンを広げて炒めます。途中で返し、全体に火を通します。',
      'しょうゆ、みりん、砂糖を加え、汁気がほぼなくなるまで炒め合わせます。火を止めて白いりごまを振ります。',
    ],
    tip: '茨城県のれんこんのきんぴらを参考にした家庭向けの一皿です。厚みをそろえると火の通りがそろいます。',
    sources: [lotusRootTradition, foodHygiene],
  },
  {
    id: 'lotus-root-holes',
    kind: 'culture',
    title: 'レンコンの穴はどこにつながる？',
    summary: '台所で見える断面から、池で育つハスの仕組みや茨城の郷土料理へ。',
    searchTerms: ['蓮根', 'れんこん', '穴', '通気組織', '地下茎', '茨城', '郷土料理', '見通し'],
    relatedIds: ['lotus', 'lotus-root-kinpira', 'after-the-flower'],
    photo: photos.lotusRoot,
    sections: [
      {
        title: '輪切りに見える空気の通り道',
        paragraphs: ['レンコンは、ハスが泥の中に伸ばす地下茎です。断面に並ぶ穴は、葉の柄から地下茎へ続く通気組織（つうきそしき）の一部です。空気を通す仕組みが、水分の多い環境で育つハスを支えています。'],
      },
      {
        title: '茨城で親しまれるきんぴら',
        paragraphs: ['茨城県の郷土料理には、レンコンを薄く切って炒めるきんぴらがあります。油と甘辛い味付けで、シャキッとした歯触りが残る一品です。穴から先が見える姿にちなみ、レンコンは縁起物としても用いられてきました。'],
      },
      {
        title: '池と台所で見える二つの姿',
        paragraphs: ['夏に池で見られるのは水上の葉や花です。家で市販のレンコンを調理するときは、切る前の節と輪切りに見える穴を写真に残して、植物図鑑の水上の姿と見比べられます。'],
        photo: photos.lotus,
      },
    ],
    sources: [
      sources.lotusLeaf,
      { label: '国立国会図書館 レファレンス協同データベース ｜ レンコンの穴', url: 'https://crd.ndl.go.jp/reference/entry/index.php?id=1000136530&page=ref_view' },
      lotusRootTradition,
    ],
  },
  {
    id: 'flower-details',
    kind: 'tip',
    title: '一輪に見える花を拡大する',
    summary: 'ツユクサの一輪とシロツメクサの花の集まり。花びらがどこから出ているかを見る。',
    searchTerms: ['花弁', '花びら', '花序', '小花', 'ツユクサ', 'シロツメクサ', 'ドクダミ', '接写'],
    relatedIds: ['dayflower', 'white-clover', 'dokudami'],
    photo: photos.dayflowerFlower,
    note: '園路など足元の安全な場所から、花をそのままの向きで観察しましょう。',
    sections: [
      {
        title: 'ツユクサは青の下に白',
        paragraphs: ['ツユクサの一輪には、青い大きな花びら2枚と、下側の小さな白い花びら1枚があります。上からの写真では青が目立つので、正面から見える位置でもう一枚撮ると、大きさの違いを比べられます。'],
      },
      {
        title: 'シロツメクサは小さい花がまとまる',
        paragraphs: ['丸い白い部分をよく見ると、小さな花がいくつも並び、少しずつ向きが異なります。球の中心まで見える写真と、外側の花がよく見える斜めからの写真を並べてみましょう。'],
        photo: photos.whiteCloverFlower,
      },
      {
        title: '全体の写真も一枚残す',
        paragraphs: ['花の近くに寄った写真と、花が茎のどこにつくか分かる写真を同じ日に残しておくと、後で花の集まり方を見返せます。ドクダミには花びらのように見える白い部分があるので、花の中心も拡大してみましょう。'],
      },
    ],
    sources: [
      sources.dayflower,
      sources.whiteClover,
      { label: '森林総合研究所 多摩森林科学園 ｜ ドクダミ', url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/dokudami.html' },
    ],
  },
  {
    id: 'mitsuba-egg-soup',
    kind: 'recipe',
    title: 'ミツバのかきたま汁',
    summary: 'だしの中で卵をふんわり固め、ミツバの香りを添える。',
    searchTerms: ['三つ葉', 'みつば', '卵', 'たまご', 'かき玉', '吸い物', '汁物'],
    relatedIds: ['mitsuba'],
    photo: {
      source: require('../../assets/field-guide/mitsuba-egg-soup.jpg'),
      description: recipeIllustration,
    },
    note: '食用として販売されているミツバを使い、卵は全体が固まるまで十分に加熱します。',
    yield: '2人分',
    ingredients: [
      'ミツバ 15g',
      '卵 1個',
      'だし 400mL',
      '薄口しょうゆ 小さじ1',
      '塩 少々',
    ],
    steps: [
      'ミツバを流水で洗い、根元を落として2cmほどに切ります。別の器で卵を溶きます。',
      '鍋でだしを温め、しょうゆと塩で調えます。煮立っただしに溶き卵を細く回し入れます。',
      '卵が全体まで固まったら、ミツバを加えてさっと加熱し、温かいうちに盛りつけます。',
    ],
    tip: '卵を入れてすぐは大きくかき混ぜず、固まり始めてからそっと動かすと、ふんわりした形が残ります。',
    sources: [sources.mitsubaProduce, foodHygiene],
  },
  {
    id: 'winter-solstice-yuzu',
    kind: 'culture',
    title: '冬至とユズのある暮らし',
    summary: '一年で昼が最も短いころ。柚子湯や冬至かぼちゃに残る季節の習わし。',
    searchTerms: ['柚子', '冬至', 'とうじ', 'ゆずゆ', '柚子湯', '二十四節気', 'かぼちゃ'],
    relatedIds: ['yuzu', 'yuzu-daikon'],
    photo: photos.yuzu,
    sections: [
      {
        title: '冬至の柚子湯',
        paragraphs: ['冬至は二十四節気の一つで、日本では一年のうち昼の時間が最も短くなるころです。ユズを浮かべた「柚子湯」に入る習わしがあり、柚子の音を「融通」に重ねて縁起を担いだという説も伝わっています。'],
      },
      {
        title: '土地に根づく冬至の食卓',
        paragraphs: ['山形県寒河江市の資料では、貯蔵していたかぼちゃを小豆と煮る「冬至かぼちゃ」も紹介されています。同じ冬至でも、入浴や食卓にまつわる習わしは地域や家庭によってさまざまです。'],
      },
      {
        title: '香りを食卓でも楽しむ',
        paragraphs: ['黄色く熟したユズは果汁や皮が使われ、汁ものの香りづけや、冬の大根と合わせる料理にも登場します。冬至をきっかけに、地元の柚子の使い方がどんな料理や行事に残っているか調べてみましょう。'],
      },
    ],
    sources: [
      { label: '寒河江市 ｜ 冬至', url: 'https://www.city.sagae.yamagata.jp/kanko/bunka/bunkarekishi/rekishi/touji.html' },
      { label: '国立国会図書館 レファレンス協同データベース ｜ 柚子湯の由来', url: 'https://crd.ndl.go.jp/reference/entry/index.php?id=1000381623&page=ref_view' },
      yuzuDaikonTradition,
    ],
  },
  {
    id: 'after-the-flower',
    kind: 'tip',
    title: '花のあとに残る形を観察する',
    summary: 'ナズナの三角形の実と、ハスの穴に並ぶ実。咲いたあとの姿も写真に残す。',
    searchTerms: ['果実', '種子', 'ナズナ', 'ハス', '花托', '果托', '花後', '季節'],
    relatedIds: ['shepherds-purse', 'lotus', 'field-journal'],
    photo: photos.lotusFruit,
    note: '実を取らず、園路から見える姿を記録しましょう。池では柵を越えずに観察してください。',
    sections: [
      {
        title: 'ナズナの実は茎に沿って並ぶ',
        paragraphs: ['春のナズナでは、小さな花が茎の先に、平たい三角形の実がその下に見えることがあります。実の輪郭が分かる写真と、花と実の高さの違いが分かる写真を残しましょう。'],
        photo: photos.shepherdsPurseFruit,
      },
      {
        title: 'ハスの実は花の中央だった部分に',
        paragraphs: ['ハスでは花びらが落ちたあとも、じょうろの先に似た部分が中央に残ります。その穴に実が育ちます。花のころと見比べると、実が育った場所が花のどのあたりだったか分かります。'],
        photo: photos.lotus,
      },
      {
        title: '日付と見えた段階を添える',
        paragraphs: ['写真に「花あり」「花びらが落ちた」「実が見える」といった短いメモをつけます。名前が分からなくても、同じ株で見えたことを時系列に並べると、変化が分かりやすくなります。'],
      },
    ],
    sources: [sources.shepherdsPurse, sources.lotusFruit],
  },
  {
    id: 'clover-name',
    kind: 'culture',
    title: 'シロツメクサの「詰め草」',
    summary: 'ガラス製品の詰め物に使われたという渡来の話と、牧草として広がった歴史。',
    searchTerms: ['白詰草', 'クローバー', '詰め草', 'つめくさ', '渡来', 'オランダ', '牧草', '緑化'],
    relatedIds: ['white-clover', 'three-leaflets'],
    photo: photos.whiteClover,
    sections: [
      {
        title: '器を守るために詰めた草',
        paragraphs: ['「白詰草」の名は、江戸時代にオランダから運ばれたガラス製品を保護するため、箱に詰められた乾いた草に由来するという話が伝わっています。図書館の調査では、この話を紹介する複数の植物事典が挙げられています。'],
      },
      {
        title: '牧草として広がった背景',
        paragraphs: ['国立環境研究所の資料では、その後に牧草や緑化などの目的で持ち込まれたものが、各地に定着して分布を広げたと考えられています。名前の由来を伝える話と、広く見られるようになった経緯の両方が残っています。'],
      },
      {
        title: '足元の葉から人との関わりを読む',
        paragraphs: ['シロツメクサは茎が地表をはうので、開けた草地では葉がまとまって広がる様子が見られます。白い花の近くを目でたどり、葉がどんなふうに地面を覆っているか眺めてみましょう。'],
      },
    ],
    sources: [
      { label: '国立国会図書館 レファレンス協同データベース ｜ シロツメクサの渡来', url: 'https://crd.ndl.go.jp/reference/entry/index.php?id=1000308053&page=ref_view' },
      sources.cloverHistory,
    ],
  },
];
