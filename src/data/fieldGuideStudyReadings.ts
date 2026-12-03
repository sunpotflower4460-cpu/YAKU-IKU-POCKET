import type { FieldReading, GuideSource } from './fieldGuide';
import { gingerRhizome } from './fieldGuideBookReadings';
import { fieldGuideExpansionPhotos as medicinal } from './fieldGuideExpansionPhotos';
import { fieldGuideFoodPhotos as food } from './fieldGuideFoodPhotos';
import { fieldGuideHerbPhotos as spices } from './fieldGuideHerbPhotos';
import { wildPlantNote, wildPlantSafety } from './fieldGuideReferences';
import { fieldGuideStudyPhotos as photos } from './fieldGuideStudyPhotos';
import { fieldGuideTeaPhotos as tea } from './fieldGuideTeaPhotos';

const veronica: GuideSource = {
  label: '国立環境研究所 ｜ オオイヌノフグリの花と葉',
  url: 'https://www.nies.go.jp/biodiversity/invasive/DB/detail/80360.html',
};
const chickweed: GuideSource = {
  label: '東京大学大学院理学系研究科附属植物園 日光分園 ｜ コハコベ',
  url: 'https://nikko-bg.jp/nikko-old/5_jokyo/species/Stellaria_media.html',
};
const vetch: GuideSource = {
  label: '重井薬用植物園 ｜ カラスノエンドウの花・葉・巻きひげ',
  url: 'https://www.shigei.or.jp/herbgarden/album/karasunoendou/album_karasunoendou.html',
};
const drug = (id: number, name: string): GuideSource => ({
  label: `医薬基盤・健康・栄養研究所 ｜ ${name}`,
  url: `https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=${id}&lang=ja`,
});
const spiceIngredients: GuideSource = {
  label: '厚生労働省 ｜ 香辛料の基原植物と部位',
  url: 'https://www.mhlw.go.jp/web/t_doc?dataId=78334000&dataType=0&pageNo=91',
};
const spiceNote = `${wildPlantNote} 料理では食用として販売されている香辛料を使ってください。`;
const greenTea: GuideSource = {
  label: '農林水産省 ｜ 緑茶の種類と製法',
  url: 'https://www.maff.go.jp/j/heya/sodan/1404/01.html',
};
const makingTea: GuideSource = {
  label: '農林水産省 ｜ 煎茶・釜炒り茶などの製法',
  url: 'https://www.maff.go.jp/j/pr/aff/2204/spe1_03.html',
};

export const FIELD_GUIDE_STUDY_READINGS: readonly FieldReading[] = [
  // 野草
  {
    id: 'wildflower-first-look',
    kind: 'tip',
    title: '野草を覚えるなら、花の隣の葉と茎まで',
    summary: '足元の青い花と白い花を見比べ、株の全体・花のつき方・葉の並びを記録する基本。',
    opening: [
      '小さな花にしゃがみこんだとき、もう一枚だけ、少し引いて写しておきます。写真を開き直すと、花がどこから出ていたかが見えてきます。',
    ],
    searchTerms: ['野草', '見分け方', '同定', '観察', '花柄', '葉の並び', '野草入門', '撮り方'],
    relatedIds: ['veronica-persica', 'chickweed', 'narrow-leaf-vetch', 'wild-lookalikes', 'observation-photos'],
    photo: photos.birdseye,
    comparison: {
      title: '花が開いたオオイヌノフグリとコハコベ',
      introduction: 'まず花のかたち、それから、花がつく茎や葉に目を移します。',
      photos: [
        { label: 'オオイヌノフグリ', detail: '青い花は四つに分かれて見えます。葉の付け根から花の柄が伸びます。', photo: photos.birdseye },
        { label: 'コハコベ', detail: '切れ込みの深い白い花びら。広めの葉が茎をはさんで向かい合います。', photo: photos.chickweed },
      ],
    },
    note: wildPlantNote,
    sections: [
      { title: '花だけの写真と、足元まで入る写真', paragraphs: ['花は綺麗に写っていても、同じ色の草はいくつもあります。全体は立ち上がるか、地面をはうか。葉は同じ高さに二枚あるか。その二点を写真から言葉にできると、図鑑や植物園の資料と比べやすくなります。'] },
      { title: '季節と場所を書き添える', paragraphs: ['町の花壇と田んぼのあぜでは、見られる草の組み合わせも違います。日付と、その株が生えていた環境を簡単に書きましょう。迷ったときは候補を残し、実や別の時期の葉を見られる日に続きを観察します。'] },
    ],
    sources: [veronica, chickweed, wildPlantSafety],
  },
  {
    id: 'veronica-persica',
    kind: 'plant',
    title: 'オオイヌノフグリ、葉のそばから青い花',
    scientificName: 'Veronica persica',
    summary: '早春の青い小花。花の色から一歩進んで、四つに開く形と、細い花柄を観察します。',
    searchTerms: ['オオイヌノフグリ', 'おおいぬのふぐり', '星の瞳', 'Veronica persica', '青い花', '早春'],
    relatedIds: ['wildflower-first-look', 'chickweed', 'japanese-violet', 'plant-leaf-arrangement'],
    photo: photos.birdseye,
    observation: {
      timing: '早春から春、青い花が咲くころ',
      seasons: ['春'],
      habitat: '日当たりのよい草地や道の脇',
      feature: '四つに開いた青い花と、葉の付け根から伸びる細い花柄',
      environment: 'grass',
    },
    note: wildPlantNote,
    sections: [
      { title: '花から、細い柄をたどる', paragraphs: ['花の中央は淡く、青い部分には筋が見えることがあります。花の下の柄を目で追うと、葉の付け根につながっています。青い色と一緒に、花の開き方と花柄も見てみましょう。'] },
      { title: 'よく似た青い花があるとき', paragraphs: ['クワガタソウの仲間にも青い花をつけるものがあります。資料で比べるときは、花の大きさ、茎の伸びる向き、葉のつき方を一つずつ確かめます。道の脇では、足元に余裕のある場所から記録しましょう。'] },
    ],
    sources: [veronica, { label: '農研機構 ｜ オオイヌノフグリの形と写真', url: 'https://www.naro.go.jp/laboratory/nilgs/weedlist/w0100/w0112/066383.html' }, wildPlantSafety],
  },
  {
    id: 'chickweed',
    kind: 'plant',
    title: 'コハコベ、十枚に見える白い花びら',
    scientificName: 'Stellaria media',
    summary: '白い花びらの切れ込みと、向かい合う葉。小さい花を写真で見るときの目印です。',
    searchTerms: ['コハコベ', 'ハコベ', 'はこべら', 'Stellaria media', '白い花', '対生', '花びら'],
    relatedIds: ['wildflower-first-look', 'veronica-persica', 'plant-leaf-arrangement', 'nanakusa-porridge'],
    photo: photos.chickweed,
    observation: {
      timing: '春に小さな白い花を見つけやすい',
      seasons: ['春'],
      habitat: '草地、道の脇、畑の周辺',
      feature: '深い切れ込みのある白い花びらと、茎をはさんで向かい合う葉',
      environment: 'grass',
    },
    note: wildPlantNote,
    sections: [
      { title: '花びらの付け根まで拡大する', paragraphs: ['コハコベの花びらは五枚ですが、一枚ずつに深い切れ込みが入るため、先だけを見ると十枚のように見えます。写真では花びらの付け根まで拡大し、二つに分かれるところを探します。'] },
      { title: '株が重なる場所では、一本の茎を目印に', paragraphs: ['葉は茎をはさんで向かい合います。草が混ざっている場所では、花と葉が同じ茎についているかが分かる角度を一枚残しましょう。地域の資料にある別のハコベの仲間も見比べられます。'] },
    ],
    sources: [chickweed, { label: 'ノースカロライナ州立大学 ｜ コハコベの花の切れ込みと葉', url: 'https://plants.ces.ncsu.edu/plants/stellaria-media/' }, wildPlantSafety],
  },
  {
    id: 'narrow-leaf-vetch',
    kind: 'plant',
    title: 'カラスノエンドウ、葉の先の巻きひげ',
    scientificName: 'Vicia sativa subsp. nigra',
    summary: '紅紫色の花と小葉の並び。茎を支える巻きひげと、花のあとのさやをたどります。',
    searchTerms: ['カラスノエンドウ', 'ヤハズエンドウ', 'Vicia sativa subsp. nigra', 'マメ科', '巻きひげ', 'さや'],
    relatedIds: ['wildflower-first-look', 'rice-field-vetch', 'milk-vetch', 'after-the-flower'],
    photo: photos.vetch,
    observation: {
      timing: '春から初夏、花とさやを順に見る',
      seasons: ['春', '夏'],
      habitat: '日が当たる草地や道の脇',
      feature: '葉の先の巻きひげ、紅紫色の蝶形の花、花後の細長いさや',
      environment: 'grass',
    },
    note: wildPlantNote,
    sections: [
      { title: '小葉をたどると、細いひげに行き着く', paragraphs: ['一枚に見える葉をよく見ると、小さな葉が一列の軸にいくつもつき、先の方に巻きひげがあります。ほかの草に支えられているところを、茎や葉と同じ写真に残すと位置を思い出せます。'] },
      { title: '花のあと、同じあたりをもう一度', paragraphs: ['紅紫色の花が見えた日を控えておくと、次に通ったときに細長いさやを探せます。花の写真とさやの写真を並べると、マメ科の草に共通する形や、それぞれの違いが見えてきます。'] },
    ],
    sources: [vetch, wildPlantSafety],
  },

  // 薬草と生薬
  {
    id: 'medicinal-root-rhizome',
    kind: 'culture',
    title: '薬草の地下を読む。根と根茎はどう違う？',
    summary: 'オタネニンジンの根とショウガの根茎を実写で比較。芽や節を目印に、生薬の「部位」を覚えます。',
    searchTerms: ['根', '根茎', '地下茎', '節', '薬草', '生薬', '基原', '根っこ'],
    relatedIds: ['roots-and-ginseng', 'ginger', 'coptis-rhizome', 'okera-rhizome', 'botanical-drug-names'],
    photo: gingerRhizome,
    comparison: {
      title: 'オタネニンジンの根、ショウガの根茎',
      introduction: '地下で育った部分でも、よく見ると形やつながり方が異なります。',
      photos: [
        { label: 'オタネニンジンの根', detail: '太い根から細い枝根が出ています。生薬の資料では主にこの根を読みます。', photo: medicinal.ginsengRoot },
        { label: 'ショウガの根茎', detail: '地下を伸びる茎です。節のところから芽や根が出ています。', photo: gingerRhizome },
      ],
    },
    note: wildPlantNote,
    sections: [
      { title: '下にある部分も、元は茎の場合がある', paragraphs: ['根茎は地下の茎です。節や芽が見えるショウガの写真を手がかりにすると、オウレンなどの資料に出てくる「根茎」という言葉も想像しやすくなります。資料の「基原」は元の植物、「部位」はそのどこを使うかです。'] },
      { title: '標本なら、写真の隣の名札を残す', paragraphs: ['乾いた標本では、地上で伸びていた葉も見えません。展示の写真を見返すなら、植物名と生薬名、根か根茎かを一緒に書き添えましょう。形の似たものを手元の情報と結びつけやすくなります。'] },
    ],
    sources: [
      drug(44, 'ニンジンの基原と根'),
      drug(9, 'オウレンの基原と根茎'),
      { label: '農畜産業振興機構 ｜ ショウガの根茎と食材の姿', url: 'https://alic.go.jp/koho/kikaku03_001537.html' },
    ],
  },
  {
    id: 'kihada-bark',
    kind: 'plant',
    title: 'キハダ、木の名前から黄柏の樹皮へ',
    scientificName: 'Phellodendron amurense',
    summary: '小葉をいくつもつけるミカン科の木。生薬の黄柏は、資料で樹皮と断面をたどります。',
    searchTerms: ['キハダ', '黄柏', '黄蘗', 'オウバク', '樹皮', 'Phellodendron', 'ミカン科'],
    relatedIds: ['magnolia-bark', 'medicinal-root-rhizome', 'coptis-rhizome', 'botanical-drug-names'],
    photo: photos.kihada,
    note: wildPlantNote,
    sections: [
      { title: '大きな葉を、一本の軸ごと見る', paragraphs: ['キハダはミカン科の落葉樹です。枝につく葉は、軸に小葉がいくつも並ぶ形をしています。植物園で見られるなら、一枚の小葉と、軸全体を別の距離で写しておくと、葉のまとまりが分かります。'] },
      { title: '黄柏の標本は、外から見える幹と姿が違う', paragraphs: ['黄柏（オウバク）の資料には、キハダなどの樹皮と、黄色がかった断面の特徴が載っています。木のそばでは幹をそのまま観察し、断面は薬用植物園や公的データベースの標本写真で確かめましょう。'] },
    ],
    sources: [drug(8, 'オウバクの基原と樹皮の形'), wildPlantSafety],
  },
  {
    id: 'magnolia-bark',
    kind: 'plant',
    title: 'ホオノキの大きな葉と、生薬の厚朴',
    scientificName: 'Magnolia obovata',
    summary: '枝先に集まる大きな葉を眺めたら、厚朴の資料へ。使う部位は樹皮です。',
    searchTerms: ['ホオノキ', '朴の木', '厚朴', 'コウボク', 'Magnolia obovata', '樹皮', '朴葉'],
    relatedIds: ['kihada-bark', 'medicinal-root-rhizome', 'botanical-drug-names', 'chenpi'],
    photo: photos.magnolia,
    note: wildPlantNote,
    sections: [
      { title: '大きな葉が、どこから出ているか', paragraphs: ['枝の先の近くに大きな葉が集まって見える木です。葉の大きさだけで覚えず、枝先と葉の付け根を同じ写真で見てみます。白い花が見られたら、葉に対する大きさも手がかりになります。'] },
      { title: '厚朴の資料で見るのは樹皮', paragraphs: ['生薬の厚朴（コウボク）の元になる植物にはホオノキなどが記載されます。資料では木の皮を板状の標本などで見ます。「朴葉」という葉の名前も耳にする木ですが、薬用の資料を開いたら部位の欄から読んでいきます。'] },
    ],
    sources: [drug(70, 'コウボクの基原と樹皮'), wildPlantSafety],
  },
  {
    id: 'shiso-and-soyo',
    kind: 'culture',
    title: '食卓のシソと、生薬の蘇葉',
    summary: '青じその葉を手がかりに、薬用植物の資料にある蘇葉（ソヨウ）の基原と部位を読みます。',
    searchTerms: ['蘇葉', 'ソヨウ', '紫蘇葉', 'シソ', '青じそ', '赤じそ', '生薬', '基原植物'],
    relatedIds: ['shiso', 'shiso-onigiri', 'botanical-drug-names', 'herbs-first-look'],
    photo: food.shisoLeaves,
    note: '食卓のしそと生薬資料を見比べる読みものです。料理に使う場合は食用として販売されているしそを選んでください。',
    sections: [
      { title: '料理で見る葉、生薬の資料で見る葉', paragraphs: ['青じそは大葉の名で売られ、赤じそは色づけなどに使われます。薬用植物の資料には「蘇葉」という名前があり、しその葉や枝先について、原料となる植物の名前と使う部位が書かれています。'] },
      { title: '生薬の名前の隣に、使われ方を控える', paragraphs: ['乾いた生薬では葉が縮んでいて、店頭の生の葉とは見え方が変わります。青じそを食べる話、蘇葉という生薬の話、複数の生薬を組み合わせた薬の話は、それぞれの資料で何を指すか確かめるとすっきりします。'] },
    ],
    sources: [drug(41, 'ソヨウの基原植物と部位'), { label: '熊本大学薬学部薬用植物園 ｜ シソ', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003386.php' }],
  },

  // スパイス
  {
    id: 'caraway-and-cumin',
    kind: 'culture',
    title: 'キャラウェイとクミン、細い粒の香りを比べる',
    summary: 'どちらもセリ科の果実を使うスパイス。曲がり方や筋、料理で思い出す香りの違いを見ます。',
    searchTerms: ['キャラウェイ', 'キャラウェー', 'ヒメウイキョウ', 'Carum carvi', 'クミン', '似たスパイス', 'ライ麦パン'],
    relatedIds: ['cumin', 'dill-herb', 'fennel-fruit', 'spice-pantry'],
    photo: photos.caraway,
    comparison: {
      title: 'キャラウェイの果実と、クミンの果実',
      introduction: '細長い粒でも、曲がり方を比べると印象が違います。',
      photos: [
        { label: 'キャラウェイ', detail: '弓なりに曲がった粒が見えます。ライ麦パンやキャベツの料理などに使われます。', photo: photos.caraway },
        { label: 'クミン', detail: '縦の筋がある細長い粒。豆の煮込みやスパイス料理の香りを思い出させます。', photo: spices.cuminFruit },
      ],
    },
    note: spiceNote,
    sections: [
      { title: '「シード」の名前と、植物としての果実', paragraphs: ['売り場では「シード」と呼ばれますが、どちらも植物の果実にあたる部分を香辛料に使います。似た粒を見かけたら、曲がり方や筋を観察し、最後は袋の名前と合わせて確かめます。'] },
      { title: '香りの記憶は、料理ごとに残す', paragraphs: ['粉になると姿が分かりにくくなります。香辛料を少し白い皿に出し、つぶす前と後の香りを比べ、パン、豆、キャベツなど、思い出した食べものを一つ添えると覚えやすくなります。'] },
    ],
    sources: [
      spiceIngredients,
      { label: 'メイン大学エクステンション ｜ キャラウェイを使う料理やパン', url: 'https://extension.umaine.edu/publications/4365e/spice-herb-chart/' },
    ],
  },
  {
    id: 'nutmeg-and-mace',
    kind: 'culture',
    title: 'ナツメグとメース、一つの実の内と外',
    summary: 'ニクズクの実を割った写真から、種子の内側と、種子を包む赤い部分を読みます。',
    searchTerms: ['ナツメグ', 'メース', 'ニクズク', 'Myristica fragrans', '仮種皮', 'ナツメグとメース', '香辛料'],
    relatedIds: ['allspice-single', 'cinnamon', 'clove', 'spice-pantry'],
    photo: photos.nutmegFresh,
    comparison: {
      title: '割れた果実と、種子の周りの赤い覆い',
      introduction: '赤い筋は果肉の色とは別です。種子をどこから包んでいるかに注目します。',
      photos: [
        { label: 'ニクズクの果実の断面', detail: '外側の果肉と、中心近くにある赤い覆いを見比べます。', photo: photos.nutmegFresh },
        { label: '種子を包む仮種皮', detail: '赤く網のように伸びる部分を乾かした香辛料がメースです。', photo: photos.maceSpice },
      ],
    },
    note: spiceNote,
    sections: [
      { title: '一つの実に、二つの売り場の名前', paragraphs: ['ナツメグには種子の内側を使い、メースには種子を包む仮種皮（かしゅひ）を使います。売り場で同じ粉末に見えても、果実の写真に戻ると、どの部分の香りかを言葉にできます。'] },
      { title: '台所では、香りづけの出番を覚える', paragraphs: ['ナツメグはひき肉料理や菓子などの香りづけに見かけます。何にどれくらい入れたときに好みだったかを覚えると、次は料理のレシピに沿って調整しやすくなります。'] },
    ],
    sources: [
      spiceIngredients,
      { label: 'イリノイ大学エクステンション ｜ ニクズクの一つの果実と二つの香辛料', url: 'https://extension.illinois.edu/blogs/good-growing/2026-11-27-one-fruit-two-spices-nutmeg-and-mace' },
    ],
  },
  {
    id: 'allspice-single',
    kind: 'plant',
    title: 'オールスパイス、香りをいくつも思わせる一つの実',
    scientificName: 'Pimenta dioica',
    summary: '丸い粒を使うフトモモ科の香辛料。ミックススパイスと名前が似て見える理由も分かります。',
    searchTerms: ['オールスパイス', 'ピメント', '百味こしょう', 'Pimenta dioica', 'ミックススパイス', '丸い実'],
    relatedIds: ['nutmeg-and-mace', 'black-peppercorn', 'clove', 'spice-pantry'],
    photo: photos.allspice,
    note: spiceNote,
    sections: [
      { title: '丸い粒の元は、一本の木', paragraphs: ['オールスパイスは Pimenta dioica の果実を乾かした香辛料です。シナモンやクローブ、ナツメグを連想させる香りから、この名前で呼ばれます。粒を見たら、外側の色と表面の細かな凹凸も観察できます。'] },
      { title: '使う前に、裏面の一行を読む', paragraphs: ['棚には、いくつもの香辛料を混ぜたブレンドも並びます。名前が似ていても、原材料欄を見ると、どんな香りの材料が入っているかを確かめられます。オールスパイス一種類の瓶では、その香りを一度単独で覚えてみます。'] },
    ],
    sources: [
      spiceIngredients,
      { label: 'キュー王立植物園 ｜ オールスパイスの木と果実', url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A196799-2/general-information' },
    ],
  },

  // お茶
  {
    id: 'gyokuro',
    kind: 'culture',
    title: '玉露、覆いをした茶園からうま味の一杯へ',
    summary: '摘む前に茶園を覆って育てる玉露。煎茶との違いを、茶葉と湯の温度からたどります。',
    searchTerms: ['玉露', 'ぎょくろ', '覆い下', '被覆', '緑茶', '日本茶', '湯量', 'うま味'],
    relatedIds: ['sencha-leaves', 'matcha-tencha', 'kamairi-tea', 'tea-and-caffeine'],
    photo: photos.gyokuro,
    sections: [
      { title: '摘む前に、光をやわらげる', paragraphs: ['玉露は、茶の芽を摘む前に覆いをかけ、日光を遮って育てます。蒸して揉むところは煎茶に重なりますが、栽培時の覆いが味の違いを知る手がかりになります。茶葉を蒸したあと揉まずに乾かす碾茶も、覆いをするお茶の仲間です。'] },
      { title: '少し冷ました湯を、少なめに', paragraphs: ['玉露は、少なめの低温の湯でゆっくり淹れ、うま味を味わう方法があります。普段の煎茶より一杯が少なく見えることも。茶葉ごとに合う目安があるので、初めての袋では淹れ方の表示から試します。'] },
    ],
    sources: [
      greenTea,
      { label: '農林水産省 ｜ 玉露と煎茶の淹れ方', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/culture/wagohan/articles/2303/spe15_01.html' },
    ],
  },
  {
    id: 'kamairi-tea',
    kind: 'culture',
    title: '釜炒り茶、摘んだ葉に釜の熱を',
    summary: '生の葉を釜で加熱する緑茶。ほうじ茶と比べると「炒る」工程の場所が違います。',
    searchTerms: ['釜炒り茶', 'かまいりちゃ', '釜炒り製玉緑茶', 'ぐり茶', '九州', '緑茶', '製茶'],
    relatedIds: ['tea-leaf-processing', 'sencha-leaves', 'hojicha-roast', 'gyokuro'],
    photo: tea.teaPlant,
    sections: [
      { title: '摘んだ葉を、釜で加熱してから仕上げる', paragraphs: ['煎茶は摘んだ葉を蒸し、釜炒り茶は釜で加熱して酸化を抑えます。どちらもチャノキの芽や葉から作る緑茶です。写真のような若い葉が、加熱する方法によって色や香りの違う茶葉になります。'] },
      { title: '丸みと、袋の製法を一緒に見る', paragraphs: ['釜炒り製玉緑茶は仕上がった葉が丸みを帯びます。同じ玉緑茶でも蒸して作るものがあるので、茶葉の形を見たら袋の名称も確認します。ほうじ茶は、すでに作った茶葉などをあとから焙じるお茶です。'] },
    ],
    sources: [makingTea, greenTea],
  },
  {
    id: 'jasmine-tea',
    kind: 'culture',
    title: 'ジャスミン茶、花が見えなくても香りは残る',
    summary: '茶葉に花の香りを移すお茶。茶葉・花・香りづけの表示を見て、一杯の元をたどります。',
    searchTerms: ['ジャスミン茶', 'ジャスミンティー', '茉莉花茶', 'マツリカ', 'ジャスミン', '花茶', '着香', '香り'],
    relatedIds: ['oolong-tea-rolled', 'tea-leaf-processing', 'tea-and-caffeine', 'lemon-balm'],
    photo: photos.jasmineTea,
    comparison: {
      title: '香りを移す花と、ジャスミン茶の茶葉',
      introduction: '花そのものの姿と、花の香りをまとった茶葉を並べます。',
      photos: [
        { label: 'マツリカの花', detail: '香りづけに使われるジャスミンの仲間。白い花に香りがあります。', photo: photos.jasmineFlower },
        { label: 'ジャスミン茶の茶葉', detail: '花を取り除いて仕上げるものもあります。見た目に加え、香りと原材料を手がかりに。', photo: photos.jasmineTea },
      ],
    },
    sections: [
      { title: '花と茶葉を合わせて、香りを移す', paragraphs: ['茶葉にマツリカの花の香りを移すつくり方があります。台湾の茉莉花茶を紹介する資料には、花が見えなくても香りがするものが載っています。香りから知ったお茶も、葉の状態と花の扱いを読むと違った角度で覚えられます。'] },
      { title: '香りの名前を見たら、茶葉の欄へ', paragraphs: ['ジャスミンの香りのお茶には、緑茶などをベースにするものがあります。花だけの飲みものと、市販の茶葉に香りを付けたお茶を読み分けたいときは、商品に書かれた原材料が手がかりです。'] },
    ],
    sources: [
      { label: '台湾農業部 ｜ 台湾の茶と彰化県の茉莉花茶', url: 'https://ezgo.ardswc.gov.tw/ja/gourment/souvenir/' },
      { label: '国立国会図書館デジタルコレクション ｜ 茶葉へのジャスミンの着香', url: 'https://dl.ndl.go.jp/view/prepareDownload?contentNo=1&itemId=info%3Andljp%2Fpid%2F10812533#page=3' },
    ],
  },
];
