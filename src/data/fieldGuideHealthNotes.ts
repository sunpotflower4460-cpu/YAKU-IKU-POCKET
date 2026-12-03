import type { GuideSource } from './fieldGuide';
import { healthFoodSafety, turmericResearch } from './fieldGuideReferences';

export const HEALTH_BASIS_LABELS = {
  research: '人での研究',
  traditional: '伝統的な利用',
  medicine: '承認医薬品での用途',
  nutrition: '食事と栄養',
  safety: '安全性の情報',
} as const;

export type GuideHealthNote = {
  basis: keyof typeof HEALTH_BASIS_LABELS;
  heading: string;
  paragraphs: readonly [string, ...string[]];
  caution?: string;
  sources: readonly [GuideSource, ...GuideSource[]];
};

const teaCaffeine: GuideSource = {
  label: '農林水産省 ｜ 茶の種類ごとのカフェインと測定条件',
  url: 'https://www.maff.go.jp/j/syouan/seisaku/risk_analysis/priority/hazard_chem/caffeine.html',
};
const caffeineAndSleep: GuideSource = {
  label: '欧州食品安全機関 ｜ カフェインの覚醒作用と睡眠',
  url: 'https://www.efsa.europa.eu/en/topics/topic/caffeine',
};
const unsweetenedDrinks: GuideSource = {
  label: '米国疾病予防管理センター ｜ 水分補給と無糖のお茶',
  url: 'https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html',
};
const greenTea: GuideSource = {
  label: '米国国立補完統合衛生センター ｜ 緑茶の研究と安全性',
  url: 'https://www.nccih.nih.gov/health/green-tea',
};
const sodium: GuideSource = {
  label: '世界保健機関 ｜ ナトリウム摂取と血圧',
  url: 'https://www.who.int/news-room/fact-sheets/detail/sodium-reduction',
};
const healthyDiet: GuideSource = {
  label: '世界保健機関 ｜ 野菜、果物、食物繊維を含む食事',
  url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
};
const ginger: GuideSource = {
  label: '米国国立補完統合衛生センター ｜ ショウガと吐き気の研究',
  url: 'https://www.nccih.nih.gov/health/ginger',
};
const licorice: GuideSource = {
  label: '米国国立補完統合衛生センター ｜ 甘草とグリチルリチンの注意点',
  url: 'https://www.nccih.nih.gov/health/licorice-root',
};
const fibre: GuideSource = {
  label: '厚生労働省 ｜ 食物繊維の働きと食品',
  url: 'https://kennet.mhlw.go.jp/information/information/food/e-05-001.html',
};
const lotusRoot: GuideSource = {
  label: '文部科学省 ｜ れんこんの食品成分',
  url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06317_7',
};
const vitaminC: GuideSource = {
  label: '医薬基盤・健康・栄養研究所 ｜ ビタミンCの働き',
  url: 'https://hfnet.nibn.go.jp/vitamin/detail179/',
};
const kampoApproval: GuideSource = {
  label: '厚生労働省 ｜ 一般用漢方製剤製造販売承認基準',
  url: 'https://www.mhlw.go.jp/file/06-Seisakujouhou-11120000-Iyakushokuhinkyoku/0000160072.pdf',
};
const peonyMedicine: GuideSource = {
  label: '医薬品医療機器総合機構 ｜ 芍薬甘草湯の効能と使用上の注意',
  url: 'https://www.pmda.go.jp/files/000144863.pdf#page=1',
};
const allergens: GuideSource = {
  label: '消費者庁 ｜ 食品のアレルギー表示',
  url: 'https://www.caa.go.jp/policies/policy/food_labeling/food_sanitation/allergy/index.html',
};

export const FIELD_GUIDE_HEALTH_NOTES: Readonly<Record<string, GuideHealthNote | undefined>> = {
  // お茶とハーブ
  'tea-leaf-processing': {
    basis: 'nutrition',
    heading: '茶葉を飲むと、カフェインもとります',
    paragraphs: [
      '同じチャノキからできる緑茶、紅茶、烏龍茶にはカフェインが含まれます。カフェインには一時的に眠気を和らげる働きがあり、量や飲む時刻によっては眠りにも影響します。',
      'カップの色から量を見積もるのは難しいので、成分表を見るときは、茶の種類と、どんな条件で淹れた値かを一緒に読みます。',
    ],
    sources: [teaCaffeine, caffeineAndSleep],
  },
  'sencha-leaves': {
    basis: 'research',
    heading: '緑茶とLDLコレステロール',
    paragraphs: [
      '緑茶の製品を調べた研究では、LDLコレステロールがわずかに下がったという結果があります。米国の公的な研究解説によると、参加者の少ない研究が多く、緑茶の抽出物を使った試験が中心です。',
      '急須の煎茶でどの程度変わるかは、飲み方や茶葉の違いも含め、研究が必要です。',
    ],
    sources: [greenTea],
  },
  'hojicha-roast': {
    basis: 'nutrition',
    heading: '焙じたお茶にもカフェインは残ります',
    paragraphs: [
      '公的な成分表では、測定条件で淹れたほうじ茶にもカフェインが確認されています。香ばしい香りのお茶が好きで夜に飲むなら、商品ごとのカフェイン表示や、飲んだあとの眠り方が手がかりになります。',
    ],
    sources: [teaCaffeine, caffeineAndSleep],
  },
  'genmaicha-roasted-rice': {
    basis: 'nutrition',
    heading: '炒り米が入っていても、緑茶の分は残ります',
    paragraphs: [
      '玄米茶にも茶葉由来のカフェインがあります。農林水産省の比較表では、記載された条件で抽出した玄米茶は煎茶より低い値でした。配合や淹れる条件が変われば、一杯に含まれる量も変わります。',
      '茶葉や抹茶を足したブレンドでは、原材料の欄まで開いてみましょう。',
    ],
    sources: [teaCaffeine],
  },
  'matcha-tencha': {
    basis: 'nutrition',
    heading: '抹茶は、溶かす粉の量で考える',
    paragraphs: [
      '抹茶は茶葉を粉にして湯と一緒に飲むため、カフェインの見積もりには使った粉の量が関わります。成分表で煎茶と並べるときは、抹茶が粉末の重量、煎茶が淹れた液の体積で示されている点に注目します。',
    ],
    sources: [teaCaffeine],
  },
  'black-tea-styles': {
    basis: 'research',
    heading: '紅茶を飲む時刻と、食事の鉄の吸収',
    paragraphs: [
      '成人女性12人の試験では、穀物の食事と一緒に紅茶を飲んだときに、非ヘム鉄の吸収が低下しました。食事と紅茶の時間を離すと、その影響は小さくなりました。',
      '非ヘム鉄は豆類や穀物などに含まれる鉄です。試験は貧血のない人を対象にしたため、貧血が気になる場合は鉄の状態を医療者に確認しましょう。',
    ],
    sources: [{
      label: '紅茶を飲む時刻と鉄の吸収の比較試験（2017年）',
      url: 'https://ueaeprints.uea.ac.uk/id/eprint/65903/',
    }],
  },
  'oolong-tea-rolled': {
    basis: 'nutrition',
    heading: '食事と合わせる、無糖の一杯',
    paragraphs: [
      '甘みを足していない烏龍茶は、水分をとりながら飲みものの添加糖を抑えたいときの選択肢です。茶葉由来のカフェインも含むので、夜の分まで合わせて、飲む時刻を見直せます。',
    ],
    sources: [unsweetenedDrinks, teaCaffeine],
  },
  'barley-tea': {
    basis: 'nutrition',
    heading: '水分をとりたい日の、無糖の飲みもの',
    paragraphs: [
      '大麦だけの麦茶を甘くせず淹れると、砂糖を加えずに水分をとれます。暑い日に冷やしておくなら、洗った容器で作り、商品に書かれた保存の目安も確認します。',
    ],
    sources: [unsweetenedDrinks],
  },
  'buckwheat-tea': {
    basis: 'nutrition',
    heading: '砂糖を加えず、香ばしい香りを楽しむ',
    paragraphs: [
      '砂糖を加えていないそば茶は、水分補給の飲みものの一つです。甘い飲料から替える場合は、原材料に甘みを加える素材が入っているかも確認できます。',
    ],
    caution: 'そばはアレルギー表示の対象です。そばアレルギーがある方は原材料を確認し、そばを含む飲みものは避けてください。',
    sources: [unsweetenedDrinks, allergens],
  },
  'rooibos-tea': {
    basis: 'research',
    heading: 'ルイボスと血中脂質を調べた研究',
    paragraphs: [
      '人を対象とした研究を集めたレビューでは、ルイボスをとったあとに血中脂質の指標が改善した試験が報告されています。試験と参加者の数が少なく、どんな人や飲み方でも同じ変化が起きるかは、今後の研究課題です。',
    ],
    sources: [{
      label: '人でのルイボス研究を集めたレビュー（2024年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/38204815/',
    }],
  },
  'hibiscus-infusion': {
    basis: 'research',
    heading: 'ローゼルと血圧の研究は、見方が分かれる',
    paragraphs: [
      '成人の試験をまとめたレビューでは、ローゼルを使った介入のあと、収縮期血圧（上の血圧）が下がったという結果がありました。試験ごとの結果の差は大きいものでした。',
      '高血圧の人に絞ったコクランのレビューでは、有効性を判断する根拠は不十分とされています。茶や製品の種類、対象にした人まで読み進めると、結論の違いが見えてきます。',
    ],
    caution: '血圧の治療中に抽出物などを取り入れたい場合は、製品の表示を持って医師や薬剤師に相談してください。',
    sources: [
      { label: 'ローゼルと血圧の試験をまとめた解析（2022年）', url: 'https://pubmed.ncbi.nlm.nih.gov/34927694/' },
      { label: 'コクラン ｜ 高血圧の成人に絞ったレビュー', url: 'https://www.cochrane.org/evidence/CD007894_red-tea-roselle-lowering-blood-pressure-adults' },
    ],
  },
  'peppermint-infusion': {
    basis: 'traditional',
    heading: 'ペパーミントの葉と、食後のお腹の張り',
    paragraphs: [
      '欧州医薬品庁の資料では、ペパーミントの葉を使った生薬製品が、消化不良やお腹のガスに伴う不快感に伝統的に用いられてきたとされています。長年の使用を根拠とした用途で、市販のミントティーの効き方は今後の研究が必要です。',
    ],
    caution: '胃食道逆流がある人は、ペパーミント葉の製剤で胸やけが強まることがあります。',
    sources: [{
      label: '欧州医薬品庁 ｜ ペパーミントの葉の伝統用途と注意点',
      url: 'https://www.ema.europa.eu/en/medicines/herbal/menthae-piperitae-folium',
    }],
  },
  'sencha-small-pot': {
    basis: 'nutrition',
    heading: '茶葉の重さと、一杯の量が手がかり',
    paragraphs: [
      'この淹れ方は小さめの湯のみ二杯分です。煎茶のカフェインを振り返るときは、淹れた条件と、何杯に分けて何杯飲んだかを一緒に覚えておくと役立ちます。',
    ],
    sources: [teaCaffeine],
  },
  'matcha-chawan': {
    basis: 'nutrition',
    heading: '一服で使う抹茶の量を知る',
    paragraphs: [
      '泡立てると見た目の量は変わりますが、カフェインを見積もる手がかりは茶碗の大きさよりも使った粉の量です。カフェインが気になる日は、同じ日に飲んだコーヒーや紅茶も合わせて振り返ります。',
    ],
    sources: [teaCaffeine],
  },

  // 薬草と生薬
  chenpi: {
    basis: 'medicine',
    heading: '陳皮は、胃腸に使う処方にも登場します',
    paragraphs: [
      '陳皮は漢方の処方に配合される生薬です。たとえば厚生労働省の承認基準にある六君子湯には、胃腸が弱く食欲が落ちたときなどの用途が記載されています。',
      '基準が説明しているのは、陳皮を含む複数の生薬を組み合わせた処方です。みかんの皮を薬用にする判断は、医師や薬剤師に相談してください。',
    ],
    sources: [kampoApproval],
  },
  dokudami: {
    basis: 'traditional',
    heading: '十薬として、便通や排尿を気にするときに使われた',
    paragraphs: [
      '東京生薬協会の資料には、ドクダミの十薬が便通や排尿のために民間で用いられてきたとあります。昔の使われ方を残した記録で、お茶を飲んでどの程度変わるかは、別に人での試験が必要です。',
    ],
    sources: [{
      label: '東京生薬協会 ｜ 十薬の基原と民間での利用',
      url: 'https://www.tokyo-shoyaku.com/wakan.php?id=116',
    }],
  },
  plantain: {
    basis: 'traditional',
    heading: '車前草と、咳にまつわる使われ方',
    paragraphs: [
      '花が咲く時期のオオバコの全草は、車前草という生薬です。民間の記録では、咳が出るときなどに使われてきました。海外の資料では別のオオバコ属植物を指す場合があるので、利用部位と学名まで読むと整理しやすくなります。',
    ],
    sources: [{
      label: '東京生薬協会 ｜ 車前草の基原と民間での利用',
      url: 'https://www.tokyo-shoyaku.com/wakan.php?id=115',
    }],
  },
  geranium: {
    basis: 'traditional',
    heading: 'ゲンノショウコと、昔の整腸の知恵',
    paragraphs: [
      'ゲンノショウコは、お腹の調子が気になるときの民間薬として記録されています。体調によって原因は異なるため、下痢などが続くときは医療機関で原因を確かめましょう。',
    ],
    sources: [{
      label: '熊本大学薬学部 ｜ ゲンノショウコの民間での利用',
      url: 'https://www.pharm.kumamoto-u.ac.jp/flower/data/h2610/201411calendor_gennosyoko.pdf',
    }],
  },
  kikyo: {
    basis: 'traditional',
    heading: '桔梗根は、咳や痰に使う処方にも',
    paragraphs: [
      '国立医薬品食品衛生研究所の資料では、キキョウの根を咳をしずめたり痰を出しやすくしたりする目的で使う生薬として紹介しています。桔梗湯などで用いられるのは、薬用に調製された根です。',
    ],
    sources: [{
      label: '国立医薬品食品衛生研究所 ｜ 桔梗根の用途と配合処方',
      url: 'https://www.nihs.go.jp/dpp/onshitsu/list/17-TM-002.html',
    }],
  },
  'peony-root': {
    basis: 'medicine',
    heading: '芍薬甘草湯は、急な筋肉のけいれんによる痛みに',
    paragraphs: [
      'シャクヤクの根は甘草とともに、承認された漢方製剤「芍薬甘草湯」に使われます。一般用医薬品では、急な筋肉のけいれんを伴うこむら返りなどに用いられます。',
      '用途が示されているのは製品の処方です。使えるか迷ったときは、添付文書と服用中の薬が分かるものを薬剤師に見せて相談できます。',
    ],
    caution: '甘草を含むほかの漢方薬と重なるときは、低カリウム血症などへの注意が必要です。',
    sources: [peonyMedicine, licorice],
  },
  'japanese-angelica': {
    basis: 'medicine',
    heading: '当帰を含む処方には、月経痛などの用途があります',
    paragraphs: [
      'トウキの根を使う「当帰芍薬散」は複数の生薬を組み合わせた漢方製剤です。一般用医薬品の承認基準では、冷えや貧血傾向などの条件を示したうえで、月経痛などに用いる処方として扱われます。',
      '月経痛や冷えにはさまざまな原因があります。製品の対象や併用する薬は、添付文書や医療者への相談で確かめましょう。',
    ],
    sources: [kampoApproval],
  },
  'roots-and-ginseng': {
    basis: 'research',
    heading: 'オタネニンジンの根と疲労感',
    paragraphs: [
      'アジア人参の研究には、一般的な疲労感がわずかに軽くなったとする結果があります。人参の使い方や参加者の違いもあり、研究結果は一貫していません。',
    ],
    caution: '不眠が報告されており、医薬品と相互作用する可能性があります。服薬中は人参のサプリメントを始める前に相談してください。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ アジア人参と疲労、安全性',
      url: 'https://www.nccih.nih.gov/health/asian-ginseng',
    }],
  },
  turmeric: {
    basis: 'research',
    heading: 'ウコンの成分と、ひざの関節痛',
    paragraphs: [
      '変形性ひざ関節症の人を対象に、ウコンの成分であるクルクミンを含む製品を試した研究があります。痛みや動きやすさが改善したという報告がある一方、製品の違いもあり、質の高い研究がさらに必要です。',
    ],
    caution: '吸収しやすく加工したクルクミン製品では、肝障害が報告されています。濃縮製品を利用する場合は原材料と注意表示を確かめましょう。',
    sources: [turmericResearch],
  },
  'licorice-root': {
    basis: 'safety',
    heading: '甘草のグリチルリチンと血圧',
    paragraphs: [
      '甘草は医薬品や一部の食品で見かける原料です。グリチルリチンを多くとったり長期にとったりすると、血圧の上昇や、不整脈などの重い影響につながることがあります。',
      '甘草を使う医薬品の効能は製品ごとに決まっています。漢方薬、のどの薬、サプリメントなどを併用する場合は、成分の重複を確認できます。',
    ],
    caution: '高血圧や心臓・腎臓の病気がある人は、グリチルリチンを含む製品を続けてとる前に医師や薬剤師に相談してください。',
    sources: [licorice, peonyMedicine],
  },
  'reading-licorice-labels': {
    basis: 'safety',
    heading: '複数の箱に甘草があったら、重複を確認',
    paragraphs: [
      '甘草を含む医薬品の注意事項には、体のカリウムが低下して、筋力の低下などが起こる場合があると記されています。成分欄にカンゾウやグリチルリチン酸とあったら、服用中の製品をまとめて相談する手がかりになります。',
    ],
    sources: [peonyMedicine],
  },
  'adlay-grain': {
    basis: 'medicine',
    heading: 'いぼの治療に用いるヨクイニン製剤',
    paragraphs: [
      'ハトムギの種子から調製したヨクイニンを原料とする医薬品には、一部のいぼ（疣贅）の治療に用いられる製剤があります。',
      '用途は医薬品としてのエキス製剤について示されたものです。食卓で使うハトムギやお茶は食品として楽しみ、皮膚の変化が気になるときは診察を受けて原因を確かめます。',
    ],
    sources: [{
      label: 'くすりの適正使用協議会 ｜ ヨクイニン製剤の患者向け情報',
      url: 'https://www.rad-ar.or.jp/siori/search/result?n=7835',
    }],
  },
  'cassia-seed': {
    basis: 'traditional',
    heading: '決明子は、便通を気にするときに使われた',
    paragraphs: [
      '東京生薬協会の資料では、エビスグサなどの種子を使う決明子が、民間で便通を穏やかに促す目的で使われてきたと説明しています。販売される「ハブ茶」は配合や原料も商品によって違います。',
    ],
    sources: [{
      label: '東京生薬協会 ｜ 決明子の原料と伝統的な利用',
      url: 'https://www.tokyo-shoyaku.com/wakan.php?id=68',
    }],
  },
  'loquat-parts': {
    basis: 'traditional',
    heading: '咳や痰の資料に登場するのは、枇杷葉',
    paragraphs: [
      'ビワの葉を使う枇杷葉は、咳をしずめたり痰を出しやすくしたりする目的で、伝統的な資料に登場します。資料を読むときは、葉の話か、果肉や種の話かを確かめましょう。',
    ],
    caution: '農林水産省は、ビワの種や種の粉末は食べないよう呼びかけています。',
    sources: [
      { label: '東京生薬協会 ｜ 枇杷葉の基原と利用', url: 'https://www.tokyo-shoyaku.com/wakan.php?id=207' },
      { label: '農林水産省 ｜ ビワの種子の粉末に関する注意', url: 'https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/loquat_kernels.html' },
    ],
  },
  chamomile: {
    basis: 'research',
    heading: 'カモミールの抽出物で、不安を調べた試験',
    paragraphs: [
      'カモミールの抽出物を使った初期の試験では、全般性不安症の症状が軽くなる可能性が報告されています。根拠はまだ限られ、カモミールティーを飲む場合や、不眠への効果は研究が必要です。',
    ],
    caution: 'ブタクサなどキク科の植物にアレルギーがある人は反応が出やすく、ワルファリンとの相互作用も報告されています。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ カモミールの研究と安全性',
      url: 'https://www.nccih.nih.gov/health/chamomile',
    }],
  },

  // アーユルヴェーダと健康
  tulsi: {
    basis: 'research',
    heading: 'トゥルシーの抽出物と、感じるストレス',
    paragraphs: [
      'ストレスを感じている成人を対象とした試験で、トゥルシーの規格化された抽出物をとった群は、対照群より自覚するストレスが改善しました。',
      '一つの製品を用いた試験です。家庭で淹れたトゥルシーティーで同じ変化が出るかや、長期の影響には別の研究が必要です。',
    ],
    sources: [{
      label: 'トゥルシー抽出物とストレスの比較試験（2022年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/36185698/',
    }],
  },
  amla: {
    basis: 'research',
    heading: 'アムラの果実製品と、血中の脂質',
    paragraphs: [
      'アムラの果実を使った製品の試験を集めた解析では、LDLコレステロールが下がったという結果がありました。試験ごとの結果の差は大きく、利用した製品や対象者によって期待できる変化は変わります。',
      '果実を料理で食べる場合や、病気を予防できるかどうかは、別の研究課題です。',
    ],
    sources: [{
      label: 'アムラ果実の臨床試験をまとめた解析（2023年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/37296402/',
    }],
  },
  ashwagandha: {
    basis: 'research',
    heading: 'アシュワガンダと睡眠やストレス',
    paragraphs: [
      '一部のアシュワガンダ製品を使った人での研究では、不眠やストレスに改善が見られました。試験によって使った抽出物が異なり、長く使った場合の有効性や安全性のデータは限られています。',
    ],
    caution: '妊娠中や授乳中は使用を避けてください。甲状腺の病気や服薬がある人にも注意が必要で、まれに肝障害が報告されています。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ アシュワガンダの研究と安全性',
      url: 'https://www.nccih.nih.gov/health/ashwagandha',
    }],
  },
  'brahmi-bacopa': {
    basis: 'research',
    heading: 'バコパと注意の速さを調べた試験',
    paragraphs: [
      'バコパの抽出物を調べた以前の解析では、注意を向ける速さに改善の可能性が報告されました。健康な人を対象とする2026年のレビューでは、注意や作業記憶への効果を支持する結果は得られず、研究結果にはばらつきがあります。',
      '研究を読むときは、認知全体の話か、特定の課題の成績かまで見ると、何が分かったかを追いやすくなります。',
    ],
    sources: [
      { label: 'バコパ抽出物と認知機能の解析（2014年）', url: 'https://pubmed.ncbi.nlm.nih.gov/24252493/' },
      { label: '植物由来成分と認知機能のレビュー（2026年）', url: 'https://pubmed.ncbi.nlm.nih.gov/41575193/' },
    ],
  },
  'gotu-kola': {
    basis: 'research',
    heading: 'ツボクサと記憶を調べた研究は、根拠が限られます',
    paragraphs: [
      'ツボクサを使った人での試験を集めたレビューでは、全体として認知機能を改善する十分な根拠は得られていません。試験ごとに使う製品や評価する項目が異なり、記憶への効果を考えるには追加の研究が必要です。',
    ],
    sources: [{
      label: 'ツボクサと認知機能の系統的レビュー（2017年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/28878245/',
    }],
  },
  shatavari: {
    basis: 'research',
    heading: 'シャターヴァリーの根と、産後の母乳量',
    paragraphs: [
      '根の抽出物を使った小規模な試験では、産後早い時期の母乳量が増えたと報告されています。製品の違いや長期の影響、乳児への安全性は、さらに研究が必要です。',
    ],
    caution: '母乳量や授乳で気になることがあるときは、サプリメントを始める前に助産師や医師に相談できます。',
    sources: [{
      label: '米国国立医学図書館 LactMed ｜ シャターヴァリーと授乳の研究',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK501813/',
    }],
  },
  'spices-and-extracts': {
    basis: 'safety',
    heading: '吸収しやすい製品は、安全性も一緒に見る',
    paragraphs: [
      'クルクミンの吸収を高めた一部の製品では、肝臓の障害が報告されています。植物名が同じでも、研究で使った形や、製品に含まれるほかの成分まで見ると、結果を読み違えにくくなります。',
    ],
    sources: [turmericResearch, healthFoodSafety],
  },

  // スパイスと台所
  'spice-pantry': {
    basis: 'nutrition',
    heading: '香りを足し、使う塩を少し減らす',
    paragraphs: [
      '香辛料やハーブは、塩の量を抑えながら味わいを足す手がかりです。食塩に含まれるナトリウムをとりすぎると血圧が上がりやすく、減塩は血圧の管理に役立ちます。',
      'ブレンドには食塩入りもあります。小瓶を裏返して、どの材料で味がつくか見てみましょう。',
    ],
    sources: [sodium],
  },
  fenugreek: {
    basis: 'research',
    heading: 'フェヌグリークの種子と血糖値',
    paragraphs: [
      '2型糖尿病の人を対象にした試験では、フェヌグリークで血糖値が下がったという報告があります。研究の質にはばらつきがあり、治療での有用性を判断するには追加の研究が必要です。',
    ],
    caution: 'サプリメントなどで多くとると血糖が下がりすぎることがあります。妊娠中は、通常の食事でとる量を超える摂取を避けてください。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ フェヌグリークの研究と安全性',
      url: 'https://www.nccih.nih.gov/health/fenugreek',
    }],
  },
  'fennel-fruit': {
    basis: 'traditional',
    heading: 'フェンネルの果実と、軽いお腹の張り',
    paragraphs: [
      '欧州医薬品庁の資料には、スイートフェンネルの果実を使う生薬製品が、軽いお腹の張りやガスの不快感を和らげるために伝統的に使われてきたとあります。長年の使用をもとにした説明です。',
    ],
    caution: '妊娠・授乳中や子どもの生薬製品の使用には注意が必要です。表示を確認し、迷うときは医療者に相談してください。',
    sources: [{
      label: '欧州医薬品庁 ｜ スイートフェンネル果実の伝統用途',
      url: 'https://www.ema.europa.eu/en/medicines/herbal/foeniculi-dulcis-fructus',
    }],
  },
  cinnamon: {
    basis: 'research',
    heading: 'シナモンと血糖値の研究は、結論が分かれます',
    paragraphs: [
      'シナモン製品が血糖の管理に役立つかは研究されています。使ったシナモンの種や成分量が試験で異なるため、糖尿病に対する効果は明確になっていません。',
    ],
    caution: 'カシアのシナモンにはクマリンが含まれます。肝臓に病気がある人は、サプリメントなどで長くとる前に相談してください。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ シナモンの研究とクマリン',
      url: 'https://www.nccih.nih.gov/health/cinnamon',
    }],
  },
  'saffron-stigma': {
    basis: 'research',
    heading: 'サフランの製品と気分を調べた試験',
    paragraphs: [
      '成人の試験をまとめた解析では、サフランの製品で、本人が評価した抑うつや不安の指標が改善したと報告されています。医療者が評価した指標は明確な改善が見られず、評価方法によって結果が異なりました。',
      '研究の対象はサフランを含む補助食品です。料理に香りをつける量での効果は、別の研究が必要です。',
    ],
    sources: [{
      label: 'サフランと抑うつ・不安の系統的レビュー（2026年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/41693488/',
    }],
  },
  'black-peppercorn': {
    basis: 'nutrition',
    heading: 'ひきたての香りを、塩味の助けに',
    paragraphs: [
      'こしょうの香りや軽い辛みを足すと、卓上で塩を足す量を控えたいときに使えます。減塩が血圧の管理に役立つという話なので、こしょうの量をふやすより、使った塩やしょうゆの量に目を向けましょう。',
    ],
    sources: [sodium],
  },
  'masala-chai': {
    basis: 'nutrition',
    heading: 'スパイスの香りで、甘さを調整しやすく',
    paragraphs: [
      '甘さを控えたいときは、砂糖を少なめにしてから、ミルクとスパイスの香りで好みの加減を探せます。紅茶を煮出すチャイにはカフェインも含まれます。',
    ],
    sources: [unsweetenedDrinks, teaCaffeine],
  },

  // 台所と健康と暮らし
  ginger: {
    basis: 'research',
    heading: 'ショウガと、妊娠に伴う吐き気',
    paragraphs: [
      'ショウガを使った人での研究には、妊娠に伴う吐き気や嘔吐（つわり）を和らげる可能性が示されたものがあります。試験は主にサプリメントを対象としていて、料理や一杯のショウガ湯に使う量の効果は別に調べる必要があります。',
    ],
    caution: '妊娠中にサプリメントを利用したいときや、吐き気で水分をとりにくいときは、産科の医療者に相談してください。',
    sources: [ginger],
  },
  'ginger-tea': {
    basis: 'nutrition',
    heading: 'ショウガ湯は、温かく水分をとりたいときに',
    paragraphs: [
      'ショウガの香りで、甘さを足さずに飲みやすい日もあります。吐き気について研究されたショウガ製品は、主にサプリメントです。ショウガ湯の濃さでその結果を見積もるには研究が必要です。',
    ],
    sources: [unsweetenedDrinks, ginger],
  },
  shiso: {
    basis: 'nutrition',
    heading: '青じその葉にはベータカロテン',
    paragraphs: [
      'しその生の葉には、体内で一部がビタミンAに変わるベータカロテンが含まれます。ビタミンAは皮膚や粘膜を健康に保つために必要です。薬味では一度に使う量が少ないので、野菜の皿などと合わせて食事全体を見てみましょう。',
    ],
    sources: [
      { label: '文部科学省 ｜ しその葉の食品成分', url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06095_7' },
      { label: '厚生労働省 ｜ 野菜のベータカロテンとビタミンA', url: 'https://kennet.mhlw.go.jp/information/information/food/e-03-015' },
    ],
  },
  yuzu: {
    basis: 'nutrition',
    heading: 'ゆずの果皮と、ビタミンC',
    paragraphs: [
      '生のゆずの果皮にはビタミンCが含まれます。ビタミンCは、体内でコラーゲンをつくるのに必要です。香りづけに使う皮は少量なので、ほかの野菜や果物も合わせてとります。',
    ],
    sources: [
      { label: '文部科学省 ｜ ゆずの果皮の食品成分', url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=7_07142_7' },
      vitaminC,
    ],
  },
  'yuzu-daikon': {
    basis: 'nutrition',
    heading: '酸味をきかせて、調味料の量を見直す',
    paragraphs: [
      'ゆずの香りと酸味を残すと、塩を足したくなる場面で味わいを支えます。塩分を控えたい日は、レシピの調味料のほかに食卓で足す分も見ると、一食の摂取量を考えやすくなります。',
    ],
    sources: [sodium],
  },
  'lotus-root-holes': {
    basis: 'nutrition',
    heading: 'れんこんからとれる、食物繊維とビタミンC',
    paragraphs: [
      'れんこんには食物繊維とビタミンCが含まれます。食物繊維は便通を支え、ビタミンCはコラーゲンをつくるのに必要です。食品成分表の数字を比べるときは、生の値か、加熱した値かも見ます。',
    ],
    sources: [lotusRoot, fibre, vitaminC],
  },
  'lotus-root-kinpira': {
    basis: 'nutrition',
    heading: 'れんこんの小鉢で、野菜と食物繊維を足す',
    paragraphs: [
      'れんこんのきんぴらを添えると、野菜の副菜が一皿増え、食物繊維をとる機会になります。塩分が気になる日は、味つけに使うしょうゆの量も合わせて考えます。',
    ],
    sources: [lotusRoot, fibre, sodium],
  },
  'tea-and-caffeine': {
    basis: 'nutrition',
    heading: '眠気が軽くなる一方で、眠る時刻にも関わる',
    paragraphs: [
      'カフェインには一時的に眠気を減らす働きがあります。寝る時間の近くにとると、眠りの長さや質に響く人もいます。眠りを振り返る日は、お茶だけでなく、コーヒーやチョコレートなどをとった時間も思い出しましょう。',
    ],
    sources: [caffeineAndSleep, teaCaffeine],
  },
  'meal-balance': {
    basis: 'nutrition',
    heading: '食物繊維は、穀類や豆、野菜の皿から',
    paragraphs: [
      '食物繊維は便通を支える成分です。野菜だけでなく、豆や全粒穀物、果物も食物繊維をとれる食材です。一皿でそろえる日も、別々の食事で補う日も、献立の中に入っているかを見てみます。',
    ],
    sources: [healthyDiet, fibre],
  },
  'whole-fruit-and-juice': {
    basis: 'nutrition',
    heading: '果肉ごと食べると、繊維をとりやすい',
    paragraphs: [
      '便通を支える食物繊維を意識するなら、搾ってこしたジュースより、果肉ごとの果物からとりやすくなります。世界保健機関の食事指針では、果汁に自然に含まれる糖も、量を控えめにする「遊離糖類」に含めています。',
    ],
    sources: [fibre, healthyDiet],
  },
  'reading-salt-on-labels': {
    basis: 'nutrition',
    heading: '食塩をとりすぎないことは、血圧の管理につながる',
    paragraphs: [
      'ナトリウムを多くとると血圧が上がりやすくなります。食塩相当量の表示は、よく使う調味料や主菜の中から、減らしやすいところを見つける手がかりです。',
    ],
    sources: [sodium],
  },
};
