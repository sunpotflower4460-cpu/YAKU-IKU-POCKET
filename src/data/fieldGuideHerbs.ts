import type { FieldReading } from './fieldGuide';
import { fieldGuideHerbPhotos as photos } from './fieldGuideHerbPhotos';
import { healthFoodSafety, turmericResearch, wildPlantNote } from './fieldGuideReferences';

export const FIELD_GUIDE_HERB_READINGS: readonly FieldReading[] = [
  {
    id: 'turmeric',
    kind: 'plant',
    title: 'ウコン、黄色は土の中の茎から',
    scientificName: 'Curcuma longa',
    summary: '幅のある葉をつける、ショウガ科の植物。ターメリックになる根茎と、生薬のウコンをたどる。',
    opening: [
      '土のついた外側からは分かりにくいのですが、切ったウコンの内側は濃い黄色。調味料の瓶に見えるあの色が、ここにあります。',
      '植物の本を開くと、使う部分は「根茎」とあります。葉の写真と並べてみます。',
    ],
    searchTerms: ['ウコン', '鬱金', '秋ウコン', 'アキウコン', 'ターメリック', 'Turmeric', 'クルクミン', '根茎', 'ショウガ科', '薬草', 'スパイス', 'アーユルヴェーダ'],
    relatedIds: ['spices-and-extracts', 'ginger', 'spice-pantry', 'ayurveda-overview'],
    photo: photos.turmericRhizome,
    comparison: {
      title: '幅の広い葉、色の濃い根茎',
      introduction: '葉の下にある根茎が、香辛料のターメリックや生薬のウコンに使われます。',
      photos: [
        { label: '育ったウコンの株', detail: '幅のある葉の間に、白と淡い紅色の苞。', photo: photos.turmericPlant },
        { label: 'ウコンの根茎', detail: '土の中を伸びる茎。橙色が見えます。', photo: photos.turmericRhizome },
      ],
    },
    note: wildPlantNote,
    sections: [
      {
        title: '幅のある葉と、地中に伸びる茎',
        paragraphs: [
          'ウコンはショウガ科。伸びた葉には広い葉身があり、地中では根茎が育ちます。根茎は地下に伸びる茎のことで、ショウガにも見られます。',
          '根茎の黄色にはクルクミンなどの色素が関わります。根茎の写真を調味料の粉と並べると、色が植物のどこから来るか分かります。',
        ],
      },
      {
        title: '台所と生薬の資料に出る名前',
        paragraphs: [
          '香辛料のターメリックにはウコンの根茎が使われます。医薬基盤・健康・栄養研究所のデータベースで生薬「ウコン」を引くと、もとの植物と使う部位を確認できます。',
          '健康製品の説明にも同じ名前が登場します。研究や安全性を読むときには、その資料が根茎、香辛料、抽出物のうちどの形を扱っているのかを確かめます。',
        ],
      },
    ],
    sources: [
      { label: '医薬基盤・健康・栄養研究所 ｜ 植物としてのウコン', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_plant_data.cgi?id=74&lang=ja' },
      { label: '医薬基盤・健康・栄養研究所 ｜ 生薬のウコン', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=59&lang=ja' },
      turmericResearch,
    ],
  },
  {
    id: 'licorice-root',
    kind: 'plant',
    title: 'ウラルカンゾウ、淡い花と甘草の断面',
    scientificName: 'Glycyrrhiza uralensis',
    summary: '葉と花のある株から、生薬「甘草」に使う地下部へ。漢方薬や健康食品の表示にも目を向ける。',
    opening: [
      '枝に小さな葉が並び、その上に淡い色の花が集まります。',
      '甘草と聞いて根の切片を思い浮かべるなら、まずはウラルカンゾウの地上の姿も見ておきます。',
    ],
    searchTerms: ['カンゾウ', '甘草', 'ウラルカンゾウ', 'リコリス', 'Licorice', '生薬', '薬草', '漢方', 'グリチルリチン', '飲み合わせ'],
    relatedIds: ['botanical-drug-names', 'chenpi', 'supplement-label', 'ashwagandha'],
    photo: photos.licoriceFlower,
    comparison: {
      title: 'ウラルカンゾウの花と、甘草の切片',
      introduction: '花が見える地上部と、根などを使う生薬の姿を見比べます。',
      photos: [
        { label: 'ウラルカンゾウの地上部', detail: '小葉が並び、そのそばに淡紫色の花。', photo: photos.licoriceFlower },
        { label: '甘草の切片', detail: '切り口には、淡い内側と細い外皮が見えます。', photo: photos.licoriceSlices },
      ],
    },
    note: wildPlantNote,
    sections: [
      {
        title: '一枚の葉に、小葉が並ぶ',
        paragraphs: [
          'マメ科のウラルカンゾウは、一枚の葉がいくつもの小葉に分かれます。花は淡紫色から赤紫色を帯び、穂のようにまとまってつきます。',
          '生薬の甘草には、ウラルカンゾウやスペインカンゾウの根と、地中を伸びるストロンが使われます。資料で断面を見ると、外側の暗い色と、内側の淡い色が分かれています。',
        ],
      },
      {
        title: '重なりは、名前の違う箱にも',
        paragraphs: [
          '甘草に含まれるグリチルリチンは、摂取状況によって血圧の上昇や血中カリウムの低下などに関わることがあります。別々の漢方薬や健康製品に同じ成分が含まれる場合があります。',
          '組み合わせを考えるときは、箱や添付文書、お薬手帳を一緒に医師・薬剤師へ。処方薬の使い方を変えるときにも相談してください。',
        ],
      },
    ],
    sources: [
      { label: '医薬基盤・健康・栄養研究所 ｜ ウラルカンゾウの植物資料', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_plant_data.cgi?id=16&lang=ja' },
      { label: '医薬基盤・健康・栄養研究所 ｜ 生薬の甘草', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=14&lang=ja' },
      { label: '医薬品医療機器総合機構 ｜ 甘草を含む医薬品の安全性情報', url: 'https://www.pmda.go.jp/safety/info-services/drugs/calling-attention/safety-info/0089.html' },
      healthFoodSafety,
    ],
  },
  {
    id: 'chamomile',
    kind: 'plant',
    title: 'カミツレ、白い輪の真ん中に小さな花',
    scientificName: 'Matricaria chamomilla',
    summary: 'ジャーマンカモミールの頭花から、カミツレの名へ。ハーブの研究やアレルギーも読む。',
    opening: [
      '白い花びらの輪の中に、黄色い丸い山。近くで見ると、中央にも小さな花が集まっています。',
      'ハーブティーの袋で出会うカモミールを、花の姿からたどってみます。',
    ],
    searchTerms: ['カミツレ', 'ジャーマンカモミール', 'カモミール', 'Chamomile', 'Matricaria recutita', 'キク科', 'ハーブティー', 'ハーブ', '薬草', '頭花', 'アレルギー'],
    relatedIds: ['flower-details', 'botanical-drug-names', 'japanese-mint', 'health-claims'],
    photo: photos.chamomileFlower,
    note: wildPlantNote,
    sections: [
      {
        title: '一輪に見える、花の集まり',
        paragraphs: [
          'キク科のカミツレでは、白い舌状花が周りを囲み、中央に黄色い筒状花が集まります。まとめて一輪に見えるこのまとまりを「頭花」と呼びます。',
          '生薬のカミツレで使うのもこの頭花です。植物資料と食品の表示を見比べるときは、ジャーマンカモミールの名や Matricaria chamomilla、別名の Matricaria recutita が手がかりになります。',
        ],
      },
      {
        title: '香りのある一杯と、健康の情報',
        paragraphs: [
          'ハーブティーを選ぶときは、食用の表示と、ほかに入っている原材料も見ます。カモミールでアレルギー反応が起きることがあり、ブタクサなどキク科の植物にアレルギーがある人は特に注意が必要です。',
          '睡眠などへの効果は、まだ結論を出せるほど研究がそろっていません。薬を使っているなら、健康のためにハーブ製品を始める前に、製品の表示を持って相談できます。',
        ],
      },
    ],
    sources: [
      { label: '医薬基盤・健康・栄養研究所 ｜ 生薬のカミツレ', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=64&lang=ja' },
      { label: 'キュー王立植物園 ｜ カミツレの学名と別名', url: 'https://powo.science.kew.org/taxon/154715-2' },
      { label: '米国国立補完統合衛生センター ｜ カモミールの研究と安全性', url: 'https://www.nccih.nih.gov/health/chamomile' },
    ],
  },
  {
    id: 'japanese-mint',
    kind: 'plant',
    title: 'ハッカ、涼しい香りに残る土地の記憶',
    scientificName: 'Mentha canadensis',
    summary: '和種ハッカの葉と、生薬名「ハッカ」。北海道・北見で栽培と蒸留が営まれた歴史もたどる。',
    opening: [
      'ハッカの葉は、茎を挟んで向かい合います。葉の形を見てから香りのことを考えると、商品名からは想像しにくい、栽培された株の姿が浮かびます。',
      'かつて栽培や蒸留が盛んだった北見の資料も開いてみます。',
    ],
    searchTerms: ['ハッカ', '薄荷', '和種ハッカ', 'ニホンハッカ', 'ミント', 'Mentha arvensis var. piperascens', 'Japanese mint', 'メントール', '北見', '精油', '薬草', 'ハーブ'],
    relatedIds: ['chamomile', 'tulsi', 'botanical-drug-names', 'spices-and-extracts'],
    photo: photos.japaneseMint,
    note: wildPlantNote,
    sections: [
      {
        title: '葉と茎、資料に載る二つの学名',
        paragraphs: [
          '香りのある葉が向かい合って並びます。生薬「ハッカ」の資料では、葉や茎を含む地上部が使われます。',
          '和種ハッカの植物資料にある Mentha arvensis var. piperascens の名は、キュー王立植物園の分類では Mentha canadensis の別名としてたどれます。',
        ],
      },
      {
        title: '葉から香りを集めた産業の跡',
        paragraphs: [
          '北海道の北見には、ハッカを蒸留して油を得た産業の資料が残ります。記念館では、畑の植物が香りの製品になるまでの道具や仕事をたどれます。',
          '手元で見かける「ハッカ」の表示も、葉、食品、油と形や用途はさまざまです。使い方はそれぞれの製品に記載された用途と注意事項を確かめます。',
        ],
      },
    ],
    sources: [
      { label: '医薬基盤・健康・栄養研究所 ｜ 生薬のハッカ', url: 'https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=134&lang=ja' },
      { label: 'キュー王立植物園 ｜ 和種ハッカの学名', url: 'https://powo.science.kew.org/taxon/77283045-1' },
      { label: '北見市 ｜ 北見ハッカ記念館と薄荷蒸溜館', url: 'https://www.city.kitami.lg.jp/administration/education/detail.php?content=9567' },
    ],
  },
];
