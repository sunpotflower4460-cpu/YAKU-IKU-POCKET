/**
 * 食のブックの最初の版（2026-12-08）。
 *
 * 採用したのは、原資料の記述箇所と対象（部位・料理・書き手）を確認できた
 * 少数の主張だけ。出典の全文は掲載せず、短く言い換えて出典へのリンクを残す。
 * 味の点数、調理の時間・分量、安全な摂取量、薬効は資料にあっても載せない。
 * 調査の原資料: docs/wild-food-knowledge/research/ の各JSON（主張IDを残してある）。
 */

import { makeCanonicalId } from '../../types/canonicalIds';
import type { KnowledgeClaim } from '../../types/knowledgeClaim';
import type { KnowledgeProvenance } from '../../types/provenance';
import type { FoodClaim, FoodMaterial, FoodSource, FoodSubject } from './types';

const RIGHTS = makeCanonicalId('rights_policy', 'food-citation-link-only');
const RETRIEVED = '2026-12-08';

export const FOOD_PROVENANCE_ID = makeCanonicalId('provenance', 'food-seed-2026-12-08');

function sourceId(local: string) {
  return makeCanonicalId('source', local);
}

export const FOOD_SOURCES: FoodSource[] = [
  {
    id: sourceId('TASTE5-S01'),
    title: 'スギナ Equisetum arvense L.',
    publisher: '岡山理科大学の植物解説サイト',
    url: 'https://www1.ous.ac.jp/garden/hada/plantsdic/pteridophyta/equisetaceae/sugina/sugina.htm',
    scope: ['food_use'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    author: '執筆者の観察を含む（ページ上の著者名は未確認）',
    readScope: 'HTML本文全体。胞子が残る状態と散布後の苦味の段落を確認。',
    locator: '胞子が残る状態と散布後の苦味についての段落',
    limits: ['統制した段階別の官能比較ではない。', '万人に食べられるという趣旨の表現は、安全性や好みの保証として使わない。'],
  },
  {
    id: sourceId('TASTE5-S04'),
    title: '山菜大好き、やっちゃんと春の野山を歩く',
    publisher: '農文協・現代農業',
    url: 'https://gn.nbkbooks.com/?p=5991',
    scope: ['food_use'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    sourcePublishedAt: '2013-05',
    author: '愛媛県西予市の山内泰子・勇雄夫妻への取材記事',
    readScope: 'HTML本文全体。ツクシの選び方、粕漬けの試食・調理紹介を確認。',
    locator: 'ツクシの粕漬けの試食・調理紹介',
    limits: ['温度・時間は食感を残す当人の方法で、安全性の検証ではない。', '記載された保存期間を保存の安全性として使わない。'],
  },
  {
    id: sourceId('R6-FOOD-S01'),
    title: '春の七草を探して',
    publisher: '環境省 近畿地方環境事務所 アクティブ・レンジャー日記',
    url: 'https://kinki.env.go.jp/blog/2025/01/page_00168.html',
    scope: ['food_use'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    sourcePublishedAt: '2025-01-21',
    author: '戸口協子（田辺管理官事務所）',
    readScope: 'HTML本文。持ち帰った植物を水炊きにして個別に味わった後半まで閲覧。',
    locator: '「水炊き」にした記述に続くハハコグサ／コオニタビラコの段落',
    limits: ['筆者一人の一回の記録で、官能試験ではない。', '行事の参加人数を評価の人数に数えない。'],
  },
  {
    id: sourceId('R6-FOOD-S03'),
    title: 'ハハコグサの草団子',
    publisher: '社会福祉法人任天会 蔵持こども園',
    url: 'https://www.nintenkai.net/kuramochi/news/%E3%83%8F%E3%83%8F%E3%82%B3%E3%82%B0%E3%82%B5%E3%81%AE%E8%8D%89%E5%9B%A3%E5%AD%90/',
    scope: ['food_use'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    sourcePublishedAt: '2021-01-06',
    readScope: 'HTML本文の若葉の採集から団子づくり、出来上がりの感想まで閲覧。',
    locator: '本文後半、団子の色・草の香り・きな粉の感想',
    limits: ['団子のもちもち感を葉そのものの性質としない。', '参加人数や配布数を摂取量の目安にしない。'],
  },
  {
    id: sourceId('R6-FOOD-S05'),
    title: 'Gnaphalium affine D.Don',
    publisher: 'Royal Botanic Gardens, Kew, Plants of the World Online',
    url: 'https://powo.science.kew.org/taxon/209057-1',
    scope: ['nomenclature', 'taxonomy'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    readScope: '分類状態と採用名への関係を閲覧。',
    locator: 'ページ先頭の異名表示と Pseudognaphalium affine への接続',
    limits: ['名前の対応だけを支える。食利用の味・料理の根拠にしない。', '調理に使った試料を標本レベルで同定する証拠ではない。'],
  },
  {
    id: sourceId('R6-FOOD-S06'),
    title: 'Lapsanastrum apogonoides (Maxim.) Pak & K.Bremer',
    publisher: 'Royal Botanic Gardens, Kew, Plants of the World Online',
    url: 'https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:981300-1',
    scope: ['nomenclature', 'taxonomy'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    readScope: '採用種の表示と同タイプ異名の欄を閲覧。',
    locator: 'ページ先頭の採用種表示、Homotypic Synonyms の Lapsana apogonoides Maxim.',
    limits: ['名前の対応だけを支える。味や料理の直接の出典にしない。'],
  },
  {
    id: sourceId('PT-S02'),
    title: '和歌山県 イタドリ加工・活用マニュアル',
    publisher: '和歌山県',
    url: 'https://www.pref.wakayama.lg.jp/prefg/070100/070109/gaiyou/006/seika/pamphlet/d00157498_d/fil/Itadori_Kako.pdf',
    scope: ['food_use'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    readScope: '本文頁1、3–6。2020–2022年度事業の資料で、発行日は未確定。',
    locator: '皮を剥いた若い茎の水さらし・塩蔵・塩抜きと利用の説明',
    limits: ['全部位の利用を示すものではない。', '家庭向けの安全な処理手順として使わない。'],
  },
  {
    id: sourceId('PT-S01'),
    title: '和歌山県工業技術センター 令和2年度研究報告 第30号 第1報',
    publisher: '和歌山県工業技術センター',
    url: 'https://www.wakayama-kg.jp/pub/docs/kenhou_r2v30.pdf#page=7',
    scope: ['food_use', 'chemistry'],
    retrievedAt: RETRIEVED,
    rightsPolicyId: RIGHTS,
    sourcePublishedAt: '2020',
    readScope: '掲載頁1–3（PDFページ7–9）の方法・結果・図。',
    locator: '水浸漬の有無を比べて煮沸した試料の物性の結果',
    limits: ['官能試験ではなく、味の好みを示さない。', '家庭での安全な処理時間として使わない。'],
  },
];

export const FOOD_SUBJECTS: FoodSubject[] = [
  {
    id: 'subject-tsukushi',
    name: 'ツクシ',
    scientificName: 'Equisetum arvense',
    plantId: 'p009',
    aliases: ['土筆', '胞子茎', 'スギナ'],
    relatedPlantIds: ['p005'],
  },
  {
    id: 'subject-hahakogusa',
    name: 'ハハコグサ',
    scientificName: 'Pseudognaphalium affine',
    aliases: ['母子草', 'ごぎょう', '御形', 'Gnaphalium affine', '七草'],
  },
  {
    id: 'subject-kootabirako',
    name: 'コオニタビラコ（七草のホトケノザ）',
    scientificName: 'Lapsanastrum apogonoides',
    plantId: 'p068',
    aliases: ['ホトケノザ', 'ほとけのざ', '仏の座', '七草', 'Lapsana apogonoides'],
    distinctFrom: [
      { name: 'ホトケノザ（シソ科）', plantId: 'p023', note: '春の七草の「ホトケノザ」とは別の植物です。' },
      { name: 'オニタビラコ', plantId: 'p069', note: '名前が似た別の植物です。' },
    ],
  },
  {
    id: 'subject-itadori',
    name: 'イタドリ',
    scientificName: 'Reynoutria japonica',
    plantId: 'p019',
    aliases: ['虎杖', 'スカンポ', 'Fallopia japonica'],
  },
];

export const FOOD_MATERIALS: FoodMaterial[] = [
  { id: 'mat-tsukushi-spore', subjectId: 'subject-tsukushi', part: '胞子茎（ツクシ）', origin: '大学の植物解説に含まれる執筆者の観察' },
  { id: 'mat-tsukushi-kasuzuke', subjectId: 'subject-tsukushi', part: '胞子茎（穂を残す）', origin: '愛媛県西予市での取材と試食' },
  { id: 'mat-hahakogusa-unspecified', subjectId: 'subject-hahakogusa', part: null, origin: '1月に田辺市の行事で採集し、持ち帰った植物' },
  { id: 'mat-hahakogusa-young-leaf', subjectId: 'subject-hahakogusa', part: '若葉', origin: '施設の園庭の植物（1月）' },
  { id: 'mat-kootabirako-unspecified', subjectId: 'subject-kootabirako', part: null, origin: '1月に田辺市の行事で採集し、持ち帰った植物' },
  { id: 'mat-itadori-young-stem', subjectId: 'subject-itadori', part: '皮を剥いた若い茎', origin: '和歌山県の加工・活用資料' },
  { id: 'mat-itadori-research-sample', subjectId: 'subject-itadori', part: '皮と節を除いた若芽の茎', origin: '2019年4月、和歌山県内の栽培試料（冷凍・解凍後）' },
];

function claim(
  local: string,
  sourceLocals: string[],
  materialLocal: string,
  subjectId: string,
  predicate: string,
  evidenceClass: KnowledgeClaim['evidenceClass'],
  plantPart?: string,
): KnowledgeClaim {
  return {
    id: makeCanonicalId('claim', local),
    subjectType: 'food_subject',
    subjectId,
    predicate,
    object: null,
    context: { materialId: materialLocal, ...(plantPart ? { plantPart } : {}) },
    evidenceClass,
    sourceRefIds: sourceLocals.map(sourceId),
    provenanceId: FOOD_PROVENANCE_ID,
    status: 'source_validated',
    temporalRole: 'historical_record',
    createdAt: RETRIEVED,
  };
}

export const FOOD_PROVENANCE: KnowledgeProvenance = {
  id: FOOD_PROVENANCE_ID,
  sourceRefIds: FOOD_SOURCES.map(({ id }) => id),
  rightsPolicyId: RIGHTS,
  transformation: 'summarized',
  agents: [{ id: 'implementation-ai', kind: 'ai_model', label: '実装AIが原資料の該当箇所を読んで短く言い換えた' }],
  createdAt: RETRIEVED,
};

export const FOOD_CLAIMS: FoodClaim[] = [
  {
    claim: claim('TASTE5-F02-C01', ['TASTE5-S01'], 'mat-tsukushi-spore', 'subject-tsukushi', 'taste_observation', 'cultural_record', '胞子茎'),
    materialId: 'mat-tsukushi-spore',
    topic: 'sensory',
    facets: ['bitter'],
    title: '胞子の残り方と苦味',
    attribution: '大学の植物解説に載る、執筆者の観察',
    text: '緑の胞子が残るツクシには独特の苦味があり、胞子が散ったあとは苦味が減る、という観察の記録があります。苦味の好みは人によって分かれます。',
    limits: ['成分や原因を調べた試験ではありません。', '胞子が落ちたら安全、または誰にも食べやすい、という意味ではありません。'],
  },
  {
    claim: claim('TASTE5-F02-C04', ['TASTE5-S04'], 'mat-tsukushi-kasuzuke', 'subject-tsukushi', 'dish_texture_taste', 'cultural_record', '胞子茎'),
    materialId: 'mat-tsukushi-kasuzuke',
    topic: 'dish',
    facets: ['crunchy', 'sweet', 'bitter'],
    dish: '粕漬け',
    title: '粕漬けで楽しむ歯ごたえ',
    attribution: '愛媛県西予市での取材と試食の記録（2013年原載）',
    text: '愛媛には、しっかりしたツクシを粕漬けにして歯ごたえを楽しむ食べ方があります。取材では、甘みの中に弱い苦味が残る仕立てとして紹介されています。',
    limits: ['一つの地域の取材と試食で、官能試験ではありません。', '紹介された下ゆでは食感を保つための調理の狙いで、安全の基準ではありません。'],
  },
  {
    claim: claim('R6-F14-C01', ['R6-FOOD-S01'], 'mat-hahakogusa-unspecified', 'subject-hahakogusa', 'dish_sensory_first_person', 'cultural_record'),
    materialId: 'mat-hahakogusa-unspecified',
    topic: 'sensory',
    facets: ['fibrous'],
    dish: '水炊き',
    title: '水炊きで感じた繊維',
    attribution: '環境省の記事の筆者が、持ち帰った植物を食べた記録（2025年）',
    text: '水炊きにして食べたところ、やや繊維を感じた、という調理の記録があります。食べた部位は資料に細かく書かれていません。',
    limits: ['葉の毛が原因という筆者の推測は、確かめられた説明ではありません。', 'この記録から食べにくい・おいしくないという全体の評価は作りません。'],
  },
  {
    claim: claim('R6-F14-C03', ['R6-FOOD-S03'], 'mat-hahakogusa-young-leaf', 'subject-hahakogusa', 'dish_sensory', 'cultural_record', '若葉'),
    materialId: 'mat-hahakogusa-young-leaf',
    topic: 'dish',
    facets: ['aroma'],
    dish: '草団子',
    title: '若葉入りの草団子',
    attribution: 'こども園が園庭の若葉で草団子を作った記録（2021年）',
    text: '若葉をゆでてすりつぶし、白玉粉と合わせた草団子は、淡い緑色でほのかな草の香り。きな粉を添えて楽しんだ、という記録があります。',
    limits: ['団子のもちもち感は混ぜた食品の感想で、葉そのものの食感ではありません。', '分量や対象年齢の目安には使えません。'],
  },
  {
    claim: claim('R6-F14-C05', ['R6-FOOD-S05'], 'mat-hahakogusa-unspecified', 'subject-hahakogusa', 'taxonomic_link', 'taxonomic'),
    materialId: 'mat-hahakogusa-unspecified',
    topic: 'taxon_link',
    facets: [],
    title: '学名の対応',
    attribution: 'Kew（Plants of the World Online）の分類情報',
    text: 'Gnaphalium affine は、Pseudognaphalium affine の異名として扱われています。図鑑には現在この種の項目がないため、写真の候補とは結びつけていません。',
    limits: ['名前の対応だけの記録です。味や料理の根拠ではありません。'],
  },
  {
    claim: claim('R6-F15-C01', ['R6-FOOD-S01'], 'mat-kootabirako-unspecified', 'subject-kootabirako', 'dish_sensory_first_person', 'cultural_record'),
    materialId: 'mat-kootabirako-unspecified',
    topic: 'sensory',
    facets: ['bitter'],
    dish: '水炊き',
    title: '水炊きで感じたレタスのような味',
    attribution: '環境省の記事の筆者が、持ち帰った植物を食べた記録（2025年）',
    text: '水炊きにして、少し苦みのあるレタスのような味を楽しんだ、という記録があります。食べた部位は資料に細かく書かれていません。',
    limits: ['苦味の強さの数値や、全員の好み、他の季節の味には広げません。', '同じ記事で食べられた他の植物の味とは別の記録です。'],
  },
  {
    claim: claim('R6-F15-C02', ['R6-FOOD-S06'], 'mat-kootabirako-unspecified', 'subject-kootabirako', 'taxonomic_link', 'taxonomic'),
    materialId: 'mat-kootabirako-unspecified',
    topic: 'taxon_link',
    facets: [],
    title: '学名の対応',
    attribution: 'Kew（Plants of the World Online）の分類情報',
    text: '図鑑の Lapsana apogonoides は、Lapsanastrum apogonoides と同じ植物として扱われています。七草の「ホトケノザ」はこの植物で、シソ科のホトケノザやオニタビラコとは別です。',
    limits: ['名前の対応だけの記録です。写真の植物がこれだと判定するものではありません。'],
  },
  {
    claim: claim('PT-C01', ['PT-S02'], 'mat-itadori-young-stem', 'subject-itadori', 'dish_texture', 'cultural_record', '若い茎'),
    materialId: 'mat-itadori-young-stem',
    topic: 'dish',
    facets: ['crunchy'],
    dish: '炒め物・煮物',
    title: 'コリコリした歯ごたえを楽しむ',
    attribution: '和歌山県のイタドリ加工・活用マニュアル',
    text: '皮を剥いた若い茎を水さらしなどで下処理し、その歯ごたえを炒め物や煮物で楽しむ利用が紹介されています。',
    limits: ['紹介されているのは下処理した若い茎で、他の部位の利用は示していません。', '家庭で安全に処理する手順としては使えません。'],
  },
  {
    claim: claim('PT-C02', ['PT-S01'], 'mat-itadori-research-sample', 'subject-itadori', 'physical_property_result', 'descriptive', '若芽の茎'),
    materialId: 'mat-itadori-research-sample',
    topic: 'research',
    facets: [],
    title: '水浸漬と物性の研究',
    attribution: '和歌山県工業技術センターの研究報告（栽培試料）',
    text: '栽培した若芽の茎を冷凍・解凍して煮沸する試験では、先に水に浸したものが、浸さないものより形と歯ごたえに関わる物性を保ちました。地域で使われる若い茎とは試料も条件も別の研究です。',
    limits: ['官能試験で好まれたという結果ではありません。', '家庭での安全な処理時間としては使えません。'],
  },
];
