import type { FieldReading } from './fieldGuide';
import { fieldGuidePlantPhotos as photos } from './fieldGuidePlantPhotos';
import { fieldGuidePlantSources as sources, wildPlantNote, wildPlantSafety } from './fieldGuideReferences';

export const FIELD_GUIDE_PLANT_READINGS: readonly FieldReading[] = [
  {
    id: 'yuzu',
    kind: 'plant',
    title: 'ユズの実が色づくころ',
    scientificName: 'Citrus × junos',
    summary: '緑から黄色へ。木の上で色づくユズを見て、冬至の台所まで。',
    opening: [
      '葉と似た緑だったユズが、秋から冬にかけて黄色くなります。',
      '木の上で見れば、実の凹凸が光を受けます。売り場で見れば、青ユズと黄ユズ。育つ途中の時間が、名前にも残っています。',
    ],
    searchTerms: ['柚子', 'ゆず', '青ゆず', '柑橘', 'かんきつ', '黄ゆず'],
    relatedIds: ['winter-solstice-yuzu', 'yuzu-daikon'],
    photo: photos.yuzu,
    note: wildPlantNote,
    observation: {
      timing: '秋から冬は黄色く熟した実',
      seasons: ['秋', '冬'],
      habitat: '果樹園や植物園の栽培展示',
      feature: '黄色くなる丸い実と、表面の細かな凹凸',
      environment: 'display',
    },
    sections: [
      {
        title: '黄色の中に、細かな陰影',
        paragraphs: ['熟した果皮はところどころに小さな凹凸があります。枝にとげがあるので、実には触れず、葉と一緒に見えるところから眺めます。'],
      },
      {
        title: '青ユズと黄ユズ',
        paragraphs: [
          '青ユズは熟す前に収穫された実。黄ユズは、その名の通り黄色く色づいた実です。',
          '台所では果汁も皮も活躍します。ひと切れの皮を香りづけに使うユズ大根や、冬至にちなんだ読みものもあります。',
        ],
      },
      {
        title: '産地によって時期が違う',
        paragraphs: ['岩手県の資料では、気仙地域の「北限のゆず」は11月ごろから12月ごろに収穫します。展示で見た実にも、日付を一つ添えておくと、同じ木の翌年の色づきと比べられます。'],
      },
    ],
    sources: [
      { label: 'JAグループ ｜ ユズ', url: 'https://life.ja-group.jp/food/shun/detail?id=68' },
      { label: '岩手県農業研究センター ｜ 北限のゆず生産マニュアル（PDF）', url: 'https://www.pref.iwate.jp/agri/_res/projects/project_agri/_page_/002/004/375/04_yuzu.pdf' },
      { label: 'キュー王立植物園 ｜ ユズの学名（英語）', url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A771942-1' },
    ],
  },
  {
    id: 'shepherds-purse',
    kind: 'plant',
    title: 'ナズナの小さな三角',
    scientificName: 'Capsella bursa-pastoris',
    summary: '冬の地面に広がる葉から、春に白い花と三角形の実をつける姿へ。',
    searchTerms: ['薺', 'なずな', 'ぺんぺん草', 'ペンペングサ', '春の七草', 'ロゼット', 'ハート形'],
    relatedIds: ['winter-rosettes', 'nanakusa-porridge', 'after-the-flower'],
    photo: photos.shepherdsPurseFruit,
    note: wildPlantNote,
    observation: {
      timing: '冬は地面に広がる葉、春は白い花と三角形の実',
      seasons: ['冬', '春'],
      habitat: '日当たりのよい道ばたや畑の周辺',
      feature: '茎に沿って並ぶ、平たい逆三角形の実',
      environment: 'grass',
    },
    sections: [
      {
        title: '冬は葉が地面に広がる',
        paragraphs: ['よく見られるのは、秋に芽生え、葉を地面に広げた姿で冬を越す株です。この葉の並びは「ロゼット」と呼ばれます。地面に近い葉と、茎が伸びてから出る葉では形が違うので、春の全体像も撮っておきましょう。'],
      },
      {
        title: '白い花の下に三角形の実',
        paragraphs: ['春に伸びた茎の上には、4枚の花びらの小さい白い花が咲きます。その下に平たい逆三角形の実が並びます。実を横からと正面から見比べると、厚みと輪郭の違いが分かります。'],
      },
      {
        title: '七草とぺんぺん草',
        paragraphs: ['ナズナは春の七草の一つです。「ぺんぺん草」の別名でも知られ、実の形は三味線のばちにたとえられます。名前を思い出せないときは、実の輪郭に注目してみましょう。'],
      },
    ],
    sources: [sources.shepherdsPurse, wildPlantSafety],
  },
  {
    id: 'wood-sorrel',
    kind: 'plant',
    title: 'カタバミのハート形の葉',
    scientificName: 'Oxalis corniculata',
    summary: '黄色い花と、先に切れ込みのある3枚の小葉。夜に閉じる姿も。',
    searchTerms: ['片喰', 'かたばみ', '三つ葉', 'ハート形', '就眠運動'],
    relatedIds: ['three-leaflets', 'white-clover', 'observation-photos'],
    photo: photos.woodSorrel,
    note: wildPlantNote,
    observation: {
      timing: '春から秋に黄色い花と地面をはう茎',
      seasons: ['春', '夏', '秋'],
      habitat: '日が当たる庭や道ばた',
      feature: 'ハート形の小葉が3枚と、黄色い5弁の花',
      environment: 'grass',
    },
    sections: [
      {
        title: '3枚が集まって一つの葉',
        paragraphs: ['一つの葉柄の先に小葉が3枚つきます。それぞれの小葉の先に切れ込みがあり、開いているときにハート形の輪郭がよく分かります。黄色い花を見つけたら、同じ茎につく葉と一緒に見てみましょう。'],
        photo: photos.woodSorrelLeaf,
      },
      {
        title: '葉は夜に閉じる',
        paragraphs: ['葉は夜になると小葉を折りたたみます。日中に葉が開いていた株を夕方以降に安全な場所から見られるときは、葉の角度を比べてみましょう。見やすい時間に撮った写真に、時刻も添えると変化を追えます。'],
      },
      {
        title: '地面に沿って伸びる茎',
        paragraphs: ['花や葉が地面から直接出ているように見えても、茎は地面をはうように広がります。近くの植物と混ざりやすいので、少し引いて株の広がりを写すと、葉と茎のつながりを見返せます。'],
      },
    ],
    sources: [
      sources.woodSorrel,
      { label: '中部大学 ｜ カタバミ（PDF）', url: 'https://www.chubu.ac.jp/research/wp-content/uploads/sites/16/2025/07/19-Oxalis-corniculata.pdf' },
      wildPlantSafety,
    ],
  },
  {
    id: 'white-clover',
    kind: 'plant',
    title: 'シロツメクサの白い花の球',
    scientificName: 'Trifolium repens',
    summary: '白い丸い花に小さな花が集まる。葉の白い模様と、地面をはう茎にも注目。',
    searchTerms: ['白詰草', 'しろつめくさ', 'クローバー', '四つ葉', '三小葉', '花序'],
    relatedIds: ['three-leaflets', 'flower-details', 'clover-name'],
    photo: photos.whiteClover,
    note: wildPlantNote,
    observation: {
      timing: '春から初夏に白い花の集まり',
      seasons: ['春', '夏'],
      habitat: '芝生や日当たりのよい草地',
      feature: '長い柄の先の丸い花の集まりと、丸みのある小葉',
      environment: 'grass',
    },
    sections: [
      {
        title: '丸い一輪を拡大してみる',
        paragraphs: ['白い球のように見える部分は、小さなマメ科の花がまとまった花の集まりです。咲き進んだ花には下へ向くものもあり、一つの球の中で向きや色合いの違いを観察できます。'],
        photo: photos.whiteCloverFlower,
      },
      {
        title: '葉の白い弧を見る',
        paragraphs: ['ふつう一枚の葉に丸みのある小葉が3枚つき、白い弧のような模様が出ることがあります。模様の濃さには幅があるので、小葉の輪郭や茎の伸び方も併せて記録しましょう。'],
        photo: photos.whiteCloverLeaf,
      },
      {
        title: '花の柄を下までたどる',
        paragraphs: ['丸い花の集まりを支える長い柄と、地表をはう茎があります。芝生を上から見たあと、園路から横向きに眺めると、花と葉がそれぞれ違う高さに広がる様子が分かります。'],
      },
    ],
    sources: [sources.whiteClover, sources.cloverHistory, wildPlantSafety],
  },
  {
    id: 'saxifrage',
    kind: 'plant',
    title: 'ユキノシタの長い花びら',
    scientificName: 'Saxifraga stolonifera',
    summary: '湿った木陰で、白い花の下側に長い2枚。丸い葉には淡い葉脈。',
    searchTerms: ['雪の下', '雪ノ下', 'ゆきのした', '虎耳草', 'こじそう', '走出枝'],
    relatedIds: ['flower-details', 'dokudami', 'read-the-habitat'],
    photo: photos.saxifrage,
    note: wildPlantNote,
    observation: {
      timing: '初夏に花、花がない時期は葉と細い茎',
      seasons: ['夏'],
      habitat: '木陰の湿った岩場や地面',
      feature: '長さがそろわない白い花びらと、丸い葉の淡い葉脈',
      environment: 'woodland',
    },
    sections: [
      {
        title: '下側の2枚が長い',
        paragraphs: ['白い花びらは5枚。上の3枚が小さく、下の2枚は細長く伸びます。正面の写真では長さと向きが、少し横からの写真では花が細い花茎から分かれて並ぶ姿が見えます。'],
      },
      {
        title: '葉脈と走出枝',
        paragraphs: ['葉は丸みがあり、表に淡い葉脈が見えます。株元から地表を伸びる細い茎は走出枝（そうしゅつし）といい、先に新しい株をつくります。葉と葉の間をつなぐ細い線を探してみましょう。'],
        photo: photos.saxifrageLeaf,
      },
      {
        title: 'いつもと違う高さを見る',
        paragraphs: ['株元の葉と、そこから高く伸びた花では、目に入りやすい高さが違います。木陰の足元で葉を見たら、無理のない位置から少し上も見渡してみましょう。'],
      },
    ],
    sources: [
      { label: '東邦大学薬学部 薬用植物園 ｜ ユキノシタ', url: 'https://www.lab.toho-u.ac.jp/phar/yakusou/yukinoshita.html' },
      { label: '量子科学技術研究開発機構 ｜ ユキノシタ', url: 'https://www.qst.go.jp/site/kansai/2555.html' },
      wildPlantSafety,
    ],
  },
  {
    id: 'dayflower',
    kind: 'plant',
    title: '朝に開くツユクサの青',
    scientificName: 'Commelina communis',
    summary: 'よく見える青い2枚と、その下の小さな白い1枚。咲く時間を記録する。',
    searchTerms: ['露草', 'つゆくさ', 'つきくさ', '月草', '青い花', '早朝'],
    relatedIds: ['aobana-paper', 'flower-details', 'observation-photos'],
    photo: photos.dayflower,
    note: wildPlantNote,
    observation: {
      timing: '夏から秋の朝に花が見やすい',
      seasons: ['夏', '秋'],
      habitat: '湿り気のある道ばたや草地',
      feature: '青い上の花びら2枚と、下の小さな白い花びら',
      environment: 'grass',
    },
    sections: [
      {
        title: '青い2枚のすぐ下を探す',
        paragraphs: ['目立つ青い花びらは上の2枚です。その下には小さい白い花びらが1枚あります。花の手前を包む舟形の緑色の部分は苞（ほう）で、横向きに見ると花との位置関係を追いやすくなります。'],
      },
      {
        title: '時間を添えて撮る',
        paragraphs: ['朝に花が開き、昼ごろにはしぼむことがあります。同じ場所を通ったときに開いた姿としぼんだ姿を見られたら、花の近くの葉や苞も写し、撮影時刻を記録してみましょう。'],
      },
      {
        title: '草津の「あおばな」とのつながり',
        paragraphs: ['滋賀県草津市では、ツユクサの仲間で花が大きいオオボウシバナを栽培し、「青花紙」に利用してきました。道ばたのツユクサと、染織を支えてきた栽培の花を、続く記事で読み比べられます。'],
      },
    ],
    sources: [
      sources.dayflower,
      { label: '東京学芸大学 ｜ ツユクサ', url: 'https://www2.u-gakugei.ac.jp/~planttgu/045.htm' },
      { label: '草津市 ｜ あおばな', url: 'https://www.city.kusatsu.shiga.jp/citysales/tokusanhin/tokusan/aobana/index.html' },
    ],
  },
  {
    id: 'lotus',
    kind: 'plant',
    title: 'ハスの花から実まで',
    scientificName: 'Nelumbo nucifera',
    summary: '丸い葉の先に花が立つ夏の池。花びらのあとに残る形も見てみる。',
    opening: [
      '夏の池で、丸い葉の向こうへ一本の茎が伸びています。その先に、ハスの花。',
      '花びらが落ちたあとも、花の中心だった部分に、次の季節が見えます。',
    ],
    searchTerms: ['蓮', 'はす', 'れんこん', 'レンコン', '花托', '果托', '水生植物'],
    relatedIds: ['after-the-flower', 'lotus-root-holes', 'lotus-root-kinpira'],
    photo: photos.lotus,
    note: `${wildPlantNote} 池では柵を越えず、園路から観察しましょう。`,
    observation: {
      timing: '夏は花、夏の終わりから秋に実を包む部分が残る',
      seasons: ['夏', '秋'],
      habitat: '池や栽培展示の水辺',
      feature: '丸い葉、花の中心の穴のある台、そこに並ぶ実',
      environment: 'wetland',
    },
    sections: [
      {
        title: '丸い葉を支える柄',
        paragraphs: ['水面から立ち上がった葉があれば、柄の先を目でたどってみます。丸い葉の中央付近にどんなふうにつながっているか、園路を少し移動するだけで見えることがあります。'],
      },
      {
        title: '花びらが落ちたあとに残る部分',
        paragraphs: [
          '花の中央に、穴のある台のような部分が見えます。それが花のあとに大きくなり、穴の一つ一つに実が育ちます。',
          '咲いた花と、花びらが落ちたあとの写真を隣に置くと、実の居場所が分かります。',
        ],
        photo: photos.lotusFruit,
      },
      {
        title: '水面の下につながる話',
        paragraphs: ['花や葉を出す株には、泥の中で伸びる地下茎があります。栽培したハスの地下茎が青果売り場に並ぶレンコンです。地下茎の断面と葉柄の穴のつながりは、食文化の記事でも読めます。'],
      },
    ],
    sources: [
      sources.lotusLeaf,
      sources.lotusFruit,
      { label: '農林水産省 ｜ 茨城県のれんこんのきんぴら', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/renkonnokinpira_ibaraki.html' },
    ],
  },
  {
    id: 'spider-lily',
    kind: 'plant',
    title: 'ヒガンバナは秋の花、冬の葉',
    scientificName: 'Lycoris radiata',
    summary: '赤い花が咲き終わると細い葉が伸びる。季節で姿が変わる有毒植物。',
    searchTerms: ['彼岸花', 'ひがんばな', '曼珠沙華', 'まんじゅしゃげ', '秋の彼岸', '有毒植物'],
    relatedIds: ['wild-lookalikes', 'after-the-flower'],
    photo: photos.spiderLily,
    note: `${wildPlantNote} ヒガンバナは葉や球根を含む全草が有毒です。口に入れず、園路から観察してください。`,
    observation: {
      timing: '秋に赤い花、晩秋から冬は細長い葉',
      seasons: ['秋', '冬'],
      habitat: '野草園の展示や、土手の近くの草地',
      feature: '反り返る赤い花びらと外へ伸びる雄しべ、花のあとに出る葉',
      environment: 'grass',
    },
    sections: [
      {
        title: '最初に伸びる花の茎',
        paragraphs: ['秋の彼岸のころに花茎が伸び、先に赤い花が集まります。角度を変えて見ると、細く反り返る花びらと、その外まで突き出る雄しべが見えます。開花期には、足元の葉が目立たないことも観察の手がかりです。'],
      },
      {
        title: '冬には足元の姿が変わる',
        paragraphs: ['花が終わるころから細長い葉が出て、緑のまま冬を越します。植物園の名札がある場所なら、秋の花と冬の葉を同じ位置から観察して、季節による違いを記録できます。'],
      },
      {
        title: '誤食事例から学ぶ',
        paragraphs: ['厚生労働省は、庭に生えたヒガンバナをニラと取り違えた食中毒事例を報告しています。植栽や庭でも、見た目で食材と判断せず、料理には食用として販売されているものを使いましょう。'],
      },
    ],
    sources: [
      { label: '石川県 いしかわ森林図鑑 ｜ ヒガンバナ', url: 'https://www.pref.ishikawa.lg.jp/ringyo/a-map/higanbana.html' },
      { label: '大阪市立長居植物園 ｜ ヒガンバナ', url: 'https://zukan.nagai-park.jp/official/20230112164514/' },
      { label: '厚生労働省 ｜ ヒガンバナの誤食事例', url: 'https://www.mhlw.go.jp/web/t_doc?dataId=00tc4176&dataType=1&pageNo=1' },
      wildPlantSafety,
    ],
  },
  {
    id: 'ground-ivy',
    kind: 'plant',
    title: 'カキドオシの葉と横に伸びる茎',
    scientificName: 'Glechoma grandis',
    summary: '春の薄紫色の花と、向かい合う葉。花が終わるころに茎が横へ伸びる。',
    searchTerms: ['垣通し', 'かきどおし', '連銭草', 'れんせんそう', 'シソ科', '唇形花', '対生'],
    relatedIds: ['botanical-drug-names', 'read-the-habitat', 'dayflower'],
    photo: photos.groundIvy,
    note: wildPlantNote,
    observation: {
      timing: '春に淡い紫の花、花が終わるころから茎が横へ伸びる',
      seasons: ['春'],
      habitat: '林の縁や道ばた',
      feature: '丸いギザギザの葉が向かい合い、葉と茎の間に花がつく',
      environment: 'woodland',
    },
    sections: [
      {
        title: '茎の左右と花のつけ根',
        paragraphs: ['丸みのある葉は茎をはさんで向かい合い、縁には丸いギザギザがあります。淡い紫色の花は葉と茎の間から出ます。花の下側の模様と、葉がどこから出ているかを一緒に見てみましょう。'],
      },
      {
        title: '春が進むと横に伸びる',
        paragraphs: ['開花期に立ち上がった茎は、花が終わるころから横へと伸びます。「垣通し」は、垣根を通り抜けるように伸びる姿にちなんだ名前です。花の時期とその後で、株の高さと広がりを写真で比べられます。'],
      },
      {
        title: '資料には連銭草の名も',
        paragraphs: ['薬用植物園の資料では「連銭草（れんせんそう）」という生薬名でも載っています。資料を見比べるときは、植物の和名と学名、文献で使われる名前をそれぞれ控えると探しやすくなります。'],
      },
    ],
    sources: [
      { label: '森林総合研究所 多摩森林科学園 ｜ カキドオシ', url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/kakidoshi.html' },
      { label: '熊本大学薬学部薬用植物園 ｜ カキドオシ', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003476.php' },
      { label: 'キュー王立植物園 ｜ カキドオシの学名（英語）', url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A447336-1' },
      wildPlantSafety,
    ],
  },
  {
    id: 'mitsuba',
    kind: 'plant',
    title: 'ミツバの三つの小葉',
    scientificName: 'Cryptotaenia japonica',
    summary: '縁にギザギザのある3枚の小葉と、小さな白い花。栽培品にも育て方の違いがある。',
    searchTerms: ['三つ葉', '三葉', 'みつば', '糸みつば', '根みつば', '切りみつば', 'セリ科'],
    relatedIds: ['mitsuba-egg-soup', 'three-leaflets', 'wild-lookalikes'],
    photo: photos.mitsuba,
    note: wildPlantNote,
    observation: {
      timing: '夏に小さな白い花。葉は栽培展示でも観察できる',
      seasons: ['夏'],
      habitat: '湿り気のある林の縁や、名前の分かる栽培展示',
      feature: '縁がギザギザした3枚の小葉と、枝分かれした先の白い花',
      environment: 'woodland',
    },
    sections: [
      {
        title: '小葉の縁と集まり方',
        paragraphs: ['一つの葉柄の先に、縁にギザギザのある3枚の小葉がつきます。夏に伸びる茎を目で追うと、枝分かれした先に小さい白い花が咲きます。葉と花が同じ株か確認しながら、株全体の姿も記録しましょう。'],
      },
      {
        title: '売り場で見かける三つの呼び名',
        paragraphs: ['栽培や出荷時の形により「糸みつば」「根みつば」「切りみつば」と呼び分けられます。糸みつばは緑色の細い茎が目立ち、根みつばは根が付いた太めの茎、切りみつばは光を遮って育てた淡い色の茎が特徴です。買ったときの表示と見た目を見比べてみましょう。'],
      },
      {
        title: '観察した株はそのままに',
        paragraphs: ['セリ科には有毒な植物もあります。野外では写真や葉の枚数から食べられるかを判断せず、汁ものや薬味には食用として販売されているミツバを使いましょう。'],
      },
    ],
    sources: [sources.mitsuba, sources.mitsubaProduce, wildPlantSafety],
  },
];
