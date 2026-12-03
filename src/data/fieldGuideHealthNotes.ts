import type { GuideSource } from './fieldGuide';
import { healthFoodSafety, turmericResearch } from './fieldGuideReferences';

export const HEALTH_BASIS_LABELS = {
  research: '人での研究',
  traditional: '昔からの使い方',
  medicine: '承認された薬の用途',
  nutrition: '食事と栄養',
  safety: '使うときの注意',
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
    heading: 'お茶のカフェインと、眠る時間',
    paragraphs: [
      '緑茶、紅茶、烏龍茶にはカフェインが入っています。眠気が一時的にやわらぐことがあり、寝る前に飲むと眠りに響く人もいます。',
      '一杯に入る量は茶葉や淹れ方で変わります。成分表では、お茶の名前の隣にある測定条件も見てみましょう。',
    ],
    sources: [teaCaffeine, caffeineAndSleep],
  },
  'sencha-leaves': {
    basis: 'research',
    heading: '緑茶と、血液検査のLDLコレステロール',
    paragraphs: [
      '緑茶の製品を使った試験では、血液検査で「悪玉」とも呼ばれるLDLコレステロールが少し下がった例があります。',
      '参加者の少ない試験が多く、主に緑茶の成分を取り出した製品を使っています。急須で淹れた煎茶でどの程度変わるかは、今後の研究課題です。',
    ],
    sources: [greenTea],
  },
  'hojicha-roast': {
    basis: 'nutrition',
    heading: 'ほうじ茶にもカフェインがあります',
    paragraphs: [
      '茶葉を焙じたほうじ茶にも、カフェインは含まれます。夜の一杯が眠りに響くと感じるなら、商品の表示や飲んだ時刻を振り返る手がかりにできます。',
    ],
    sources: [teaCaffeine, caffeineAndSleep],
  },
  'genmaicha-roasted-rice': {
    basis: 'nutrition',
    heading: '炒り米を混ぜても、茶葉のカフェインは残ります',
    paragraphs: [
      '農林水産省の表では、記載の条件で淹れた玄米茶は煎茶よりカフェインが少なめでした。茶葉と米の割合や、湯の温度が変わると、一杯の量も変わります。',
      '抹茶を加えた商品もあるので、カフェインが気になるときは原材料や表示を見てください。',
    ],
    sources: [teaCaffeine],
  },
  'matcha-tencha': {
    basis: 'nutrition',
    heading: '抹茶は、使った粉の量を見ます',
    paragraphs: [
      '抹茶は茶葉の粉を湯と合わせて飲むお茶です。カフェインの量は、使った粉の重さが手がかりになります。',
      '成分表では、抹茶は粉の重さ、煎茶は淹れたお茶の量を基にした数字です。まず単位を見れば、一杯分を考えやすくなります。',
    ],
    sources: [teaCaffeine],
  },
  'black-tea-styles': {
    basis: 'research',
    heading: '紅茶を飲む時間と、食事からとる鉄',
    paragraphs: [
      '貧血のない成人女性12人の試験では、穀物の食事と一緒に紅茶を飲むと「非ヘム鉄」の吸収が下がりました。豆などにも含まれる種類の鉄です。',
      'この試験では食事と紅茶の時間を離すと、影響が小さくなりました。貧血が気になる場合は、まず鉄の状態を医療者に確認しましょう。',
    ],
    sources: [{
      label: '紅茶を飲む時刻と鉄の吸収の比較試験（2017年）',
      url: 'https://ueaeprints.uea.ac.uk/id/eprint/65903/',
    }],
  },
  'oolong-tea-rolled': {
    basis: 'nutrition',
    heading: '甘くしない烏龍茶で、水分をとる',
    paragraphs: [
      '甘い飲料を無糖の烏龍茶に替えると、水分をとりながら、飲みものに加えられた砂糖を減らせます。',
      '烏龍茶にもカフェインがあります。眠りが気になる日は、夕食に合わせて飲んだ分も思い出してみてください。',
    ],
    sources: [unsweetenedDrinks, teaCaffeine],
  },
  'barley-tea': {
    basis: 'nutrition',
    heading: '麦茶は無糖の飲みものにしやすい',
    paragraphs: [
      '大麦だけの麦茶を甘くせず淹れると、砂糖を加えずに水分をとれます。',
      '作り置きは清潔な容器に入れ、商品にある保存の案内を確認してください。',
    ],
    sources: [unsweetenedDrinks],
  },
  'buckwheat-tea': {
    basis: 'nutrition',
    heading: '甘さを足さずに飲める、そば茶',
    paragraphs: [
      '砂糖を加えていないそば茶も、水分をとる飲みものの一つです。袋入りの商品は、甘みのある材料を混ぜていることもあります。',
    ],
    caution: 'そばはアレルギー表示の対象です。そばアレルギーがある方は原材料を確認し、そばを含む飲みものは避けてください。',
    sources: [unsweetenedDrinks, allergens],
  },
  'rooibos-tea': {
    basis: 'research',
    heading: 'ルイボスと、血液中の脂質',
    paragraphs: [
      'ルイボスをとった人で、血液中のLDLコレステロールなどの数値が下がったとする試験があります。',
      '試験や参加者の数は少なく、飲んだ量やルイボスの種類もさまざまです。普段の飲み方でどの程度変わるかは、今後の研究課題です。',
    ],
    sources: [{
      label: '人でのルイボス研究を集めたレビュー（2024年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/38204815/',
    }],
  },
  'hibiscus-infusion': {
    basis: 'research',
    heading: 'ローゼルをとると、血圧はどう変わる？',
    paragraphs: [
      '成人の試験をまとめた研究では、ローゼルをとった人の上の血圧（収縮期血圧）が下がった例があります。下がり方は試験によって大きく違いました。',
      '高血圧の人に絞ったコクランの調査では、効果を判断するには根拠が足りないとされています。対象にした人や使った製品を読むと、結論が分かれた理由が見えてきます。',
    ],
    caution: '血圧の治療中に抽出物などを取り入れたい場合は、製品の表示を持って医師や薬剤師に相談してください。',
    sources: [
      { label: 'ローゼルと血圧の試験をまとめた解析（2022年）', url: 'https://pubmed.ncbi.nlm.nih.gov/34927694/' },
      { label: 'コクラン ｜ 高血圧の成人に絞ったレビュー', url: 'https://www.cochrane.org/evidence/CD007894_red-tea-roselle-lowering-blood-pressure-adults' },
    ],
  },
  'peppermint-infusion': {
    basis: 'traditional',
    heading: '食後のお腹の張りに使われてきた葉',
    paragraphs: [
      '欧州医薬品庁の資料では、ペパーミントの葉を使う生薬製品が、消化不良やお腹のガスによる不快感に使われてきたと紹介されています。',
      '長年の使い方を記録した資料です。市販のミントティーを飲んだときの効果は、別に研究が必要です。',
    ],
    caution: '胃酸が逆流しやすい人は、ペパーミントの葉を使った製品で胸やけが強くなることがあります。',
    sources: [{
      label: '欧州医薬品庁 ｜ ペパーミントの葉の伝統用途と注意点',
      url: 'https://www.ema.europa.eu/en/medicines/herbal/menthae-piperitae-folium',
    }],
  },
  'sencha-small-pot': {
    basis: 'nutrition',
    heading: '急須の一杯は、何人で分けた？',
    paragraphs: [
      'この淹れ方は小さめの湯のみ二杯分です。煎茶のカフェインを振り返るなら、淹れ方と一緒に、何杯に分けて自分は何杯飲んだかを覚えておくと役立ちます。',
    ],
    sources: [teaCaffeine],
  },
  'matcha-chawan': {
    basis: 'nutrition',
    heading: '一服のカフェインは粉の量が手がかり',
    paragraphs: [
      '泡を立てると見た目の量は変わります。カフェインを見積もる手がかりは、茶碗の大きさより、入れた粉の量です。',
      'カフェインが気になる日は、その日に飲んだコーヒーや紅茶も一緒に数えてみましょう。',
    ],
    sources: [teaCaffeine],
  },

  // 薬草と生薬
  chenpi: {
    basis: 'medicine',
    heading: 'みかんの皮を使う生薬と、胃腸の薬',
    paragraphs: [
      '陳皮（ちんぴ）を配合する漢方薬の一つに六君子湯（りっくんしとう）があります。承認基準では、胃腸が弱く食欲が落ちたときなどに使う処方です。',
      'この用途は、陳皮とほかの生薬を組み合わせた処方について示されています。',
    ],
    sources: [kampoApproval],
  },
  dokudami: {
    basis: 'traditional',
    heading: 'お通じや排尿のために使われてきた十薬',
    paragraphs: [
      'ドクダミを使う生薬の名は十薬（じゅうやく）です。東京生薬協会の資料には、昔からお通じや排尿のために用いられてきたとあります。',
      'お茶にした場合にどの程度変化があるかは、人での試験が必要です。',
    ],
    sources: [{
      label: '東京生薬協会 ｜ 十薬の基原と民間での利用',
      url: 'https://www.tokyo-shoyaku.com/wakan.php?id=116',
    }],
  },
  plantain: {
    basis: 'traditional',
    heading: '咳が出るときに使われてきた車前草',
    paragraphs: [
      '花の時期のオオバコの全草を使う生薬は車前草（しゃぜんそう）です。民間では、咳が出るときなどに用いられてきました。',
      '海外の資料では別の種類のオオバコを指す場合があります。学名と使う部位を一緒に読むと、どの植物の話かたどれます。',
    ],
    sources: [{
      label: '東京生薬協会 ｜ 車前草の基原と民間での利用',
      url: 'https://www.tokyo-shoyaku.com/wakan.php?id=115',
    }],
  },
  geranium: {
    basis: 'traditional',
    heading: 'ゲンノショウコはお腹の調子が気になるときに',
    paragraphs: [
      'ゲンノショウコをお腹の調子が気になるときに使った記録が残っています。身近な草を覚え、暮らしの中で使い方を伝えてきた例です。',
      '下痢などが続く場合は、医療機関で原因を確かめましょう。',
    ],
    sources: [{
      label: '熊本大学薬学部 ｜ ゲンノショウコの民間での利用',
      url: 'https://www.pharm.kumamoto-u.ac.jp/flower/data/h2610/201411calendor_gennosyoko.pdf',
    }],
  },
  kikyo: {
    basis: 'traditional',
    heading: 'キキョウの根が入る、咳やたんの処方',
    paragraphs: [
      '国立医薬品食品衛生研究所の資料では、キキョウの根を、咳をしずめたり、たんを出しやすくしたりするために使う生薬として紹介しています。',
      '桔梗湯（ききょうとう）などに使われるのは、薬用に調製された根です。',
    ],
    sources: [{
      label: '国立医薬品食品衛生研究所 ｜ 桔梗根の用途と配合処方',
      url: 'https://www.nihs.go.jp/dpp/onshitsu/list/17-TM-002.html',
    }],
  },
  'peony-root': {
    basis: 'medicine',
    heading: 'こむら返りなどに使う芍薬甘草湯',
    paragraphs: [
      '芍薬甘草湯（しゃくやくかんぞうとう）は、シャクヤクの根と甘草を使う漢方薬です。承認された一般用医薬品には、筋肉が急につるときの痛みに使うものがあります。',
      '自分の症状や服用中の薬に合うかは、製品の説明書やお薬手帳を持って薬剤師に相談できます。',
    ],
    caution: '甘草が入った漢方薬を重ねて使うと、体のカリウムが減るなどの副作用に注意が必要です。',
    sources: [peonyMedicine, licorice],
  },
  'japanese-angelica': {
    basis: 'medicine',
    heading: '月経痛などに使う処方に、トウキの根',
    paragraphs: [
      '当帰芍薬散（とうきしゃくやくさん）は、トウキの根などを組み合わせた漢方薬です。一般用の承認基準には、冷えや貧血の傾向などの条件と、月経痛などに使うことが書かれています。',
      '月経痛や冷えの原因はさまざまです。使うときは、製品の説明書と今飲んでいる薬を薬剤師に見せて相談できます。',
    ],
    sources: [kampoApproval],
  },
  'roots-and-ginseng': {
    basis: 'research',
    heading: '薬用人参の根で、疲れやすさを調べる',
    paragraphs: [
      'オタネニンジン（高麗人参）を使った試験には、疲れの感じ方が少しやわらいだものがあります。',
      '使われた製品や参加者は試験によって異なり、結果はそろっていません。',
    ],
    caution: '不眠が報告されており、医薬品と相互作用する可能性があります。服薬中は人参のサプリメントを始める前に相談してください。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ アジア人参と疲労、安全性',
      url: 'https://www.nccih.nih.gov/health/asian-ginseng',
    }],
  },
  turmeric: {
    basis: 'research',
    heading: 'ウコンの成分で、ひざの痛みを調べた研究',
    paragraphs: [
      'ひざの軟骨などが傷む病気（変形性ひざ関節症）の人に、ウコンの成分「クルクミン」を含む製品を試した研究があります。',
      '痛みが軽くなったり、動きやすくなったりした報告があります。製品の違いもあるため、質の高い試験を重ねる必要があります。',
    ],
    caution: '吸収しやすく加工したクルクミン製品では、肝障害が報告されています。濃縮製品を利用する場合は原材料と注意表示を確かめましょう。',
    sources: [turmericResearch],
  },
  'licorice-root': {
    basis: 'safety',
    heading: '甘草を多くとると、血圧や脈に影響することも',
    paragraphs: [
      '甘草にはグリチルリチンという成分があります。多くとったり長くとったりすると、血圧が上がったり、脈が乱れたりすることがあります。',
      '漢方薬、のどの薬、サプリメントなどで、同じ成分が重なることがあります。',
    ],
    caution: '高血圧や心臓・腎臓の病気がある人は、グリチルリチンを含む製品を続けてとる前に医師や薬剤師に相談してください。',
    sources: [licorice, peonyMedicine],
  },
  'reading-licorice-labels': {
    basis: 'safety',
    heading: '二つの箱に「甘草」があったら',
    paragraphs: [
      '甘草を含む薬の注意事項には、体のカリウムが減って、筋力が落ちることがあると書かれています。',
      '成分欄にカンゾウやグリチルリチン酸があったら、使っている箱や写真をそろえると、薬剤師に相談しやすくなります。',
    ],
    sources: [peonyMedicine],
  },
  'adlay-grain': {
    basis: 'medicine',
    heading: 'ハトムギの種子から、いぼに使う薬へ',
    paragraphs: [
      'ハトムギの種子を薬用に調製したものがヨクイニンです。ヨクイニンの成分を取り出した薬の一部は、いぼの治療に使われます。',
      'ここでの用途は薬として作られた製品の話です。皮膚の変化が気になるときは、診察で原因を確かめましょう。',
    ],
    sources: [{
      label: 'くすりの適正使用協議会 ｜ ヨクイニン製剤の患者向け情報',
      url: 'https://www.rad-ar.or.jp/siori/search/result?n=7835',
    }],
  },
  'cassia-seed': {
    basis: 'traditional',
    heading: '決明子は、お通じのために使われた種',
    paragraphs: [
      '決明子（けつめいし）は、エビスグサなどの種子を使う生薬です。民間では、お通じを穏やかに促すために使われてきました。',
      '「ハブ茶」という名前で売られる飲料は、商品によって原料や混ぜるものが違います。',
    ],
    sources: [{
      label: '東京生薬協会 ｜ 決明子の原料と伝統的な利用',
      url: 'https://www.tokyo-shoyaku.com/wakan.php?id=68',
    }],
  },
  'loquat-parts': {
    basis: 'traditional',
    heading: '咳やたんの資料では、ビワの葉の話',
    paragraphs: [
      'ビワの葉を使う生薬は枇杷葉（びわよう）です。伝統の資料には、咳をしずめたり、たんを出しやすくしたりする目的で登場します。',
      'ビワの話を読むときは、葉、果肉、種のどの部分かを確かめてください。',
    ],
    caution: '農林水産省は、ビワの種や種の粉末は食べないよう呼びかけています。',
    sources: [
      { label: '東京生薬協会 ｜ 枇杷葉の基原と利用', url: 'https://www.tokyo-shoyaku.com/wakan.php?id=207' },
      { label: '農林水産省 ｜ ビワの種子の粉末に関する注意', url: 'https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/loquat_kernels.html' },
    ],
  },
  chamomile: {
    basis: 'research',
    heading: 'カモミールの成分を使い、不安を調べた試験',
    paragraphs: [
      'カモミールの成分を取り出した製品を使う試験では、全般性不安症の症状が軽くなる可能性が報告されています。',
      'まだ初期の研究です。お茶として飲む場合や、寝つきへの効果は、さらに調べる必要があります。',
    ],
    caution: 'ブタクサなどキク科の植物にアレルギーがある人は反応が出やすくなります。血液を固まりにくくする薬のワルファリンとの飲み合わせにも注意してください。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ カモミールの研究と安全性',
      url: 'https://www.nccih.nih.gov/health/chamomile',
    }],
  },

  // アーユルヴェーダと健康
  tulsi: {
    basis: 'research',
    heading: 'トゥルシーと、本人が感じるストレス',
    paragraphs: [
      'ストレスを感じている成人の試験では、トゥルシーの成分を一定にそろえた製品をとった人で、自分で答えたストレスの点数が改善しました。',
      'この試験で使ったのは一つの製品です。トゥルシーのお茶を飲む場合や、長く使う場合は、別の研究が必要です。',
    ],
    sources: [{
      label: 'トゥルシー抽出物とストレスの比較試験（2022年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/36185698/',
    }],
  },
  amla: {
    basis: 'research',
    heading: 'アムラの果実を使った製品と、血液検査',
    paragraphs: [
      'アムラの果実を使った試験をまとめると、血液検査で見るLDLコレステロールが下がったという結果がありました。ただ、試験ごとの変化には大きな幅がありました。',
      '食卓で果実を食べた場合や、病気の予防につながるかは、これから調べることです。',
    ],
    sources: [{
      label: 'アムラ果実の臨床試験をまとめた解析（2023年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/37296402/',
    }],
  },
  ashwagandha: {
    basis: 'research',
    heading: 'アシュワガンダと、眠りやストレス',
    paragraphs: [
      '一部の製品を使った試験では、眠れない悩みや、ストレスの感じ方に改善が見られました。',
      '試験ごとに使った製品が違います。長く使ったときの効果と安全性を知るには、さらに調べる必要があります。',
    ],
    caution: '妊娠中や授乳中は使用を避けてください。甲状腺の病気や服薬がある人にも注意が必要で、まれに肝障害が報告されています。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ アシュワガンダの研究と安全性',
      url: 'https://www.nccih.nih.gov/health/ashwagandha',
    }],
  },
  'brahmi-bacopa': {
    basis: 'research',
    heading: 'バコパで、注意を向ける速さは変わる？',
    paragraphs: [
      'バコパの成分を取り出した製品で、課題に反応する速さが上がる可能性を示した研究があります。',
      '健康な人の試験を集めた2026年の調査では、注意や短い間覚えておく力（作業記憶）への効果を支持する結果は得られませんでした。どんな課題を測ったかまで読むと、結果の違いが分かります。',
    ],
    sources: [
      { label: 'バコパ抽出物と認知機能の解析（2014年）', url: 'https://pubmed.ncbi.nlm.nih.gov/24252493/' },
      { label: '植物由来成分と認知機能のレビュー（2026年）', url: 'https://pubmed.ncbi.nlm.nih.gov/41575193/' },
    ],
  },
  'gotu-kola': {
    basis: 'research',
    heading: 'ツボクサで、記憶や考える力を調べる',
    paragraphs: [
      'ツボクサを使った試験をまとめた調査では、記憶や考える力が改善するという根拠は十分ではありませんでした。',
      '製品も測り方も試験ごとに違うので、条件をそろえた研究がさらに必要です。',
    ],
    sources: [{
      label: 'ツボクサと認知機能の系統的レビュー（2017年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/28878245/',
    }],
  },
  shatavari: {
    basis: 'research',
    heading: 'シャターヴァリーの根と、産後すぐの母乳量',
    paragraphs: [
      '根の成分を取り出した製品で、産後の早い時期に母乳量が増えたとする小規模な試験があります。',
      'ほかの製品で同じ結果が出るか、長く使った場合や赤ちゃんへの安全性は、さらに調べる必要があります。',
    ],
    caution: '母乳量や授乳で気になることがあるときは、サプリメントを始める前に助産師や医師に相談できます。',
    sources: [{
      label: '米国国立医学図書館 LactMed ｜ シャターヴァリーと授乳の研究',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK501813/',
    }],
  },
  'spices-and-extracts': {
    basis: 'safety',
    heading: 'ウコンの成分を取り出した製品の注意点',
    paragraphs: [
      'ウコンの成分「クルクミン」を、体に吸収されやすい形にした一部の製品では、肝臓の障害が報告されています。',
      '製品を比べるときは、植物の名前に加え、成分の取り出し方や一緒に入っている材料も見てください。',
    ],
    sources: [turmericResearch, healthFoodSafety],
  },

  // スパイスと台所
  'spice-pantry': {
    basis: 'nutrition',
    heading: '塩を減らす日の、香りの足し方',
    paragraphs: [
      '塩をとりすぎると、血圧は上がりやすくなります。塩やしょうゆを控えたい日には、スパイスやハーブで香りを足す方法があります。',
      'ミックススパイスには食塩入りもあります。瓶の裏の原材料を見てから、味を決めましょう。',
    ],
    sources: [sodium],
  },
  fenugreek: {
    basis: 'research',
    heading: 'フェヌグリークと、血糖値の研究',
    paragraphs: [
      '2型糖尿病の人を調べた試験では、フェヌグリークをとった群で血糖値が下がった報告があります。',
      '試験の進め方や結果の確かさにばらつきがあり、治療に役立つかを判断するには、さらに研究が必要です。',
    ],
    caution: 'サプリメントなどで多くとると血糖が下がりすぎることがあります。妊娠中は、通常の食事でとる量を超える摂取を避けてください。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ フェヌグリークの研究と安全性',
      url: 'https://www.nccih.nih.gov/health/fenugreek',
    }],
  },
  'fennel-fruit': {
    basis: 'traditional',
    heading: 'フェンネルの実と、お腹の張り',
    paragraphs: [
      '欧州医薬品庁の資料では、スイートフェンネルの実を使った生薬製品が、軽いお腹の張りやガスの不快感に昔から使われてきたとされています。',
      'この説明の根拠は、長年の使い方の記録です。',
    ],
    caution: '妊娠・授乳中や子どもの生薬製品の使用には注意が必要です。表示を確認し、迷うときは医療者に相談してください。',
    sources: [{
      label: '欧州医薬品庁 ｜ スイートフェンネル果実の伝統用途',
      url: 'https://www.ema.europa.eu/en/medicines/herbal/foeniculi-dulcis-fructus',
    }],
  },
  cinnamon: {
    basis: 'research',
    heading: 'シナモンと血糖値、研究ではどうだった？',
    paragraphs: [
      'シナモン製品で血糖の管理に役立つかが調べられています。試験で使ったシナモンの種類や成分の量が違い、糖尿病への効果にはまだはっきりした結論がありません。',
    ],
    caution: 'カシアのシナモンにはクマリンが含まれます。肝臓に病気がある人は、サプリメントなどで長くとる前に相談してください。',
    sources: [{
      label: '米国国立補完統合衛生センター ｜ シナモンの研究とクマリン',
      url: 'https://www.nccih.nih.gov/health/cinnamon',
    }],
  },
  'saffron-stigma': {
    basis: 'research',
    heading: 'サフランと気分の研究は、測り方で結果が違う',
    paragraphs: [
      '成人の試験をまとめた調査では、サフランの製品を使った人が、自分で答える不安や気分の落ち込みの点数で改善を示しました。医療者が評価した項目に、同じ改善ははっきり表れませんでした。',
      '対象はサフランを含む補助食品です。料理の香りづけに使う量でどんな変化があるかは、別の研究が必要です。',
    ],
    sources: [{
      label: 'サフランと抑うつ・不安の系統的レビュー（2026年）',
      url: 'https://pubmed.ncbi.nlm.nih.gov/41693488/',
    }],
  },
  'black-peppercorn': {
    basis: 'nutrition',
    heading: '塩を足す前に、こしょうの香りを',
    paragraphs: [
      '塩を控えたいときに、ひきたてのこしょうで風味を足す方法があります。血圧のために塩分を減らしたい日は、塩やしょうゆをどのくらい使ったかを目安にできます。',
    ],
    sources: [sodium],
  },
  'masala-chai': {
    basis: 'nutrition',
    heading: 'チャイでは、甘さと香りを別々に足せます',
    paragraphs: [
      '砂糖は少なめから加えると、ミルクとスパイスの香りを味わいながら、好きな甘さを探せます。',
      '紅茶を煮出したチャイにはカフェインも入っています。',
    ],
    sources: [unsweetenedDrinks, teaCaffeine],
  },

  // 台所と健康と暮らし
  ginger: {
    basis: 'research',
    heading: 'ショウガで、つわりの吐き気を調べた研究',
    paragraphs: [
      'ショウガを使った試験では、つわりの吐き気や嘔吐がやわらぐ可能性が報告されています。',
      '主にサプリメントを使った試験です。料理のショウガや一杯のショウガ湯でどの程度変わるかは、別の研究が必要です。',
    ],
    caution: '妊娠中にサプリメントを利用したいときや、吐き気で水分をとりにくいときは、産科の医療者に相談してください。',
    sources: [ginger],
  },
  'ginger-tea': {
    basis: 'nutrition',
    heading: '水分をとりたいときに、温かいショウガ湯',
    paragraphs: [
      'ショウガの香りがあると、甘さを足さずに飲みやすい日もあります。',
      '吐き気の研究で主に使われたのはサプリメントです。ショウガ湯を飲んだ場合の効果は、別の研究が必要です。',
    ],
    sources: [unsweetenedDrinks, ginger],
  },
  shiso: {
    basis: 'nutrition',
    heading: '青じその葉に含まれるベータカロテン',
    paragraphs: [
      '生のしその葉には、体の中で一部がビタミンAに変わるベータカロテンが含まれます。ビタミンAは皮膚や粘膜を健康に保つために必要です。',
      '薬味として使うのは少量です。野菜のおかずも合わせて、一日の献立を眺めてみましょう。',
    ],
    sources: [
      { label: '文部科学省 ｜ しその葉の食品成分', url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06095_7' },
      { label: '厚生労働省 ｜ 野菜のベータカロテンとビタミンA', url: 'https://kennet.mhlw.go.jp/information/information/food/e-03-015' },
    ],
  },
  yuzu: {
    basis: 'nutrition',
    heading: 'ゆずの皮からとれるビタミンC',
    paragraphs: [
      '生のゆずの皮にはビタミンCが含まれます。皮膚などの材料になるコラーゲンを、体がつくるのに必要な栄養素です。',
      '香りづけの皮は少量なので、ほかの野菜や果物も食卓に並べてみましょう。',
    ],
    sources: [
      { label: '文部科学省 ｜ ゆずの果皮の食品成分', url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=7_07142_7' },
      vitaminC,
    ],
  },
  'yuzu-daikon': {
    basis: 'nutrition',
    heading: 'ゆずの香りと酸味を、味つけの助けに',
    paragraphs: [
      'ゆずの香りと酸味を残すと、塩を足したくなる場面でも味わいが出ます。食卓で後からかけた調味料まで見ると、一食の塩分を振り返りやすくなります。',
    ],
    sources: [sodium],
  },
  'lotus-root-holes': {
    basis: 'nutrition',
    heading: 'れんこんの食物繊維と、ビタミンC',
    paragraphs: [
      'れんこんに含まれる食物繊維はお通じを支えます。ビタミンCは、体がコラーゲンをつくるのに必要です。',
      '食品成分表の数値は、生と加熱した状態で違うことがあります。食品名の隣の表示を確かめましょう。',
    ],
    sources: [lotusRoot, fibre, vitaminC],
  },
  'lotus-root-kinpira': {
    basis: 'nutrition',
    heading: '小鉢ひとつで、野菜と食物繊維を',
    paragraphs: [
      'れんこんのきんぴらは、ごはんや主菜に野菜の一皿を添える方法です。食物繊維も一緒にとれます。',
      '塩分が気になるときは、使ったしょうゆが何人分かも考えましょう。',
    ],
    sources: [lotusRoot, fibre, sodium],
  },
  'tea-and-caffeine': {
    basis: 'nutrition',
    heading: 'カフェインは、眠気や寝つきに関わります',
    paragraphs: [
      'カフェインをとると、一時的に眠気がやわらぐことがあります。寝る時間に近いと、眠りの長さや寝つきに響く人もいます。',
      'お茶のほか、コーヒーやチョコレートをとった時刻も振り返ると、気づきの手がかりになります。',
    ],
    sources: [caffeineAndSleep, teaCaffeine],
  },
  'meal-balance': {
    basis: 'nutrition',
    heading: '食物繊維を、豆や野菜の皿から',
    paragraphs: [
      '食物繊維はお通じを支える成分です。野菜のほか、豆、果物、玄米などの全粒穀物にも入っています。',
      '一食でそろわない日も、朝・昼・夕のどこで食べたかを眺めてみましょう。',
    ],
    sources: [healthyDiet, fibre],
  },
  'whole-fruit-and-juice': {
    basis: 'nutrition',
    heading: '果肉ごと食べると、繊維をとりやすい',
    paragraphs: [
      '果物を搾ってこすと、繊維を含む部分が取り除かれます。お通じを支える繊維を意識するなら、果肉ごと食べるととりやすくなります。',
      '果汁100％でも果汁に含まれる糖があります。世界保健機関は、量を控えめにしたい糖の一つに挙げています。',
    ],
    sources: [fibre, healthyDiet],
  },
  'reading-salt-on-labels': {
    basis: 'nutrition',
    heading: '食塩をとりすぎない工夫が、血圧の管理につながる',
    paragraphs: [
      '食塩に含まれるナトリウムをとりすぎると、血圧が上がりやすくなります。',
      '袋や瓶の「食塩相当量」は、いつも使う調味料の中から、減らしやすいところを見つける手がかりです。',
    ],
    sources: [sodium],
  },
};
