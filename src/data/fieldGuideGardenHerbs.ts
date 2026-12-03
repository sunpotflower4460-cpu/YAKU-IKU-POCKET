import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuideStudyPhotos as photos } from './fieldGuideStudyPhotos';
import { spiceParts, wildPlantNote } from './fieldGuideReferences';

const kitchenNote = `${wildPlantNote} 料理や飲みものには、食用として販売されている素材を使ってください。`;
const kitchenHerbs: GuideSource = {
  label: 'ミネソタ大学エクステンション ｜ 家庭で育てるハーブと葉の扱い',
  url: 'https://extension.umn.edu/vegetables/growing-herbs',
};
const basil: GuideSource = {
  label: 'ノースカロライナ州立大学 ｜ スイートバジルの葉と用途',
  url: 'https://plants.ces.ncsu.edu/plants/ocimum-basilicum/',
};
const rosemary: GuideSource = {
  label: 'ノースカロライナ州立大学 ｜ ローズマリーの葉、学名、料理での利用',
  url: 'https://plants.ces.ncsu.edu/plants/salvia-rosmarinus/',
};

export const FIELD_GUIDE_GARDEN_HERBS: readonly FieldReading[] = [
  {
    id: 'herbs-first-look',
    kind: 'culture',
    title: '葉の形と香りから、ハーブを覚える',
    summary: '広いバジルの葉、細いローズマリーの葉。姿と、料理で香りを足す場面を見比べます。',
    opening: [
      '店のハーブ売り場で「葉っぱ」とひとまとめに見えていたものも、よく見ると形が違います。まずは、つやのある広い葉と、細い葉が枝に並ぶものから。',
    ],
    searchTerms: ['ハーブ', '香草', '香り', 'フレッシュハーブ', '葉', '乾燥ハーブ', '入れるタイミング'],
    relatedIds: ['sweet-basil', 'rosemary', 'chervil-herb', 'fresh-and-dried-herbs', 'dill-herb', 'spice-pantry', 'peppermint-infusion'],
    photo: photos.basil,
    comparison: {
      title: '広いバジルの葉、細いローズマリーの葉',
      introduction: '袋の名前を隠す前に、葉の幅と茎の様子を言葉にしてみます。',
      photos: [
        { label: 'スイートバジル', detail: '手のひらのように広がる、先端のとがった葉。料理の仕上げにも使われます。', photo: photos.basil },
        { label: 'ローズマリー', detail: '硬めの細長い葉が枝に並びます。煮込みや焼きものに香りを添えます。', photo: photos.rosemary },
      ],
    },
    note: kitchenNote,
    sections: [
      { title: '手に取るのは、葉か、実か', paragraphs: ['ハーブを葉や若い茎の香りとして使う場面がある一方、スパイスの棚には実や種、木の皮も並びます。コリアンダーのように、葉と乾いた実が別の名前や形で売られる植物もあります。'] },
      { title: '同じ料理で、入れる場面を思い出す', paragraphs: ['盛りつけで添えると、口元に近い香りを楽しめます。焼きものや煮込みでは、香りを食材や煮汁に移す使い方があります。材料の名前を覚えたら、どの段階で使ったかも一緒に残すと、次に同じ味を作りやすくなります。'] },
    ],
    sources: [basil, rosemary, spiceParts],
  },
  {
    id: 'sweet-basil',
    kind: 'plant',
    title: 'バジルの広い葉と、仕上げに立つ香り',
    scientificName: 'Ocimum basilicum',
    summary: 'スイートバジルの葉を見て、トゥルシーとの名前の違いと、料理に使う場面を覚えます。',
    opening: ['袋を開けると、丸みのある葉の先が少しとがっています。使う前の一枚に、料理の上にのせたあととは違う香りが残ります。'],
    searchTerms: ['バジル', 'スイートバジル', 'バジリコ', 'ジェノベーゼ', 'Ocimum', 'トマト'],
    relatedIds: ['herbs-first-look', 'tulsi', 'shiso', 'oregano'],
    photo: photos.basil,
    note: kitchenNote,
    sections: [
      { title: '向かい合う葉と、いくつものバジル', paragraphs: ['スイートバジルはシソ科で、葉は茎をはさんで向かい合ってつきます。葉の大きさや色は品種で違います。ホーリーバジルの名でも呼ばれるトゥルシーとは、学名まで読むと話を追いやすくなります。'] },
      { title: 'トマトに添える日、ソースにする日', paragraphs: ['生の葉はトマトに添えたり、ペストのようなソースに使ったりします。まずは仕上げに軽くちぎって香りを確かめます。松の実や乳製品などを含む市販ソースは、使う前に原材料も見てください。'] },
    ],
    sources: [basil, kitchenHerbs],
  },
  {
    id: 'rosemary',
    kind: 'plant',
    title: 'ローズマリー、細い葉の並ぶ枝',
    scientificName: 'Salvia rosmarinus',
    summary: '葉の表と裏、木質の枝と軟らかな先。料理に香りを移すときの使い方も。',
    searchTerms: ['ローズマリー', 'マンネンロウ', 'Rosmarinus officinalis', 'じゃがいも', '香草焼き'],
    relatedIds: ['herbs-first-look', 'common-thyme', 'common-sage', 'bay-laurel'],
    photo: photos.rosemary,
    note: kitchenNote,
    sections: [
      { title: '細い葉は、横や裏からも', paragraphs: ['ローズマリーには細長い葉がつき、縁は裏側に向かって巻きます。表の濃い緑に対し、裏は白っぽく見えます。古い資料では Rosmarinus officinalis という学名で探せることがあります。'] },
      { title: '油や煮汁に香りを移す', paragraphs: ['じゃがいもの焼きものなどに料理用の枝を添え、香りが好みになったところで枝を取り出す方法があります。葉を刻んで混ぜると一口ずつ香りが届くので、同じ材料でも使い方を覚えておくと便利です。'] },
    ],
    sources: [rosemary, kitchenHerbs],
  },
  {
    id: 'common-thyme',
    kind: 'plant',
    title: 'タイム、小さな葉がつく細い枝',
    scientificName: 'Thymus vulgaris',
    summary: '小さな葉が並ぶタイム。枝ごと香りを移す使い方と、葉だけを散らす使い方を知ります。',
    searchTerms: ['タイム', 'コモンタイム', 'タチジャコウソウ', 'ブーケガルニ', 'Thymus', '香草'],
    relatedIds: ['rosemary', 'oregano', 'common-sage', 'bay-laurel'],
    photo: photos.thyme,
    note: kitchenNote,
    sections: [
      { title: '枝の先と、葉が出るところ', paragraphs: ['コモンタイムでは小さな葉が茎の両側に向かい合って出ます。名前に「タイム」とつく近縁の植物もあるので、植物を学ぶなら名札の学名、食材を選ぶなら袋の原材料を確認します。'] },
      { title: '煮汁に移すか、最後に散らすか', paragraphs: ['細い枝ごと煮汁に香りを移し、盛る前に引き上げると、枝の食感が残りません。食用の若い葉だけを外し、仕上げに少し散らして香りを比べることもできます。'] },
    ],
    sources: [{ label: 'ノースカロライナ州立大学 ｜ コモンタイムの葉と料理での用途', url: 'https://plants.ces.ncsu.edu/plants/thymus-vulgaris/' }, kitchenHerbs],
  },
  {
    id: 'dill-herb',
    kind: 'plant',
    title: 'ディル、糸のような葉と傘のような花',
    scientificName: 'Anethum graveolens',
    summary: '細く分かれる葉、広がる黄色い花。料理売り場の葉と種の呼び名を読み分けます。',
    searchTerms: ['ディル', 'イノンド', 'Anethum', '魚料理', 'ピクルス', 'ディルシード'],
    relatedIds: ['herbs-first-look', 'fennel-fruit', 'caraway-and-cumin', 'coriander'],
    photo: photos.dill,
    comparison: {
      title: '糸のような葉と、花が集まる柄',
      introduction: '葉は細く裂け、花は柄の先で広がります。別の距離から眺めてみます。',
      photos: [
        { label: 'ディルの葉', detail: '細く分かれた葉の集まり。青果売り場では葉の束を見かけます。', photo: photos.dill },
        { label: 'ディルの花', detail: '小さな花が、広がった柄の先にまとまって咲きます。', photo: photos.dillFlower },
      ],
    },
    note: kitchenNote,
    sections: [
      { title: '細い葉が何度も分かれる', paragraphs: ['ディルの葉は細い糸のように分かれます。花の時期には、小さな黄色い花が広がって咲きます。フェンネルなども細い葉をもつので、育っている株を観察するときは名札や特徴を組み合わせます。'] },
      { title: '生の葉と、乾いた粒', paragraphs: ['葉は魚料理などの仕上げに使われます。「ディルシード」の名で売られる乾いた粒には、ピクルスの香りづけなどの出番があります。買うときは料理のどの段階で使うかで選べます。'] },
    ],
    sources: [{ label: 'ノースカロライナ州立大学 ｜ ディルの葉・花と食文化での利用', url: 'https://plants.ces.ncsu.edu/plants/anethum-graveolens/' }, kitchenHerbs],
  },
  {
    id: 'lemon-balm',
    kind: 'plant',
    title: 'レモンバーム、果実とは違う葉の柑橘香',
    scientificName: 'Melissa officinalis',
    summary: '丸みのある縁と、レモンに似た葉の香り。お茶の原材料を学名からもたどります。',
    searchTerms: ['レモンバーム', 'セイヨウヤマハッカ', 'メリッサ', 'Melissa', 'ハーブティー', '柑橘の香り'],
    relatedIds: ['lemongrass-herb', 'peppermint-infusion', 'japanese-mint', 'tea-and-caffeine', 'sweet-basil'],
    photo: photos.lemonBalm,
    note: kitchenNote,
    sections: [
      { title: '葉の縁と、向かい合う並び', paragraphs: ['レモンバームはシソ科。葉は向かい合い、縁には丸みを帯びたぎざぎざがあります。食用の葉には、レモンに似た香りがあります。売り場では、レモングラスやレモンの皮など、名前の似た別の香りにも出会います。'] },
      { title: 'ブレンドの名前の奥にある原材料', paragraphs: ['レモンバームの葉を使うハーブティーがあります。「レモン」の名前から香りを想像したら、袋を裏返して、どの植物のどこを使っているか読みます。茶葉と合わせた商品では、その茶葉も原材料に並びます。'] },
    ],
    sources: [{ label: 'ノースカロライナ州立大学 ｜ レモンバームの葉と香り', url: 'https://plants.ces.ncsu.edu/plants/melissa-officinalis/' }, kitchenHerbs],
  },
  {
    id: 'oregano',
    kind: 'plant',
    title: 'オレガノ、乾いた葉とトマトの香り',
    scientificName: 'Origanum vulgare',
    summary: '小さな葉が向かい合うオレガノ。生の葉と瓶の乾燥葉を、料理に合わせて見てみます。',
    searchTerms: ['オレガノ', 'ハナハッカ', 'Origanum', 'マジョラム', 'トマトソース', '乾燥ハーブ'],
    relatedIds: ['sweet-marjoram', 'fresh-and-dried-herbs', 'common-thyme', 'sweet-basil', 'spice-pantry', 'bay-laurel'],
    photo: photos.oregano,
    note: kitchenNote,
    sections: [
      { title: 'シソ科の葉の並び', paragraphs: ['オレガノの葉は茎の両側に向かい合います。同じ属のスイートマジョラムなど、香りや呼び名が近いものもあるので、比べるときはラベルの名前を控えます。'] },
      { title: '乾燥葉は、小さじの先から', paragraphs: ['乾燥葉はトマトのソースやピザの風味づけに見かけます。生の葉と乾燥葉では、水分と香りの強さが異なります。慣れたトマト料理で、少量からいつ足すと好みかを確かめると覚えやすくなります。'] },
    ],
    sources: [{ label: 'ノースカロライナ州立大学 ｜ オレガノの葉・名前・料理での利用', url: 'https://plants.ces.ncsu.edu/plants/origanum-vulgare/' }, kitchenHerbs],
  },
  {
    id: 'common-sage',
    kind: 'plant',
    title: 'セージ、銀緑色の葉に残る細かなしわ',
    scientificName: 'Salvia officinalis',
    summary: '灰色がかった緑の葉を、ローズマリーの細い葉と見比べます。食材に香りを添える場面も。',
    searchTerms: ['セージ', 'コモンセージ', 'ヤクヨウサルビア', 'Salvia', '香草', '葉のしわ'],
    relatedIds: ['rosemary', 'common-thyme', 'herbs-first-look', 'spices-and-extracts'],
    photo: photos.sage,
    note: kitchenNote,
    sections: [
      { title: '幅のある葉と、表面の手触りを想像する', paragraphs: ['コモンセージの葉は、細長さの中に幅があり、表面にしわや毛が見えます。ローズマリーも同じサルビア属に分類されます。写真を並べると、同じ属でも葉の姿がずいぶん違います。'] },
      { title: '少量だけ、香りを添える', paragraphs: ['料理用のセージは、肉や豆料理などに香りを添えるのに使われます。初めて使う日は一皿に少しだけ。香りが穏やかに感じられた量を覚えておくと、次に使うときの目安になります。'] },
    ],
    sources: [{ label: 'ノースカロライナ州立大学 ｜ コモンセージの葉と料理での利用', url: 'https://plants.ces.ncsu.edu/plants/salvia-officinalis/' }, rosemary],
  },
];
