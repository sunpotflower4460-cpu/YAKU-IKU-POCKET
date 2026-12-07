import type { FieldReading, GuideSource } from './fieldGuide';
import { unshiuFruit } from './fieldGuideBookReadings';
import { fieldGuideExpansionPhotos as photos } from './fieldGuideExpansionPhotos';
import { fieldGuideFoodPhotos } from './fieldGuideFoodPhotos';
import { fieldGuideHerbPhotos } from './fieldGuideHerbPhotos';
import { healthFoodSafety } from './fieldGuideReferences';

const healthFoodLabels: GuideSource = {
  label: '消費者庁 ｜ 保健機能食品の三つの制度',
  url: 'https://www.caa.go.jp/policies/policy/food_labeling/foods_with_health_claims',
};
const functionalFoodSearch: GuideSource = {
  label: '消費者庁 ｜ 機能性表示食品の届出情報検索',
  url: 'https://www.caa.go.jp/policies/policy/food_labeling/foods_with_function_claims/search',
};
const nutritionLabels: GuideSource = {
  label: '消費者庁 ｜ 栄養成分表示について',
  url: 'https://www.caa.go.jp/policies/policy/food_labeling/nutrient_declearation/',
};
const foodAndMedicines: GuideSource = {
  label: '厚生労働省 eJIM ｜ 薬とサプリメントの相互作用',
  url: 'https://www.ejim.mhlw.go.jp/public/overseas/c01/12.html',
};

export const FIELD_GUIDE_HEALTH_READINGS: readonly FieldReading[] = [
  {
    id: 'tea-and-caffeine',
    kind: 'culture',
    title: 'ハーブティーと紅茶、裏面で茶葉を読む',
    summary: '一杯のお茶に何が入っているか。ブレンドの原材料から、表示とカフェインの関係を読みほどきます。',
    opening: [
      '棚には「ミント」「レモン」「カモミール」と香りの名前が並びます。気になる箱を裏返して、香りをつけるものだけでなく、お茶のベースも見てみます。',
    ],
    searchTerms: ['ハーブティー', 'カフェイン', '紅茶', 'ノンカフェイン', 'デカフェ', '原材料', 'お茶'],
    relatedIds: ['black-tea-styles', 'peppermint-infusion', 'rooibos-tea', 'chamomile', 'children-and-supplements'],
    photo: photos.herbalTea,
    comparison: {
      title: 'カモミールのお茶と紅茶',
      introduction: 'カップに注ぐと原材料は見えにくくなります。二つの写真を眺めたら、買った商品の裏面を開いてみます。',
      photos: [
        { label: 'カモミールのお茶', detail: '同じ呼び名でも、商品のブレンド内容は原材料欄で確かめます。', photo: photos.herbalTea },
        { label: '紅茶', detail: '紅茶や緑茶にはカフェインが含まれます。香りをつけた商品でも、使っている茶葉を読みます。', photo: photos.blackTea },
      ],
    },
    sections: [
      { title: '香りの名前の奥を見る', paragraphs: ['緑茶や紅茶をベースにハーブを加える商品もあります。「ミントの香り」という言葉を見つけたら、原材料に紅茶・緑茶などが書かれているかも見ます。飲みものを選ぶときに気になる場合は、カフェイン量や表示の説明をメーカーに確認できます。'] },
      { title: '一杯ずつより、一日の飲みものを並べる', paragraphs: ['朝の紅茶、昼のコーヒー。別々の時間に飲んでいるものを並べてみると、どこからカフェインをとるか分かりやすくなります。妊娠・授乳中など、判断に迷う場合は、飲んでいる商品を控えて医療者へ相談できます。'] },
    ],
    sources: [
      { label: '厚生労働省 ｜ 食品に含まれるカフェインのQ&A', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000170477.html' },
      healthFoodSafety,
    ],
  },
  {
    id: 'meal-balance',
    kind: 'culture',
    title: 'ごはんとおかず、小さな皿から食事を眺める',
    summary: '農林水産省の食事バランスガイドを、いつものごはんとおかずに当てはめて読んでみる。',
    opening: ['食卓を上から一枚撮って、形の違う皿を見てみます。ごはんの器、大きいおかず、小さな野菜の皿。食事全体を振り返るとき、料理の役割は献立のよい目印です。'],
    searchTerms: ['主食', '主菜', '副菜', '食事バランスガイド', '食事', '食育', '野菜', '栄養'],
    relatedIds: ['whole-fruit-and-juice', 'reading-salt-on-labels', 'lotus-root-kinpira', 'health-claims'],
    photo: photos.meal,
    sections: [
      { title: '皿の数から、料理の役割へ', paragraphs: ['食事バランスガイドは、料理を主食、副菜、主菜、牛乳・乳製品、果物に分けます。例えばごはんは主食、魚や卵の料理は主菜、野菜やきのこの料理は副菜。一皿に主食やおかずが一緒に入ることもあります。'] },
      { title: '一食で揃わなくても、別の時間に目を移す', paragraphs: ['昼が麺の一皿だった日は、朝や夕方に何をとったかも一緒に思い出します。ハーブやスパイスの香りは献立を楽しむ手がかり。食事の組み合わせを考えるときは、主な材料も書き添えると一日の様子を振り返れます。'] },
    ],
    sources: [
      { label: '農林水産省 ｜ 食事バランスガイドの料理区分', url: 'https://www.maff.go.jp/j/syokuiku/kenzensyokuseikatsu/about_b_guide.html' },
      { label: '農林水産省 ｜ 食生活指針', url: 'https://www.maff.go.jp/j/syokuiku/shishinn.html' },
    ],
  },
  {
    id: 'whole-fruit-and-juice',
    kind: 'culture',
    title: '丸い果物と、グラスの果汁',
    summary: '果物とジュースの違いを、皮や袋に残る部分と、容器の表示から読む。',
    opening: ['手でむくと、果汁の隣に白い筋や薄い袋が残ります。よく似た橙色でも、果物を手にしたときとグラスに注いだときでは、見える部分が変わります。'],
    searchTerms: ['果物', '果汁', 'ジュース', '丸ごと', '食物繊維', '果汁100%', '飲料'],
    relatedIds: ['meal-balance', 'reading-salt-on-labels', 'loquat-parts', 'chenpi'],
    photo: unshiuFruit,
    sections: [
      { title: '絞ったあとに残るもの', paragraphs: ['果物を絞ってこすと、袋や繊維を含む部分の一部が取り除かれます。厚生労働省の食生活の解説では、果物をそのまま食べる場合とジュースでとる場合で食物繊維の違いに触れています。'] },
      { title: '「果汁」の隣で見る二つの欄', paragraphs: ['飲みものなら、果汁の割合に加え、原材料と栄養成分表示を合わせて見ます。同じような見た目でも、果汁の割合や加糖の有無が違うことがあります。どれくらい飲んだかを振り返る場合は、コップ一杯と容器全体の量も分けて考えます。'] },
    ],
    sources: [
      { label: '厚生労働省 ｜ 果物と食物繊維', url: 'https://kennet.mhlw.go.jp/information/information/food/e-01-003.html' },
      nutritionLabels,
    ],
  },
  {
    id: 'reading-salt-on-labels',
    kind: 'culture',
    title: '塩分を見比べる前に、数字の単位を見る',
    summary: '「100 g当たり」と「1食分当たり」。食塩相当量を実際に使う量にそろえて読み比べる。',
    opening: ['二つの容器を裏返すと、どちらにも食塩相当量の欄があります。大きい数字から追いかけたくなりますが、そのすぐ横にある「何当たり」が先です。'],
    searchTerms: ['食塩相当量', '栄養成分', '表示', '100g', '１食分', '塩分', 'ナトリウム'],
    relatedIds: ['meal-balance', 'whole-fruit-and-juice', 'food-health-labels'],
    photo: fieldGuideFoodPhotos.furofukiDaikon,
    sections: [
      { title: '「100 g当たり」と「1食分」をそろえる', paragraphs: ['栄養成分表示は、100 g、100 mL、一食分、一包装などを単位に示されます。例えば100 g当たりの数字から50 g分を読みたいときは半分です。同じ単位にすると、近い数字でもどちらにどのくらい含まれるか読めます。'] },
      { title: '一度に使う量と、容器全体の量', paragraphs: ['料理で使う調味料の量は、容器全体とは別です。調味料を見比べるなら、実際に使う量を想像してみます。献立を考える日は、ユズの皮や市販のスパイスで、味と別に香りを添えるのも楽しみ方の一つです。'] },
    ],
    sources: [nutritionLabels],
  },
  {
    id: 'food-health-labels',
    kind: 'culture',
    title: 'トクホ、機能性表示、栄養機能。棚の三つの言葉',
    summary: '似た語が並びがちな保健機能食品を、許可、届出、規格基準の三つから読む。',
    opening: ['売り場では、三つの名前をまとめて「体によさそう」と覚えてしまいがちです。裏面まで見ると、共通の名前と、それぞれ違う仕組みが見えてきます。'],
    searchTerms: ['特定保健用食品', 'トクホ', '機能性表示食品', '栄養機能食品', '保健機能食品', '許可', '届出'],
    relatedIds: ['functional-food-database', 'supplement-label', 'health-claims', 'children-and-supplements'],
    photo: fieldGuideHerbPhotos.supplementCapsules,
    sections: [
      { title: '許可・届出・規格基準', paragraphs: ['特定保健用食品（トクホ）は、商品の安全性や有効性について審査を受け、表示の許可を得た食品です。機能性表示食品は、事業者が安全性や機能性の根拠を届け出て表示する制度です。栄養機能食品は、定められた規格基準に合う栄養成分について、決められた機能の表示などを行います。'] },
      { title: '読む場所を三つに絞る', paragraphs: ['容器のどこに制度の名前があるか、何について書いてあるか、誰を対象としているか。まずそこを見ます。機能性表示食品なら、次は届出番号から消費者庁の資料を開けます。'] },
    ],
    sources: [
      healthFoodLabels,
      { label: '消費者庁 ｜ 栄養や保健機能に関する表示制度', url: 'https://www.caa.go.jp/policies/policy/food_labeling/health_and_nutrition_labelling/' },
    ],
  },
  {
    id: 'functional-food-database',
    kind: 'culture',
    title: '届出番号から、食品の公開資料を開く',
    summary: 'パッケージの番号を消費者庁の検索へ。商品名だけでは見えない対象者や注意事項も読む。',
    opening: ['機能性表示食品の容器には、ローマ字と数字の組み合わせが書かれています。小さな番号ですが、検索に入れると、その商品の資料へたどれます。'],
    searchTerms: ['届出番号', '消費者庁', '機能性表示食品', 'データベース', '対象者', '機能性関与成分'],
    relatedIds: ['food-health-labels', 'health-claims', 'supplement-label'],
    photo: fieldGuideHerbPhotos.supplementCapsules,
    sections: [
      { title: '番号と商品名を照らし合わせる', paragraphs: ['消費者庁の届出情報検索では、番号や商品名で資料を探せます。開いた資料の商品名と、手に持っている容器を見比べます。似た名前の商品が並ぶときは、番号まで見ておくと探し直しやすくなります。'] },
      { title: '一般消費者向けの要約から読む', paragraphs: ['資料には、事業者がまとめた安全性と機能性の情報があります。機能性に関わる成分名と表示される内容を見て、注意事項や対象者も確認します。機能性表示食品では、個別の製品について国が機能性や安全性を審査する仕組みとは異なります。資料と商品の説明を並べて読むと制度の違いも分かります。'] },
    ],
    sources: [functionalFoodSearch, healthFoodLabels],
  },
  {
    id: 'organic-labels',
    kind: 'culture',
    title: '「有機」のマークは、畑からの手がかり',
    summary: '農産物や加工食品の有機JAS表示。栽培や製造の基準と、栄養表示を別々に読む。',
    opening: ['袋に小さなマークがあると、先に中身の良し悪しを考えたくなります。その前に、マークが何について確かめたものかを調べてみます。'],
    searchTerms: ['有機JAS', 'オーガニック', '有機食品', '食品表示', '認証', '産地'],
    relatedIds: ['reading-salt-on-labels', 'food-health-labels', 'meal-balance'],
    photo: fieldGuideFoodPhotos.shisoLeaves,
    sections: [
      { title: '生産や加工の基準を読む', paragraphs: ['日本では、有機JASの基準に沿って生産された農産物や加工食品などに、有機JASマークがつけられます。「有機」「オーガニック」が気になったら、農林水産省の解説でマークと制度を見比べます。'] },
      { title: '別の疑問には、別の欄', paragraphs: ['原材料を知りたい日は原材料名。栄養を知りたい日は栄養成分表示。マークは生産・加工の方法をたどる目印として使います。体調やアレルギーのために確認したいことがあるときは、該当する欄を直接見ます。'] },
    ],
    sources: [
      { label: '農林水産省 ｜ 有機食品の検査認証制度', url: 'https://www.maff.go.jp/j/jas/jas_kikaku/yuuki.html' },
      nutritionLabels,
    ],
  },
  {
    id: 'herbs-and-medicines',
    kind: 'culture',
    title: '薬を飲んでいる日に、ハーブの名前を持っていく',
    summary: 'セントジョーンズワートの例から、薬と健康食品を相談するときの伝え方を考える。',
    opening: ['黄色い花には、セイヨウオトギリソウという和名と、セントジョーンズワートという呼び名があります。売り場で見た草の名前が、薬との併用に関する公的な資料にも出てきます。'],
    searchTerms: ['セントジョーンズワート', 'セイヨウオトギリソウ', 'Hypericum perforatum', '併用', '飲み合わせ', '相互作用', 'お薬手帳'],
    relatedIds: ['reading-licorice-labels', 'spices-and-extracts', 'keep-a-product-record', 'supplement-label'],
    photo: photos.johnsWort,
    note: '薬の変更や中止は自己判断で行わず、製品を併用する前に医師・薬剤師へ相談してください。',
    sections: [
      { title: 'どの原料かを、別名まで確かめる', paragraphs: ['厚生労働省の情報サイトでは、セントジョーンズワートが一部の薬の効果を弱めるおそれがあると解説しています。ハーブ名が分かりにくいときは、和名や英語での原材料名が読める写真を一枚。植物の写真とは別に、商品そのものの表示を手元に置きます。'] },
      { title: '相談のときに開くページ', paragraphs: ['処方薬、市販薬、使っている健康食品の名前をまとめて、専門家に見せます。「今使っているもの」と「これから使いたいもの」を書き分けておくと、話が混ざらずに済みます。'] },
    ],
    sources: [
      foodAndMedicines,
      { label: '厚生労働省 eJIM ｜ セントジョーンズワートと医薬品', url: 'https://www.ejim.mhlw.go.jp/pro/overseas/c04/43.html' },
    ],
  },
  {
    id: 'supplements-in-pregnancy',
    kind: 'culture',
    title: '妊娠・授乳中の相談に、原材料が見える写真を',
    summary: '食事で使う素材と、濃縮した製品。いつもの薬や飲みものも含め、相談時に伝える情報をまとめる。',
    opening: ['料理に使う粉と、同じ植物名のカプセル。名前はおそろいでも、原材料欄を見ると、濃縮のしかたや成分が違うことがあります。'],
    searchTerms: ['妊娠', '授乳', '産前', '妊婦', '母乳', 'サプリメント', 'ハーブ', '産婦人科'],
    relatedIds: ['tea-and-caffeine', 'herbs-and-medicines', 'ashwagandha', 'children-and-supplements'],
    photo: fieldGuideHerbPhotos.turmericRhizome,
    note: '妊娠・授乳中に健康食品やハーブ製品を使うか迷ったら、商品名と表示を持って担当医や薬剤師に相談してください。',
    sections: [
      { title: '食材と濃縮した製品を分けて伝える', paragraphs: ['料理に入れた香辛料なのか、ハーブだけの飲みものなのか、抽出物を含む健康食品なのか。名前だけで終わらせず、いつから、どんな形で使っているかを控えます。'] },
      { title: 'いま飲んでいる薬の話も合わせて', paragraphs: ['妊娠と薬情報センターは、妊娠・授乳中のお薬についての相談を受けています。手元の健康食品について相談する場合は、商品を検討していることを担当医や薬剤師にも伝えます。薬をすでに使っている場合は、処方した医療者と相談して進めます。'] },
    ],
    sources: [
      { label: '国立成育医療研究センター ｜ 妊娠と薬情報センター', url: 'https://www.ncchd.go.jp/kusuri/' },
      healthFoodLabels,
      healthFoodSafety,
    ],
  },
  {
    id: 'children-and-supplements',
    kind: 'culture',
    title: '子どものものを選ぶとき、対象年齢の欄へ',
    summary: '大人の健康食品と子どもの食事を、一つの基準で読まないための表示の見方。',
    opening: ['果物の絵がついた袋でも、おやつと栄養補助をうたう食品とでは、裏に書いてある項目が違います。気になったら対象とする人から読んでみます。'],
    searchTerms: ['子ども', '子供', '未成年', 'サプリ', '対象年齢', '小児', '保健機能食品'],
    relatedIds: ['meal-balance', 'food-health-labels', 'supplements-in-pregnancy', 'keep-a-product-record'],
    photo: fieldGuideHerbPhotos.supplementCapsules,
    note: '子どもの食事や栄養について気になることがあれば、小児科医や管理栄養士などに相談してください。',
    sections: [
      { title: '大人用の表示をそのまま当てはめない', paragraphs: ['機能性表示食品には、未成年者などを対象に開発された食品ではない旨が表示されます。家族で食品を選ぶときは、機能を表す言葉の隣にある対象や注意書きも読みます。'] },
      { title: '専門家に見せられる情報を残す', paragraphs: ['食事のことで相談したい場合は、普段の食事や飲みものに加え、使おうとしている製品の表示があると話が具体的になります。大人用の健康食品は、子どもが自分で開けて口にしない場所に置きます。'] },
    ],
    sources: [
      { label: '消費者庁 ｜ 機能性表示食品の制度と利用時の注意', url: 'https://www.caa.go.jp/policies/policy/food_labeling/foods_with_function_claims/' },
      { label: '農林水産省 ｜ 子ども向け食事バランスガイド', url: 'https://www.maff.go.jp/j/syokuiku/kodomo_navi/about/' },
    ],
  },
  {
    id: 'keep-a-product-record',
    kind: 'culture',
    title: '体調が変わったとき、箱と時刻を残す',
    summary: '健康食品を使ってから不調があったとき、医療機関や保健所に伝えられる記録を用意する。',
    opening: ['箱は普段なら捨ててしまうものですが、商品名や製造番号が小さく残っています。気になったときに製品を確かめられるよう、裏まで写しておけます。'],
    searchTerms: ['健康被害', '体調変化', '保健所', '相談', 'ロット番号', '記録', '回収', '不調'],
    relatedIds: ['herbs-and-medicines', 'supplement-label', 'imported-supplements'],
    photo: photos.supplementLabel,
    note: '健康食品を使って体調に異変があったら、その製品の使用を中止し、医療機関に相談してください。',
    sections: [
      { title: '商品名・使った時刻・変化が出た時刻', paragraphs: ['分かる範囲で、何をどれくらい使ったか、体調の変化にいつ気づいたかを控えます。ほかの薬や健康食品も一緒に記録します。容器や外箱に製造番号が残っていれば、写真に入れておきます。'] },
      { title: '診察や保健所で伝えられる形に', paragraphs: ['医療機関には箱や写真を見せられます。健康食品による被害が疑われる場合は、保健所にも相談できます。原因を自分で確かめるために製品を使い直す必要はありません。'] },
    ],
    sources: [
      healthFoodSafety,
      { label: '消費者庁 ｜ 健康食品の利用と体調変化（PDF）', url: 'https://www.caa.go.jp/policies/policy/consumer_safety/food_safety_portal/radioactive_substance/assets/consumer_safety_cms203_240701_06.pdf' },
    ],
  },
  {
    id: 'imported-supplements',
    kind: 'culture',
    title: '海外の商品ページで、表だけでは分からないこと',
    summary: '個人輸入の健康食品を読むとき、成分、販売元、公的な注意喚起を確かめる。',
    opening: ['画面では瓶の表が大きく、成分の欄は画像の端に小さく写ることがあります。香りや植物名を気に入ったときも、販売者と原材料の情報を探すところから始めます。'],
    searchTerms: ['個人輸入', '海外サプリ', '輸入品', '通販', '販売元', '健康被害', '原材料'],
    relatedIds: ['organic-labels', 'supplement-label', 'keep-a-product-record'],
    photo: photos.supplementLabel,
    sections: [
      { title: '個人輸入と、国内で流通する商品', paragraphs: ['厚生労働省は、個人で使うために直接購入する食品は、販売用の輸入食品に求められる食品衛生法上の輸入届出の対象にならないと説明しています。海外で健康食品として案内された製品に、医薬品成分が含まれていた事例もあります。'] },
      { title: '購入ページの外からも調べる', paragraphs: ['商品名と製造・販売者を控え、公的機関の注意喚起や回収情報を確認します。容器の原材料と注意書きを読めない場合は、使う前に説明を確かめます。薬を使っている場合は、商品ページや成分表示を医師や薬剤師に見せられます。'] },
    ],
    sources: [
      { label: '厚生労働省 ｜ 食品等の個人輸入について', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syouhisya/01_00041.html' },
      { label: '厚生労働省 ｜ 海外から購入する製品の注意点', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iyakuhin/kojinyunyu/index.html' },
    ],
  },
];
