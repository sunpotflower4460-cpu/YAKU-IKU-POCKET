import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuideHerbPhotos as herbs } from './fieldGuideHerbPhotos';
import { wildPlantNote } from './fieldGuideReferences';
import { fieldGuideShelfPhotos as photos } from './fieldGuideShelfPhotos';
import { fieldGuideStudyPhotos as garden } from './fieldGuideStudyPhotos';
import { fieldGuideTeaPhotos as tea } from './fieldGuideTeaPhotos';

const kitchenNote = `${wildPlantNote} 料理とお茶には、食用として販売された素材を使ってください。`;
const kitchenHerbs: GuideSource = {
  label: 'ミネソタ大学エクステンション ｜ 生と乾燥のハーブの使い方',
  url: 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-herbs',
};
const herb = (slug: string, name: string): GuideSource => ({
  label: `ノースカロライナ州立大学 ｜ ${name}`,
  url: `https://plants.ces.ncsu.edu/plants/${slug}/`,
});
const parsley = herb('petroselinum-crispum', 'パセリの葉と品種');
const chervil = herb('anthriscus-cerefolium', 'チャービルの葉と料理の利用');
const citrusGrass = herb('cymbopogon-citratus', 'レモングラスの葉・茎と食文化');

export const FIELD_GUIDE_KITCHEN_HERBS: readonly FieldReading[] = [
  {
    id: 'flat-leaf-parsley',
    kind: 'plant',
    title: 'イタリアンパセリ、平たい葉を刻む前に',
    scientificName: 'Petroselinum crispum',
    summary: '平たい葉の輪郭と、刻んだときの香り。おなじみの縮れたパセリとのつながりを見ます。',
    searchTerms: ['イタリアンパセリ', '平葉パセリ', 'フラットリーフ', 'カーリーパセリ', 'パセリ'],
    relatedIds: ['chervil-herb', 'herbs-first-look', 'coriander', 'fresh-and-dried-herbs'],
    photo: photos.parsley,
    note: kitchenNote,
    sections: [
      { title: '縮れの少ない葉には、切れ込みが見えやすい', paragraphs: ['パセリには平たい葉のタイプと、葉が細かく縮れるタイプがあります。イタリアンパセリと呼ばれる平たい葉を広げると、分かれた小葉の外側に細かい切れ込みが見えます。'] },
      { title: '葉を刻んだときに香りを覚える', paragraphs: ['スープや豆のサラダに入れるときは、洗って水気を取った葉を食卓に出す直前に刻みます。細かくすると全体になじみ、粗めならひと口ごとに葉の香りを感じやすくなります。'] },
    ],
    sources: [parsley, kitchenHerbs],
  },
  {
    id: 'chervil-herb',
    kind: 'plant',
    title: 'チャービル、ほどけたように細かな葉を仕上げに',
    scientificName: 'Anthriscus cerefolium',
    summary: 'セルフィーユと呼ばれる香草。葉の分かれ方と、卵料理や汁に添えるときの香りを知ります。',
    searchTerms: ['チャービル', 'セルフィーユ', 'フレンチパセリ', 'フィーヌゼルブ', '細かい葉', 'chervil'],
    relatedIds: ['flat-leaf-parsley', 'chives-herb', 'french-tarragon', 'herbs-first-look'],
    photo: photos.chervil,
    note: kitchenNote,
    comparison: {
      title: '二つの香草の葉を広げる',
      introduction: 'チャービルの細かい裂け方と、平葉パセリの幅が残る小葉を見比べます。',
      photos: [
        { label: 'チャービルの仲間の葉', detail: '写真はチャービルの一変種。筋の先で葉が細かく分かれる様子が見える。', photo: photos.chervil },
        { label: 'イタリアンパセリ', detail: '平らな小葉に幅があり、先の切れ込みを追いやすい。', photo: photos.parsley },
      ],
    },
    sections: [
      { title: '葉を一枚広げ、先の方から見てみる', paragraphs: ['チャービルはセリ科の香草。小さく分かれた葉には、アニスを思わせるほのかな香りがあります。素材の違いを覚えるときは、販売名の付いた袋から一枚を広げます。'] },
      { title: '強い香りのそばには、最後に添える', paragraphs: ['フランス料理の香草の合わせ方には、パセリやチャイブ、タラゴンと一緒に使うものがあります。卵やポタージュに添える日は、皿に盛ってから葉を置くとやわらかい香りが分かりやすくなります。'] },
    ],
    sources: [chervil, parsley, kitchenHerbs],
  },
  {
    id: 'chives-herb',
    kind: 'plant',
    title: 'チャイブ、細い葉の断面は小さな輪',
    scientificName: 'Allium schoenoprasum',
    summary: '細く中空の葉と、やさしいねぎの香り。切り方で、料理の上に残る姿が変わります。',
    searchTerms: ['チャイブ', 'シブレット', 'エゾネギ', 'チャイブス', '中空', 'ハーブ', 'chives'],
    relatedIds: ['chervil-herb', 'flat-leaf-parsley', 'garlic-chives', 'herbs-first-look'],
    photo: photos.chives,
    note: kitchenNote,
    sections: [
      { title: '輪切りにすると、中が空いている', paragraphs: ['チャイブはネギ属の香草です。よく使われるタイプの葉は細い筒のような形で、横に切ると小さな輪になります。株に紫がかった花が丸く集まって咲くこともあります。'] },
      { title: '刻んだ輪は、最後に器へ', paragraphs: ['卵やじゃがいもの料理に添えると、葉の緑とねぎの香りが残ります。長く並べると葉の線が目立ち、細かく切ると皿のあちこちに香りが広がります。'] },
    ],
    sources: [herb('allium-schoenoprasum', 'チャイブの中空の葉と開花'), { label: 'ミネソタ大学エクステンション ｜ チャイブと料理の仕上げ', url: 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-chives' }],
  },
  {
    id: 'french-tarragon',
    kind: 'plant',
    title: 'タラゴン、細い葉からアニスに似た香り',
    scientificName: 'Artemisia dracunculus',
    summary: 'エストラゴンと呼ばれる香草。先のとがった長い葉と、酢や鶏料理での使い方を見ます。',
    searchTerms: ['タラゴン', 'エストラゴン', 'フレンチタラゴン', 'ロシアンタラゴン', 'アニス', 'tarragon'],
    relatedIds: ['chervil-herb', 'fennel-fruit', 'fresh-and-dried-herbs', 'common-thyme'],
    photo: photos.tarragon,
    note: kitchenNote,
    sections: [
      { title: '細い葉をつけるキク科の香草', paragraphs: ['長く先が細い葉を、小枝に沿ってつけます。よく料理に使われるフレンチタラゴンは、アニスを思わせる香りが特徴です。タラゴンの名前で売られるものには香りの違うタイプがあるので、表示も見ます。'] },
      { title: '酢やソースの中で、香りが少しずつ広がる', paragraphs: ['タラゴン風味の酢や、卵を使ったソース、鶏や魚の料理に使われます。初めてなら、市販のタラゴン風味の酢を一皿に少し加えて、どの香りが最後に残るか確かめられます。'] },
    ],
    sources: [herb('artemisia-dracunculus', 'タラゴンの種類と料理での使い方'), kitchenHerbs],
  },
  {
    id: 'sweet-marjoram',
    kind: 'plant',
    title: 'マジョラム、丸い小さな葉の穏やかな香り',
    scientificName: 'Origanum majorana',
    summary: 'オレガノと近い仲間。葉のやわらかな姿と、野菜や卵に香りを添える場面を見ます。',
    searchTerms: ['マジョラム', 'スイートマジョラム', 'まよらな', 'マヨラナ', 'オレガノ', 'Origanum majorana'],
    relatedIds: ['oregano', 'fresh-and-dried-herbs', 'common-thyme', 'herbs-first-look'],
    photo: photos.marjoram,
    note: kitchenNote,
    sections: [
      { title: '茎の両側に、丸みを帯びた葉が並ぶ', paragraphs: ['マジョラムとオレガノは同じオリガヌム属です。マジョラムの葉は小さく丸みがあり、やわらかい毛で淡く見える株があります。近い仲間のため、写真で見た特徴と売り場の名前を一緒に覚えます。'] },
      { title: '野菜や卵の味に重ねてみる', paragraphs: ['マジョラムは甘さを思わせる穏やかな香りで、野菜や卵料理に添えられます。いつもオレガノを入れるトマトの皿で、少量のマジョラムを使う日を作ると、香りの印象を比べやすくなります。'] },
    ],
    sources: [herb('origanum-majorana', 'マジョラムの葉と料理での利用'), herb('origanum-vulgare', 'オレガノの姿と香り')],
  },
  {
    id: 'spearmint-leaf',
    kind: 'plant',
    title: 'スペアミント、先のとがる葉と軽い甘さ',
    scientificName: 'Mentha spicata',
    summary: '葉の形と、生で使うときの香り。ペパーミントの冷涼感と比べて言葉にしてみます。',
    searchTerms: ['スペアミント', 'ミドリハッカ', 'オランダハッカ', 'ミントの種類', 'カーリーミント', 'spearmint'],
    relatedIds: ['peppermint-infusion', 'japanese-mint', 'lemon-balm', 'herbs-first-look'],
    photo: photos.spearmint,
    note: kitchenNote,
    comparison: {
      title: 'ミントの名前と、葉や花を見比べる',
      introduction: '似た姿の仲間が多いので、食品名を確認してから香りの違いを覚えます。',
      photos: [
        { label: 'スペアミント', detail: '先のとがる葉。甘さを感じる穏やかな香りで、果物や料理にも使われる。', photo: photos.spearmint },
        { label: 'ペパーミント', detail: '葉と花穂が見える。ペパーミントの名前で売られる葉は、冷涼感を感じる香り。', photo: tea.peppermint },
      ],
    },
    sections: [
      { title: '鋸歯と、とがる葉先', paragraphs: ['スペアミントは茎に向かい合う葉がつき、縁には細かなぎざぎざがあります。先がとがる姿から名前を思い出せます。葉の輪郭は品種や育ち方でも変わるので、売り場の表示を添えて覚えます。'] },
      { title: '冷たい料理で、一枚の香りを試す', paragraphs: ['生の葉は果物やヨーグルト、香草を使うサラダに添えられます。同じ果物の一切れにスペアミント、もう一切れにペパーミントと置くと、香りがどう違って感じられるかを覚えやすくなります。'] },
    ],
    sources: [herb('mentha-spicata', 'スペアミントの葉と料理での利用'), herb('mentha-x-piperita', 'ペパーミントの植物と香り')],
  },
  {
    id: 'lemongrass-herb',
    kind: 'plant',
    title: 'レモングラス、長い葉と株元の香り',
    scientificName: 'Cymbopogon citratus',
    summary: 'イネ科の細長い葉。丸みのあるレモンバームと姿を比べ、料理で使う場所を見ます。',
    searchTerms: ['レモングラス', 'レモンソウ', 'レモンカヤ', 'トムヤム', 'イネ科', 'lemongrass'],
    relatedIds: ['lemongrass-infusion', 'lemon-balm', 'vietnamese-coriander', 'ginger'],
    photo: photos.lemongrass,
    note: kitchenNote,
    comparison: {
      title: 'レモンに似た香りをもつ、二つの葉',
      introduction: '香りから名前を覚えたら、葉の幅や縁も見比べます。',
      photos: [
        { label: 'レモングラス', detail: '細長い葉が束になって伸びる。株元の白い部分は汁ものなどの香りにも使われる。', photo: photos.lemongrass },
        { label: 'レモンバーム', detail: '丸みのある葉の縁にぎざぎざがある。茎の左右に葉が向かい合う。', photo: garden.lemonBalm },
      ],
    },
    sections: [
      { title: '草のような葉、白っぽい株元', paragraphs: ['レモングラスの葉は細長く、束になって伸びます。食材としては株元の白く厚めの部分や葉が売られ、料理とお茶で手にする姿が異なります。'] },
      { title: '汁には長めに入れ、香りを移す', paragraphs: ['東南アジアのスープなどでは、株元の部分をたたいて香りを出し、煮汁に移します。硬い繊維が残るので、大きめのまま入れた片は盛りつけるときに取り出しやすくなります。'] },
    ],
    sources: [citrusGrass, herb('melissa-officinalis', 'レモンバームの葉と利用')],
  },
  {
    id: 'vietnamese-coriander',
    kind: 'plant',
    title: 'ラウラム、細長い葉を食卓でひとつまみ',
    scientificName: 'Persicaria odorata',
    summary: 'ベトナムコリアンダーとも呼ばれる香草。パクチーと名前が似ている二つの葉を見比べます。',
    searchTerms: ['ラウラム', 'ラウラウ', 'ベトナムコリアンダー', 'ベトナムミント', 'ラクサリーフ', 'rau răm', 'Persicaria odorata'],
    relatedIds: ['coriander', 'lemongrass-herb', 'spearmint-leaf', 'herbs-first-look'],
    photo: photos.vietnameseCoriander,
    note: kitchenNote,
    comparison: {
      title: 'ラウラムとパクチー、葉の形を区別する',
      introduction: 'どちらも料理の香りに使われます。料理名で聞く呼び方と、葉を一枚ずつ結びつけます。',
      photos: [
        { label: 'ラウラム', detail: '細長く先がとがる葉。葉に濃い色の模様が出る株もある。', photo: photos.vietnameseCoriander },
        { label: 'パクチー', detail: 'セリ科のコリアンダーの葉。小葉が丸みのある形に分かれる。', photo: herbs.corianderLeaf },
      ],
    },
    sections: [
      { title: '「コリアンダー」と呼ばれる、別の香草', paragraphs: ['ラウラムはタデ科で、ベトナムコリアンダーなどの名で売られます。パクチーはセリ科。同じ売り場にあったら、葉の幅、切れ込み、袋の学名を順に見ます。'] },
      { title: '麺や和えものの仕上げに', paragraphs: ['ベトナムの食卓では、葉を生で添えたり和えものに混ぜたりします。東南アジアのラクサに使われることから、ラクサリーフという呼び名でも見つかります。どんな料理のどの段階で香りを入れたかも、名前と一緒に覚えておけます。'] },
    ],
    sources: [{ label: 'カリフォルニア大学エクステンション ｜ ラウラムの葉と食文化', url: 'https://www.ucanr.edu/site/uc-master-gardeners-santa-clara-county/vietnamese-coriander' }, { label: 'シンガポール国立公園局 ｜ Persicaria odorata とラクサリーフ', url: 'https://www.nparks.gov.sg/florafaunaweb/flora/3/2/3207' }],
  },
  {
    id: 'fresh-and-dried-herbs',
    kind: 'tip',
    title: '生の葉と乾いた葉、ハーブを入れる順番',
    summary: '同じ名前のハーブでも、葉の状態や入れる時点で香りが変わります。オレガノで比べてみます。',
    searchTerms: ['生ハーブ', '乾燥ハーブ', 'ドライハーブ', 'フレッシュ', 'ハーブの使い方', '入れるタイミング', 'オレガノ'],
    relatedIds: ['oregano', 'sweet-marjoram', 'sweet-basil', 'rosemary'],
    photo: photos.driedOregano,
    note: kitchenNote,
    comparison: {
      title: '生のオレガノ、乾燥したオレガノ',
      introduction: '茎に並ぶ生の葉と、乾いて小さくなった姿を見ます。',
      photos: [
        { label: '生のオレガノ', detail: '茎の左右に緑の葉が並ぶ。料理には食用として売られている葉を選ぶ。', photo: garden.oregano },
        { label: '乾燥オレガノ', detail: '小さく縮んだ乾いた葉。料理の途中で加えて香りをなじませる使い方がある。', photo: photos.driedOregano },
      ],
    },
    sections: [
      { title: '煮込みに香りを移す、仕上げに香りを置く', paragraphs: ['乾いた葉は少量でも香りが出やすく、煮汁に入れてなじませられます。やわらかい生の葉は皿に盛ったあとに添えると、口元で香りを感じやすくなります。どちらもハーブの種類と料理に合わせて調整します。'] },
      { title: '同じ一皿で、変えるのは一つだけ', paragraphs: ['少量のトマトソースを二つに分け、一方に乾燥オレガノを煮込みの途中で、もう一方に生の葉を仕上げに。どちらが自分の好きな香りか、入れた時点も一緒に記録します。'] },
    ],
    sources: [kitchenHerbs, herb('origanum-vulgare', 'オレガノの生葉と乾燥葉の用途')],
  },
];
