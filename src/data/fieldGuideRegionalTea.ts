import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuideShelfPhotos as photos } from './fieldGuideShelfPhotos';
import { fieldGuideTeaPhotos as tea } from './fieldGuideTeaPhotos';

const teaTypes: GuideSource = {
  label: '農林水産省 ｜ 緑茶の蒸し方と茶葉の種類',
  url: 'https://www.maff.go.jp/j/pr/aff/2204/spe1_03.html',
};
const teaBrew: GuideSource = {
  label: '農林水産省 ｜ 日本茶の淹れ方と湯温',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/culture/wagohan/articles/2303/spe15_01.html',
};
const ujiTea: GuideSource = {
  label: '京都府茶業会議所 ｜ かぶせ茶・番茶・茎茶の種類',
  url: 'https://ujicha.or.jp/knowledge/kinds/',
};
const goishiTea: GuideSource = {
  label: '農林水産省 ｜ 大豊町の碁石茶の製法',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/goisitya.html',
};
const teaFermentation: GuideSource = {
  label: '文化庁 文化遺産オンライン ｜ 四国山地の発酵茶の製造技術',
  url: 'https://online.bunka.go.jp/heritages/detail/392215',
};
const caffeine: GuideSource = {
  label: '農林水産省 ｜ 茶とコーヒーのカフェイン',
  url: 'https://www.maff.go.jp/j/syouan/seisaku/risk_analysis/priority/hazard_chem/caffeine.html',
};
const roastedSoy: GuideSource = {
  label: '農林水産省 ｜ 丹波黒豆ごはんと煎り黒豆の使い方',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/40_7_hyogo.html',
};

export const FIELD_GUIDE_REGIONAL_TEA: readonly FieldReading[] = [
  {
    id: 'bancha-local',
    kind: 'culture',
    title: '番茶を買うとき、まず産地を読む',
    summary: '静岡の番茶と、奈良の天日干しの番茶。同じ呼び名で茶葉の色や香りが変わります。',
    opening: ['旅先で番茶を買って家に戻ると、いつもの袋とは葉の色から違うことがあります。何を番茶と呼んできたかは、土地によってさまざまです。'],
    searchTerms: ['番茶', 'ばんちゃ', '日干番茶', '吉野', '京番茶', 'いり番茶', '地域のお茶'],
    relatedIds: ['goishi-and-awa-tea', 'hojicha-roast', 'sencha-leaves', 'kukicha'],
    photo: photos.bancha,
    comparison: {
      title: '奈良と静岡、名前が同じ番茶の葉',
      introduction: '色や細かさを言葉にしてから、産地と製法の説明に目を移します。',
      photos: [
        { label: '吉野の日干番茶', detail: '天日に干して仕上げた番茶。葉が開いた姿のまま乾いている。', photo: photos.bancha },
        { label: '静岡の番茶', detail: 'この写真は品種「やぶきた」の番茶。細い線状の葉が見える。', photo: photos.shizuokaBancha },
      ],
    },
    sections: [
      { title: '遅く摘んだ葉を使うお茶も、焙じる番茶も', paragraphs: ['番茶は成熟した葉などを使う日常のお茶に付けられてきた名前です。京都では大きく育った葉などを蒸して乾燥させ、焙煎する番茶があります。作り方や茶葉の形は、製品や土地の説明まで見ると分かります。'] },
      { title: '茶粥のある食卓へ', paragraphs: ['奈良では番茶を煮出した汁で茶粥を炊く食文化があります。同じ茶をそのまま飲むときと、米と炊くときで、食卓での出番が一つ増えます。'] },
    ],
    sources: [ujiTea, { label: '農林水産省 ｜ 奈良の茶粥と番茶', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/chagayu_nara.html' }],
  },
  {
    id: 'kukicha',
    kind: 'culture',
    title: '茎茶の袋には、細い茎が集まっている',
    summary: '煎茶などを仕上げるときに分けられた茎。雁ヶ音という名と、袋の中の姿をつなぎます。',
    searchTerms: ['茎茶', 'くきちゃ', '雁ヶ音', '雁が音', 'かりがね', '棒茶', '製茶', 'kukicha'],
    relatedIds: ['sencha-leaves', 'hojicha-roast', 'gyokuro', 'bancha-local'],
    photo: photos.kukicha,
    sections: [
      { title: '明るい線に見えるのが、葉と分けた茎', paragraphs: ['茶を仕上げる途中で分けた茎を集めたものが茎茶です。袋の中では、細い茎に小さな葉のかけらが混ざるものもあります。葉の面と茎の線を、白い小皿に出して見ると違いがよく分かります。'] },
      { title: '雁ヶ音は、店が何を使ったかまで眺める', paragraphs: ['京都などでは茎茶が雁ヶ音と呼ばれます。玉露や煎茶など何のお茶から選別したかが書いてある袋なら、原料を手がかりに飲み比べを広げられます。'] },
    ],
    sources: [ujiTea, { label: '農林水産省 ｜ 緑茶の種類と茎茶', url: 'https://www.maff.go.jp/j/heya/sodan/1404/01.html' }],
  },
  {
    id: 'fukamushi-sencha',
    kind: 'culture',
    title: '深蒸し煎茶、湯に広がる細かな葉',
    summary: '蒸す時間を長めにした煎茶。茶葉が細かく、淹れた一杯にも小さな葉が見えることがあります。',
    searchTerms: ['深蒸し煎茶', '深蒸し茶', 'ふかむし', '掛川茶', '茶こし', '蒸し時間'],
    relatedIds: ['sencha-leaves', 'sencha-small-pot', 'kamairi-tea', 'kabuse-tea'],
    photo: photos.deepSencha,
    comparison: {
      title: '乾いた深蒸し煎茶から、一杯を見てみる',
      introduction: '茶葉の細かさと、淹れたときの色の濃さに目を向けます。',
      photos: [
        { label: '乾いた深蒸し煎茶', detail: '細長い葉の間に、小さな葉のかけらが混じる。', photo: tea.sencha },
        { label: '淹れた掛川の深蒸し茶', detail: '湯を注いだ一杯。色合いは茶葉や淹れ方でも変わる。', photo: photos.deepSencha },
      ],
    },
    sections: [
      { title: '違いが生まれるのは、揉む前の蒸し工程', paragraphs: ['通常の煎茶より長く蒸すと葉がやわらかくなり、揉む間に細かくなりやすくなります。粒の細かさから、急須を選ぶときにも作り方を思い出せます。'] },
      { title: '目の細かい茶こしで、最初は袋の湯温から', paragraphs: ['葉の細かな茶には、目の細かい茶こしが付き、詰まりにくい急須が役立ちます。初めての袋は記載の分量と時間で淹れ、次の一杯で湯温や蒸らす時間を一つずつ変えてみます。'] },
    ],
    sources: [teaTypes, teaBrew],
  },
  {
    id: 'goishi-and-awa-tea',
    kind: 'culture',
    title: '碁石茶と阿波晩茶、四国に伝わる後発酵茶',
    summary: '高知の碁石茶と徳島の阿波晩茶。微生物が関わる工程と、できあがる葉の形をたどります。',
    opening: ['袋から小さな角形のかたまりを取り出すと、お茶の葉が重なって固まっています。形だけでも、煎茶とは作り方が違うと分かります。'],
    searchTerms: ['後発酵茶', '碁石茶', 'ごいしちゃ', '阿波晩茶', '阿波番茶', 'あわばんちゃ', '乳酸発酵', '大豊'],
    relatedIds: ['bancha-local', 'tea-leaf-processing', 'black-tea-styles', 'oolong-tea-rolled'],
    photo: photos.goishi,
    sections: [
      { title: '碁石茶は、二段階の発酵を経て小さな角形に', paragraphs: ['高知県大豊町に伝わる碁石茶では、茶葉を蒸してから積み上げて発酵させ、続いて樽に詰めて乳酸発酵させます。葉を切って乾かしたあとには、小さな角形のまま葉の層が残ります。'] },
      { title: '阿波晩茶は、葉を煮て揉んで漬け込む', paragraphs: ['徳島の阿波晩茶は、葉を茹で、揉んで樽で乳酸発酵させたあと、広げて乾かすのが伝統の作り方です。微生物が関わるこの製法は、紅茶や烏龍茶の説明に出てくる茶葉の酵素による酸化とあわせて読むと違いが分かります。'] },
    ],
    wisdom: {
      basis: 'tradition',
      heading: '一杯から、茶粥へつながる使い方',
      paragraphs: ['碁石茶の産地資料には、飲むお茶に加え、煮出した汁を茶粥に使ってきたことも紹介されています。茶葉の形から、蒸し方や食卓へ話を広げられる一杯です。'],
      sources: [goishiTea],
    },
    sources: [goishiTea, teaFermentation],
  },
  {
    id: 'kabuse-tea',
    kind: 'culture',
    title: 'かぶせ茶、摘む前の茶畑に覆いをかける',
    summary: '茶葉を摘む前のひと手間で育ち方が変わります。玉露と共通するところを、畑の写真から見ます。',
    searchTerms: ['かぶせ茶', '被せ茶', '冠茶', 'kabusecha', '被覆栽培', '覆い', '伊勢茶'],
    relatedIds: ['gyokuro', 'matcha-tencha', 'fukamushi-sencha', 'sencha-leaves'],
    photo: photos.kabusecha,
    comparison: {
      title: '摘む前の茶畑と、淹れた一杯',
      introduction: '茶葉の見た目から、缶を開ける前の畑の仕事へ戻ってみます。',
      photos: [
        { label: 'かぶせ茶の茶畑', detail: '摘採のために茶樹を覆っていた資材を外すところ。', photo: photos.teaCover },
        { label: 'かぶせ茶の茶葉と水色', detail: '急須から注いだときの色を水色（すいしょく）と呼ぶ。', photo: photos.kabusecha },
      ],
    },
    sections: [
      { title: '若い葉を、摘む前から見る', paragraphs: ['かぶせ茶では新芽に当たる光を摘む前の一定期間、覆いで抑えます。玉露も光を抑えて育て、覆う期間や方法が製品によって異なります。産地の紹介にある茶畑の写真から、何日覆ったか、どんな資材で覆ったかを追ってみます。'] },
      { title: '渋みと香りを、同じ器で言葉にする', paragraphs: ['一杯の説明には、甘みやうま味、渋みなどが出てきます。淹れ方で感じ方は動くので、初めての袋は表示どおりに淹れ、緑の香り、舌に残る感じ、次の一煎の色を順番に覚えます。'] },
    ],
    sources: [teaTypes, ujiTea, { label: '農林水産省 ｜ 伊勢茶の産地とかぶせ茶', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/ise_tya.html' }],
  },
  {
    id: 'black-soybean-tea',
    kind: 'culture',
    title: '黒豆茶、煎った豆の甘い香りを一杯に',
    summary: '黒大豆を焙煎した飲みもの。豆の姿が残る商品と茶袋入りから、原材料と淹れ方を読みます。',
    searchTerms: ['黒豆茶', 'くろまめちゃ', '黒大豆茶', '黒豆', '炒り黒豆', '焙煎', '大豆アレルギー'],
    relatedIds: ['barley-tea', 'buckwheat-tea', 'mung-beans-pantry', 'tea-and-caffeine'],
    photo: photos.blackSoybeans,
    note: '飲用として販売されている黒豆茶を使い、抽出は商品表示に従ってください。',
    sections: [
      { title: '「黒豆」の袋でも、使い方が違う', paragraphs: ['黒豆茶の香ばしさは、焙煎した黒大豆から出ます。売り場には煮豆などに使う乾燥黒大豆と、すでに焙煎した飲みもの用の製品があります。袋の名称に加え、用途と原材料を見て選びます。'] },
      { title: '丸い豆や砕いた豆、袋ごとの淹れ方を読む', paragraphs: ['丸い豆が見えるものや、砕いた豆を袋に入れた製品があります。湯を注いで待つ時間、煮出す時間は製品の案内に従い、一杯にしたときの香りや色を比べます。'] },
    ],
    health: {
      basis: 'safety',
      heading: '大豆アレルギーと、混ぜた原材料の表示',
      paragraphs: ['黒大豆は大豆の仲間です。大豆アレルギーがある場合は、黒豆が使われている飲みものも確認の対象になります。緑茶などを混ぜた商品では、カフェインが気になるときにも原材料欄が手がかりになります。'],
      sources: [roastedSoy, { label: '消費者庁 ｜ 食物アレルギー表示', url: 'https://www.caa.go.jp/policies/policy/food_labeling/food_sanitation/allergy/index.html' }, caffeine],
    },
    sources: [roastedSoy, { label: '農林水産省 ｜ 黒豆と大豆を使う食材', url: 'https://www.maff.go.jp/j/syokuiku/kodomo_navi/learn/power11.html' }],
  },
  {
    id: 'lemongrass-infusion',
    kind: 'culture',
    title: 'レモングラス茶、細い葉を湯にひらく',
    summary: 'レモンを思わせる香りのお茶。飲用の乾燥葉と、茶葉を合わせた商品の表示を見ます。',
    searchTerms: ['レモングラス茶', 'レモングラスティー', 'ハーブティー', 'レモンの香り', 'レモンソウ', 'ブレンド'],
    relatedIds: ['lemongrass-herb', 'lemon-balm', 'peppermint-infusion', 'tea-and-caffeine'],
    photo: photos.lemongrass,
    note: '飲用として販売されているレモングラスを使い、湯量と抽出時間は表示に従ってください。',
    sections: [
      { title: '香りの出どころは、細長い葉', paragraphs: ['レモングラスはイネ科の植物です。飲みもの用の乾燥葉を開けると、短く切った細い葉が入っています。小皿に出して形を見てから、湯を注いだときに香りがどう立つかを覚えます。'] },
      { title: '単品の袋と、ブレンドの袋', paragraphs: ['レモングラスだけのものと、ほかのハーブや茶葉を合わせたものが売られています。レモンのような香りが似ていても原材料はいくつもあり、袋の後ろを読むとどの葉が香りを作っているかたどれます。'] },
    ],
    sources: [{ label: 'ノースカロライナ州立大学 ｜ レモングラスの葉と飲みもの', url: 'https://plants.ces.ncsu.edu/plants/cymbopogon-citratus/' }, caffeine],
  },
];
