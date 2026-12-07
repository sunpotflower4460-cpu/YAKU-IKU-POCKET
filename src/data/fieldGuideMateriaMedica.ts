import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuidePlantPhotos as plants } from './fieldGuidePlantPhotos';
import { fieldGuidePlantSources, wildPlantNote } from './fieldGuideReferences';
import { fieldGuideShelfPhotos as photos } from './fieldGuideShelfPhotos';

function crudeDrug(id: number, name: string): GuideSource {
  return {
    label: `医薬基盤・健康・栄養研究所 ｜ ${name}`,
    url: `https://mpdb.nibn.go.jp/mpdb-bin/view_crude_drug.cgi?id=${id}&lang=ja`,
  };
}

const honeysuckleGarden: GuideSource = {
  label: '熊本大学薬学部薬用植物園 ｜ スイカズラと忍冬・金銀花',
  url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003393.php',
};
const lotusDrug: GuideSource = {
  label: '厚生労働省 ｜ 日本薬局方のレンニク（蓮肉）',
  url: 'https://www.mhlw.go.jp/content/11120000/000788459.pdf#page=220',
};

export const FIELD_GUIDE_MATERIA_MEDICA: readonly FieldReading[] = [
  {
    id: 'lithospermum-root',
    kind: 'plant',
    title: 'ムラサキの白い花、根に残る紫根の色',
    scientificName: 'Lithospermum erythrorhizon',
    summary: '小さな白い花をつけるムラサキ。紫根という名が指すのは、紫色の色素を含む根です。',
    opening: ['花を見てから生薬標本の名前を読むと、「紫」の付く場所が地面の下に移ります。資料の挿図を見ながら、植物の姿と根の名前を結びつけます。'],
    searchTerms: ['ムラサキ', '紫根', 'シコン', 'しこん', 'シコニン', 'むらさき草'],
    relatedIds: ['botanical-drug-names', 'kikyo', 'rehmannia-drug'],
    photo: photos.lithospermum,
    note: wildPlantNote,
    sections: [
      { title: '小さな白花と、細長い葉', paragraphs: ['ムラサキは白い花をつける多年草です。写真では、花が咲く枝先と細長い葉が見えます。花の色を手がかりに名前を探すと、紫根との関係にはなかなかたどり着けません。'] },
      { title: '先に「部位」、次に「成分」を読む', paragraphs: ['日本薬局方のシコンはムラサキの根です。薬用植物の資料には、根に含まれるシコニンなどの色素も記載されています。植物名、標本の部位、成分名を順に読むと、どの名前が何を指すか整理できます。'] },
    ],
    sources: [crudeDrug(31, 'シコンの基原・根・色素')],
  },
  {
    id: 'rehmannia-drug',
    kind: 'plant',
    title: 'ジオウの筒形の花と、地黄の加工名',
    scientificName: 'Rehmannia glutinosa',
    summary: '葉の上に開く赤紫色の花。生薬の地黄を読むときは、地下部と加熱・乾燥の記載を見ます。',
    searchTerms: ['ジオウ', '地黄', '乾地黄', '熟地黄', 'アカヤジオウ', 'カイケイジオウ'],
    relatedIds: ['lithospermum-root', 'medicinal-root-rhizome', 'botanical-drug-names'],
    photo: photos.rehmannia,
    note: wildPlantNote,
    sections: [
      { title: 'まずジオウの姿を覚える', paragraphs: ['しわのある葉が低い位置に集まり、そこから筒のような花が伸びます。写真はジオウの仲間の姿。日本薬局方の地黄は、アカヤジオウまたはカイケイジオウを基原としています。'] },
      { title: '乾地黄、熟地黄。名前に残る加工', paragraphs: ['資料には地下の部位を乾燥したものや、蒸したあとに乾燥したものが出てきます。同じ植物に由来しても加工の記述が異なることがあるので、資料に並んだ標本を読むときは呼び名の前半も見ます。'] },
    ],
    sources: [crudeDrug(30, '地黄の基原、部位と調製')],
  },
  {
    id: 'japanese-yam-drug',
    kind: 'plant',
    title: '山薬の「ヤマノイモ」、つるから地下部へ',
    scientificName: 'Dioscorea japonica',
    summary: 'つるに葉をつけるヤマノイモと、薬局方で山薬と呼ばれる地下部。名前のつながりを読みます。',
    searchTerms: ['山薬', 'サンヤク', 'さんやく', 'ヤマノイモ', '自然薯', 'ナガイモ', '担根体'],
    relatedIds: ['nagaimo-at-market', 'medicinal-root-rhizome', 'botanical-drug-names'],
    photo: photos.japaneseYam,
    note: wildPlantNote,
    sections: [
      { title: '地上ではつる、資料では根茎', paragraphs: ['つるの写真には、茎の節とそこにつく葉が見えます。一方、薬局方で山薬として扱うのは、ヤマノイモまたはナガイモの外側の皮を除いた根茎です。資料には担根体（たんこんたい）という呼び名でも出てきます。'] },
      { title: '食材の売り場と、薬の資料を行き来する', paragraphs: ['「やまのいも」は売り場で複数の品種群を指すことがあります。生薬資料では植物の基原に加えて、使う部位や整え方を確かめます。馴染みのある食材名から資料へ進むときに役立つ読み方です。'] },
    ],
    sources: [crudeDrug(29, '山薬の基原と地下部')],
  },
  {
    id: 'japanese-honeysuckle-drugs',
    kind: 'plant',
    title: 'スイカズラ、花は金銀花、茎と葉は忍冬',
    scientificName: 'Lonicera japonica',
    summary: '白から黄色へ変わる花。スイカズラの二つの生薬名を、資料に載る部位から覚えます。',
    searchTerms: ['スイカズラ', '忍冬', 'ニンドウ', '金銀花', 'キンギンカ', 'すいかずら'],
    relatedIds: ['botanical-drug-names', 'shiso-and-soyo', 'jasmine-tea'],
    photo: photos.honeysuckle,
    note: wildPlantNote,
    sections: [
      { title: '白と黄色が同じ枝に並ぶ', paragraphs: ['咲いたばかりの花は白く、日がたつと黄色がかります。花が二つ並んでつくところや花の色の変化から、金銀花という呼び名を思い出せます。'] },
      { title: '名札の横に、使う部分を書く', paragraphs: ['薬用植物園の資料では、つぼみなどの花を金銀花、葉と茎を忍冬と呼びます。資料の中で二つの名前が出てきたら、まずスイカズラという植物名、その隣に部位を書き添えます。'] },
    ],
    sources: [honeysuckleGarden, crudeDrug(104, '忍冬の基原と葉・茎')],
  },
  {
    id: 'bearberry-leaf',
    kind: 'plant',
    title: 'ウワウルシ、赤い実の横の葉が生薬',
    scientificName: 'Arctostaphylos uva-ursi',
    summary: 'クマコケモモの赤い果実と、つやのある葉。資料のウワウルシが指す部位は葉です。',
    searchTerms: ['ウワウルシ', 'クマコケモモ', '熊苔桃', 'bearberry', 'アルブチン'],
    relatedIds: ['botanical-drug-names', 'loquat-parts', 'herbs-and-medicines'],
    photo: photos.bearberry,
    note: wildPlantNote,
    sections: [
      { title: '目立つ果実のすぐ隣に、小さな葉', paragraphs: ['クマコケモモは地面に沿うように伸びる常緑の低木です。赤い果実は見つけやすい一方、薬用植物資料でウワウルシとして記載されるのは厚みのある葉です。'] },
      { title: '英語の生薬名では末尾まで読む', paragraphs: ['「Bearberry leaf」の leaf は葉。植物名だけ見るより早く、資料が取り上げる部位を確かめられます。日本の生薬資料には、食薬区分も併記されています。'] },
    ],
    health: {
      basis: 'safety',
      heading: '健康情報を読む前に、食品と医薬品の表示を確かめる',
      paragraphs: ['日本の薬用植物総合情報データベースでは、ウワウルシの葉を「専ら医薬品」としています。植物名が共通する海外の製品情報を見かけた場合も、国内での区分や製品の成分欄を確認します。'],
      sources: [crudeDrug(5, 'ウワウルシの基原、葉と食薬区分')],
    },
    sources: [crudeDrug(5, 'ウワウルシの基原、葉と食薬区分'), { label: 'ノースカロライナ州立大学 ｜ クマコケモモの葉と果実', url: 'https://plants.ces.ncsu.edu/plants/arctostaphylos-uva-ursi/' }],
  },
  {
    id: 'multiflora-rose-fruit',
    kind: 'plant',
    title: 'ノイバラ、白い花のあとに残る営実',
    scientificName: 'Rosa multiflora',
    summary: '初夏の白い花、秋の丸い赤い実。生薬の営実という名前を、花から続く姿で覚えます。',
    searchTerms: ['ノイバラ', '野茨', '営実', 'エイジツ', 'ノバラ', '偽果'],
    relatedIds: ['hamanasu', 'after-the-flower', 'botanical-drug-names'],
    photo: photos.multifloraRose,
    note: wildPlantNote,
    sections: [
      { title: '丸い実の縁に、花の跡を探す', paragraphs: ['開花期には枝先に白い花がいくつも集まります。そのあと小さな実が色づきます。枝にはとげがあるので、果実の並び方を手の届かないところから写真に残すだけでも十分です。'] },
      { title: '「偽果」は何が実のように見えるかを表す', paragraphs: ['赤い外側は、花の基部がふくらんだ部分。内側に本来の果実が入っています。このような姿を資料では偽果（ぎか）と呼び、ノイバラの生薬名は営実と書きます。'] },
    ],
    sources: [{ label: '熊本大学薬学部薬用植物園 ｜ ノイバラと営実', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003540.php' }, { label: '東邦大学薬用植物園 ｜ ノイバラの花と果実', url: 'https://www.lab.toho-u.ac.jp/phar/yakusou/noibara.html' }],
  },
  {
    id: 'lotus-seed-drug',
    kind: 'plant',
    title: 'ハスの穴に一粒ずつ、蓮肉へつながる種子',
    scientificName: 'Nelumbo nucifera',
    summary: '花が終わってから見える、粒の入る穴。レンコンと蓮肉がハスのどの部分かを読みます。',
    searchTerms: ['はすの実', 'ハスの種子', '蓮肉', 'レンニク', '蓮子', '花托', 'れんこん'],
    relatedIds: ['lotus', 'lotus-on-a-second-visit', 'lotus-root-holes', 'botanical-drug-names'],
    photo: photos.lotusSeeds,
    note: wildPlantNote,
    comparison: {
      title: '池の花から、種子を写した一枚へ',
      introduction: '花の中心の台座と、花のあとに残る粒の関係を見ます。',
      photos: [
        { label: '花が開いたハス', detail: '花の中心に、のちに大きくなる花托がある。', photo: plants.lotus },
        { label: 'ハスの種子', detail: 'レンニクの資料では成熟した種子を使う。規格は出典の本文で確認できる。', photo: photos.lotusSeeds },
      ],
    },
    sections: [
      { title: '花が落ちても、中央の台座は残る', paragraphs: ['花托（かたく）の上面には穴があり、それぞれに粒が入っています。花の時期の写真と、しばらくたってからの写真を並べると、中央の台座が大きくなったことに気づきます。'] },
      { title: 'レンコンは地下茎、レンニクは種子', paragraphs: ['食卓のレンコンは水底で横に伸びる地下茎。日本薬局方のレンニク（蓮肉）はハスの種子で、通例、果実の内側の層にあたる内果皮が付いています。二つの呼び名から一株のどこにつくかを言えたら、部位を結びつけて覚えられています。'] },
    ],
    sources: [lotusDrug, fieldGuidePlantSources.lotusFruit],
  },
];
