import type { FieldReading, GuideSource } from './fieldGuide';
import { wildPlantNote, wildPlantSafety } from './fieldGuideReferences';
import { fieldGuideShelfPhotos as photos } from './fieldGuideShelfPhotos';

const lamium: GuideSource = {
  label: '岡山県森林研究所 ｜ ホトケノザとヒメオドリコソウの見分け方',
  url: 'https://www.pref.okayama.jp/page/851547.html',
};
const philadelphia: GuideSource = {
  label: '国立環境研究所 ｜ ハルジオンの形態と生育環境',
  url: 'https://www.nies.go.jp/biodiversity/invasive/DB/detail/80530.html',
};
const annualFleabane: GuideSource = {
  label: '国立環境研究所 ｜ ヒメジョオンの形態と生育環境',
  url: 'https://www.nies.go.jp/biodiversity/invasive/DB/detail/80630.html',
};

export const FIELD_GUIDE_WILDFLOWER_READINGS: readonly FieldReading[] = [
  {
    id: 'henbit',
    kind: 'plant',
    title: 'ホトケノザ、丸い葉が茎を抱く',
    scientificName: 'Lamium amplexicaule',
    summary: '紅紫色の花から少し下へ。上の葉が茎を囲む姿と、七草で聞く同じ名前を覚えます。',
    opening: ['花から視線を少し下げると、葉の段が見えてきます。花の付いた茎を横から眺めると、丸い葉がどう乗っているかが分かります。'],
    searchTerms: ['ホトケノザ', '仏の座', 'さんがいぐさ', '三階草', 'コオニタビラコ', 'シソ科'],
    relatedIds: ['purple-deadnettle', 'wildflower-first-look', 'nanakusa-porridge'],
    photo: photos.henbit,
    observation: { timing: '早春から春の花', seasons: ['春'], habitat: '日当たりのよい草地', feature: '上部の丸い葉が茎を抱く。花は紅紫色で細長い。', environment: 'grass' },
    note: wildPlantNote,
    comparison: {
      title: '花の下の葉を見比べる',
      introduction: 'どちらも唇のような形の花。茎の上の方へ目を移すと、葉の姿が違って見えます。',
      photos: [
        { label: 'ホトケノザ', detail: '上の葉は丸みが強く、茎を取り囲むようにつく。', photo: photos.henbit },
        { label: 'ヒメオドリコソウ', detail: '先がとがった葉が近い間隔で並び、上部が赤紫色を帯びることがある。', photo: photos.deadnettle },
      ],
    },
    sections: [
      { title: '同じ株でも、葉は高さで形が違う', paragraphs: ['株の下の葉には柄があり、花に近い上の葉は柄が目立たず茎を抱きます。横から一枚撮っておくと、あとで上下の違いを見返せます。'] },
      { title: '七草の名前も、学名でたどる', paragraphs: ['春の七草で「ほとけのざ」と呼ばれるのは、キク科のコオニタビラコです。散歩で目にするシソ科のホトケノザと和名が重なるので、資料を開くときは科や学名も見ます。'] },
    ],
    sources: [lamium, { label: '国立科学博物館 ｜ 七草のホトケノザ（コオニタビラコ）', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/spring/08_hotokegusa.html' }, wildPlantSafety],
  },
  {
    id: 'purple-deadnettle',
    kind: 'plant',
    title: 'ヒメオドリコソウ、折り重なる葉のあいだに花',
    scientificName: 'Lamium purpureum',
    summary: '茎の先に寄り集まる葉と、そのすき間からのぞく花。葉先と葉柄にも目を向けます。',
    searchTerms: ['姫踊子草', 'ヒメオドリコソウ', '四角い茎', '上の葉', '対生', 'Lamium purpureum'],
    relatedIds: ['henbit', 'plant-leaf-arrangement', 'veronica-persica'],
    photo: photos.deadnettle,
    observation: { timing: '早春から初夏に淡い紅紫色の花', seasons: ['春'], habitat: '草地や道のそばの日向', feature: '茎の左右に向かい合う葉と、上部に寄り集まる花。', environment: 'grass' },
    note: wildPlantNote,
    sections: [
      { title: '赤みより先に、葉先を見る', paragraphs: ['上の葉に赤みが出る株もありますが、色の出方は株によって違います。三角形に近い葉の輪郭、縁の浅い切れ込み、茎をはさんで並ぶ葉の位置を合わせて見ると、色の違う株も比べやすくなります。'] },
      { title: '横から撮ると、小さな花の位置が分かる', paragraphs: ['真上からは葉が重なって見えるので、もう一枚は目線を下げて。花が先端だけに集まっているように見えても、よく見ると葉の付け根からいくつも出ています。'] },
    ],
    sources: [lamium, wildPlantSafety],
  },
  {
    id: 'philadelphia-fleabane',
    kind: 'plant',
    title: 'ハルジオン、うつむくつぼみと茎を抱く葉',
    scientificName: 'Erigeron philadelphicus',
    summary: '白から淡い桃色の細い花。花の開き方と、葉の付け根が茎に沿う形を見ます。',
    searchTerms: ['春紫苑', 'ハルジオン', 'ひめじょおん', '外来植物', '頭花', '葉の付け根'],
    relatedIds: ['annual-fleabane', 'flower-details', 'japanese-violet'],
    photo: photos.philadelphia,
    observation: { timing: '春から初夏に頭花が開く', seasons: ['春', '夏'], habitat: '日当たりのよい草地', feature: '咲く前の頭花が下を向き、茎の葉の基部が茎を抱く。', environment: 'grass' },
    note: wildPlantNote,
    comparison: {
      title: '似た白い花は、葉の付け根まで見る',
      introduction: '花の大小には個体差があります。比べる写真は、花と茎の葉を同じ株からそろえます。',
      photos: [
        { label: 'ハルジオン', detail: '細い舌状花が多数。茎の葉は、付け根が茎を抱く形。', photo: photos.philadelphia },
        { label: 'ヒメジョオン', detail: '白い舌状花の頭花が複数つく。茎の葉の付け根も確認する。', photo: photos.annualFleabane },
      ],
    },
    sections: [
      { title: '白い輪の内側にも花がある', paragraphs: ['キク科では、小さな花の集まりを頭花と呼びます。外周の白や淡桃色に伸びるものは舌状花、中心の黄色に見える集まりは筒状花です。'] },
      { title: '地面に近い葉と、茎の途中の葉', paragraphs: ['観察資料では、ヒメジョオンとの比較に茎の途中の葉が使われます。つぼみがうつむく姿も、株全体の一枚に収めておくと季節の変化が追えます。'] },
    ],
    sources: [philadelphia, annualFleabane, wildPlantSafety],
  },
  {
    id: 'annual-fleabane',
    kind: 'plant',
    title: 'ヒメジョオン、枝先の白い花を数える',
    scientificName: 'Erigeron annuus',
    summary: '一本の茎から伸びる枝と、そこにつく小さな頭花。春に見たハルジオンと照らします。',
    searchTerms: ['姫女苑', 'ヒメジョオン', 'ヒメジオン', 'ハルジオン', '頭花', '外来植物'],
    relatedIds: ['philadelphia-fleabane', 'flower-details', 'after-the-flower'],
    photo: photos.annualFleabane,
    observation: { timing: '初夏から秋に白い頭花', seasons: ['夏', '秋'], habitat: '草地や開けた場所', feature: '枝先に明るい色の頭花が並ぶ。茎の葉は基部が狭まる。', environment: 'grass' },
    note: wildPlantNote,
    sections: [
      { title: '花のアップと、枝分かれを一枚ずつ', paragraphs: ['花だけ写すと、春から見かけるハルジオンとよく似ています。少し下がって複数の頭花と枝の分かれ方を写し、次に茎の途中で葉がどんな形でつくかを残します。'] },
      { title: '季節は、ほかの特徴に添える', paragraphs: ['ヒメジョオンは暑い時期にも開花し、花期がハルジオンと重なることがあります。記録には日付と葉の特徴を一緒に書くと、次に写真を開いたときに比べやすくなります。'] },
    ],
    sources: [annualFleabane, philadelphia, wildPlantSafety],
  },
  {
    id: 'ladys-tresses',
    kind: 'plant',
    title: 'ネジバナ、花が一段ずつ茎を巡る',
    scientificName: 'Spiranthes sinensis var. amoena',
    summary: '芝の近くで見つかる小さなラン。らせんを横と上から追って、花がつく順番を見ます。',
    searchTerms: ['捩花', 'ネジバナ', 'モジズリ', 'らせん', 'ラン科', 'Spiranthes australis'],
    relatedIds: ['wildflower-first-look', 'flower-details', 'look-at-spikes'],
    photo: photos.ladysTresses,
    observation: { timing: '初夏から夏の花が目立つ', seasons: ['夏'], habitat: '日当たりのよい短い草の中', feature: '小さな淡紅色の花が花茎のまわりにらせん状に並ぶ。', environment: 'grass' },
    note: wildPlantNote,
    sections: [
      { title: '一本だけでも、少し角度を変えて', paragraphs: ['横からは片側に並ぶように見える花も、角度を変えると茎を回るようにつきます。花の向きと足元の細長い葉を、株のそばから写真に残します。'] },
      { title: '隣の株は、巻き方が同じだろうか', paragraphs: ['右に巻いて見える株と、左に巻いて見える株があります。巻く向きを記録するときは、どちらの向きから見たかをそろえると比較しやすくなります。'] },
    ],
    sources: [{ label: '国立科学博物館 ｜ ネジバナの花の並び', url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/summer/17_nejibana.html' }, { label: '岡山理科大学 ｜ ネジバナの姿と花', url: 'https://www1.ous.ac.jp/garden/hada/plantsdic/angiospermae/monocotyledoneae/orchidaceae/nejibana/nejibana.htm' }, wildPlantSafety],
  },
  {
    id: 'textors-touch-me-not',
    kind: 'plant',
    title: 'ツリフネソウ、花の後ろにくるりとした尾',
    scientificName: 'Impatiens textorii',
    summary: '横向きにぶら下がる紅紫色の花。花の後ろにある細い筒「距」をたどります。',
    searchTerms: ['釣船草', 'ツリフネソウ', 'つりふね', '距', 'きょ', 'ツリフネソウ科'],
    relatedIds: ['flower-details', 'read-the-habitat', 'dayflower'],
    photo: photos.touchMeNot,
    observation: { timing: '夏の終わりから秋の花', seasons: ['夏', '秋'], habitat: '林の縁など湿り気のある場所', feature: '花が細い柄から横向きに下がり、後ろの距の先が巻く。', environment: 'woodland' },
    note: wildPlantNote,
    sections: [
      { title: '花を横から眺める', paragraphs: ['正面から見える大きな口の向こうに、細く伸びる筒があります。この部分を距（きょ）といいます。横から眺めると、細い柄で下がる花と、距の先が曲がるところを同時に見られます。'] },
      { title: '一枚引いて、葉と周囲も入れる', paragraphs: ['花のそばには、先がとがり縁がぎざぎざした葉。湿った場所に生えるので、地面に踏み込まず、足場のよいところから花の高さと周囲の様子を記録します。'] },
    ],
    sources: [{ label: '森林総合研究所 多摩森林科学園 ｜ ツリフネソウの花と生育環境', url: 'https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/tsurifuneso.html' }, wildPlantSafety],
  },
];
