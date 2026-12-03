import type { FieldReading } from './fieldGuide';
import { gingerRhizome } from './fieldGuideBookReadings';
import { fieldGuideHerbPhotos } from './fieldGuideHerbPhotos';
import { fieldGuidePlantPhotos } from './fieldGuidePlantPhotos';
import { fieldGuidePlantSources, healthFoodSafety, turmericResearch, wildPlantNote } from './fieldGuideReferences';

export const FIELD_GUIDE_FEATURES: readonly FieldReading[] = [
  {
    id: 'ginger-and-turmeric',
    kind: 'culture',
    title: 'ショウガとウコン、土の中を伸びる茎',
    summary: '売り場のショウガとウコンに残る節や芽。香辛料になるまでの姿を、台所からたどる。',
    opening: [
      'ショウガを一かけ折ると、太いところと細いところが交互に続いていたのが分かります。根のように手に取るその一かけには、節と、芽が出る場所が残っています。',
      '橙色のウコンも、土の中で茎を伸ばすショウガ科の植物です。いつもの食材から始めると、「根茎」という言葉に形がついてきます。',
    ],
    searchTerms: ['ショウガ', '生姜', 'ウコン', 'ターメリック', '根茎', 'ショウガ科', '台所', 'スパイス'],
    relatedIds: ['ginger', 'turmeric', 'masala-chai', 'spices-and-extracts'],
    photo: fieldGuideHerbPhotos.turmericRhizome,
    note: wildPlantNote,
    comparison: {
      title: '節のあるショウガ、橙色のウコン',
      introduction: 'ふだん手に取るのは、どちらも地中を伸びる茎。芽や節が見える角度から眺めてみます。',
      photos: [
        { label: 'ショウガの根茎', detail: '太い茎の節から芽が出て、下には細い根が見えます。', photo: gingerRhizome },
        { label: 'ウコンの根茎', detail: '香辛料のターメリックになる部分。乾かして粉にしたものも流通します。', photo: fieldGuideHerbPhotos.turmericRhizome },
      ],
    },
    sections: [
      {
        title: '芽を見つけると、茎の向きが見える',
        paragraphs: [
          'ショウガの写真を大きくすると、細い根の並ぶ側と、芽が上に伸びる側が見えます。「根茎」とは地下を伸びる茎のこと。一かけの中に根と茎の両方が写っていると、二つの名前がつながります。',
          'ウコンにも同じように地下へ伸びる茎があります。別の日に栽培展示を見る機会があれば、ショウガの細長い葉と、ウコンの幅のある葉も写真に残しておくと、売り場の一かけから株全体を思い出せます。',
        ],
      },
      {
        title: '台所の一かけを使い分ける',
        paragraphs: [
          '薄切りのショウガを煮出すと、湯や牛乳に香りが移ります。ウコンの粉を加えた料理では、まず黄色に目が向きます。この二つを覚えると、香りや色を目印に、レシピの中でどの形を使うのか読めるようになります。',
          '調理するときは食用として販売されている材料を使います。ショウガの香りを試してみたい日は、カルダモンと合わせたチャイから始められます。',
        ],
      },
      {
        title: '粉の先に、別の資料がある',
        paragraphs: [
          'ウコンの名前は生薬の資料にも、クルクミンの研究にも出てきます。健康情報に出会ったら、料理の粉、抽出物、吸収のされ方を変えた製品のうち、何を調べたかを確認します。使った部位と製品の形が分かると、別の話をうっかり同じに読まずに済みます。',
        ],
      },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ ショウガの形態', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003392.php' },
      { label: '医薬基盤・健康・栄養研究所 ｜ ウコンの根茎と生薬', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=59&lang=ja' },
      turmericResearch,
    ],
  },
  {
    id: 'lotus-on-a-second-visit',
    kind: 'tip',
    title: '花が散ったあと、ハスを見にいく',
    summary: '園路から同じ水辺を見直す。ハスの花と実を並べて、変化を写真に残す小さな観察帖。',
    opening: [
      '花を見にきた池に、もう一度行ってみます。目立っていた桃色が減ると、水面の上に丸い台のようなものがいくつも立っていることに気づきます。',
      'その日に見えなかった花も、一度目の写真を開くと戻ってきます。二枚を並べて、花の中央がどんなふうに残っていくかを見ます。',
    ],
    searchTerms: ['ハス', '蓮', '花托', '果托', '実', '季節の観察', '写真記録', '水辺', 'レンコン'],
    relatedIds: ['lotus', 'after-the-flower', 'field-journal', 'lotus-root-holes'],
    photo: fieldGuidePlantPhotos.lotus,
    note: '観察は許可された園路から行い、柵を越えず、水辺へ降りないでください。',
    comparison: {
      title: '咲いた花と、実を包む花托',
      introduction: '花の中央を見てから、実のついた写真を開きます。それぞれの時期に見える形の例です。',
      photos: [
        { label: 'ハスの花', detail: '水面の葉の上に、淡い桃色の花が開きます。', photo: fieldGuidePlantPhotos.lotus },
        { label: '花のあとに残る形', detail: '花托の穴に、丸い実が収まっています。', photo: fieldGuidePlantPhotos.lotusFruit },
      ],
    },
    sections: [
      {
        title: '一枚目には、池の目印を一つ',
        paragraphs: [
          '花を大きく撮る前に、少し引いて、園路の曲がり角や岸辺の植え込みなどを画面の端に入れます。次に訪れたとき、どこを向いていたか思い出せるくらいで十分です。',
          '写真に日付と「花が多い」「丸い葉が水面に浮かぶ」などの短い言葉を添えます。見えたことを一つずつ残しておくと、季節の写真が、あとで見返せる観察の記録になります。',
        ],
      },
      {
        title: '二枚目では、花の中央の形を探す',
        paragraphs: [
          'ハスの花の中央にある台のような部分を花托と呼びます。花びらが落ちると、あとに残った形がよく見えます。受粉した花では、花托が大きくなるにつれて穴の中で実が育ちます。花の写真に戻り、実のある写真と中心の形を見比べてみます。',
          '株に手を伸ばさず、園路から見える向きで撮ります。一つの池に花と実が同じ日に見えることもあります。撮った日の写真を並べ、写った姿ごとに日付を添えておきます。',
        ],
      },
      {
        title: '家では、レンコンの穴へ',
        paragraphs: [
          '台所で見かけるレンコンは、食用に栽培されたハスの地下茎です。料理で輪切りにする日には、穴の並びを見てから切り方を変えてみます。池で見た葉や花に、泥の中で伸びるもう一つの姿が加わります。',
        ],
      },
    ],
    sources: [
      fieldGuidePlantSources.lotusFruit,
      fieldGuidePlantSources.lotusLeaf,
      { label: '香川大学農学部 ｜ 食用ハスの根茎と栽培（PDF）', url: 'https://www.kagawa-u.ac.jp/files/6617/4236/6570/TOMIYOSHI_KEITA_AG-24-003.pdf' },
    ],
  },
  {
    id: 'reading-licorice-labels',
    kind: 'culture',
    title: '甘草の名前を、箱の裏で探す',
    summary: '植物の写真から「カンゾウ」の表示へ。医薬品と健康食品を相談するときに役立つ読み方。',
    opening: [
      'ウラルカンゾウの写真では、淡い花の下に小葉がいくつも並びます。この植物などの地下部を使う生薬の名が「カンゾウ」や「甘草」です。薬の箱にも、その文字が見つかることがあります。',
      '名前の違う箱を二つ持っているとき、まず何を見たらよいか。成分の欄から、薬剤師に伝えるところまでをたどります。',
    ],
    searchTerms: ['甘草', 'カンゾウ', '原材料名', '有効成分', '添付文書', '漢方', '健康食品', '薬の飲み合わせ', 'お薬手帳'],
    relatedIds: ['licorice-root', 'botanical-drug-names', 'supplement-label', 'health-claims'],
    photo: fieldGuideHerbPhotos.licoriceFlower,
    note: '医薬品と健康食品を一緒に使う前に、箱や表示を医師・薬剤師に見せて相談してください。',
    comparison: {
      title: '地上に咲く花、資料に載る地下の部位',
      introduction: '本で見た植物と、成分欄で読む名前を、どの部分が使われるかでつなぎます。',
      photos: [
        { label: 'ウラルカンゾウ', detail: '淡紫色の花と、いくつもの小葉が並ぶ株。', photo: fieldGuideHerbPhotos.licoriceFlower },
        { label: '甘草の切片', detail: '甘草という生薬には、根や地下を伸びる茎が使われます。', photo: fieldGuideHerbPhotos.licoriceSlices },
      ],
    },
    sections: [
      {
        title: 'では、箱を裏に返してみる',
        paragraphs: [
          '医薬品なら成分の欄や添付文書、健康食品なら原材料名を見ます。例えば片方に「カンゾウ」、もう片方に「甘草」とあれば、表示の写真をそれぞれ一枚ずつ残します。',
          '甘草にはグリチルリチンが含まれます。「グリチルリチン酸」や、その塩類にあたる成分の名を見かけた場合も、そのまま書き取ります。薬や製品の名前と一緒に控えると、相談先で表示を確かめやすくなります。',
        ],
      },
      {
        title: '二つの箱と、お薬手帳を持って',
        paragraphs: [
          '例えば、甘草を含む漢方薬の添付文書には、甘草やグリチルリチン酸を含むほかの薬と一緒に使う場合の注意が載っています。気になった成分名に加えて、使っている製品、いつから使ったかが分かると、薬剤師や医師にも状況が伝わります。',
          '薬の名前だけ覚えているなら、お薬手帳を持っていきます。健康食品の表示は、箱の表と裏が一枚ずつあれば見せやすくなります。成分名が読みにくいときは、箱ごと持っていくと話が早く進みます。',
        ],
      },
      {
        title: '次に見る名前も、部位まで',
        paragraphs: [
          '植物名と生薬名の行き来に慣れたら、みかんの果皮を使う陳皮も読んでみます。同じように「元の植物」と「使う部位」を確認できます。健康食品の表示そのものを読むときは、次の読みものも手元に置けます。',
        ],
      },
    ],
    sources: [
      { label: '医薬基盤・健康・栄養研究所 ｜ 甘草の基原植物と部位', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=14&lang=ja' },
      { label: '医薬品医療機器総合機構 ｜ 甘草を含む医薬品の併用注意の例（添付文書PDF）', url: 'https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/252468_5200067C1060_2_01#page=1' },
      { label: '厚生労働省 ｜ 偽アルドステロン症の患者向け解説（PDF）', url: 'https://www.info.pmda.go.jp/juutoku/file/jfm0611003.pdf#page=6' },
      healthFoodSafety,
    ],
  },
];
