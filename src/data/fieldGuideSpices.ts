import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuideHerbPhotos as photos } from './fieldGuideHerbPhotos';
import { foodHygiene, spiceParts, wildPlantNote } from './fieldGuideReferences';

const cuminSource: GuideSource = {
  label: 'キュー王立植物園 ｜ クミンの形態と利用',
  url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A840882-1/general-information',
};
const corianderSource: GuideSource = {
  label: '熊本大学薬学部薬用植物園 ｜ コリアンダーの葉と実',
  url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003490.php',
};
const cardamomSource: GuideSource = {
  label: 'キュー王立植物園 ｜ グリーンカルダモンの果実と種子',
  url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A796556-1/general-information',
};
const chaiSource: GuideSource = {
  label: 'インド紅茶局 ｜ マサラチャイとスパイス',
  url: 'https://www.teaboard.gov.in/TEABOARDCSM/MTE%3D',
};

export const FIELD_GUIDE_SPICE_READINGS: readonly FieldReading[] = [
  {
    id: 'spice-pantry',
    kind: 'culture',
    title: '小さな瓶に、葉と実と木の皮',
    summary: 'クミンの粒からクローブのつぼみまで。スパイスを、香りを使う部位から眺めてみる。',
    opening: [
      '瓶を棚からおろして、白い皿に少し広げます。縦に筋が走る粒もあれば、先の丸い、小さな釘のようなものもあります。',
      'そう見える理由を、一つずつもとの植物に尋ねてみます。',
    ],
    searchTerms: ['スパイス', '香辛料', 'インド', 'マサラ', 'ホール', 'パウダー', '調味料', '料理', 'ターメリック', 'クミン', 'カルダモン'],
    relatedIds: ['cumin', 'green-cardamom', 'turmeric', 'spices-and-extracts'],
    photo: photos.spiceMarket,
    sections: [
      {
        title: '同じ棚に、植物の違う場所',
        paragraphs: [
          'クミンとコリアンダーの粒は果実。クローブは花のつぼみ、シナモンは樹皮、ウコンは土の中を伸びる根茎です。どれも香りを使いますが、写真で見るもとの姿はずいぶん違います。',
          'カルダモンを一粒割ると、果実の中に小さな種子がいくつも入っています。料理の名前から先に知った人にも、写真がよい入口になります。',
        ],
        photo: photos.spiceVariety,
      },
      {
        title: '粒と粉で、台所での出会い方が変わる',
        paragraphs: [
          'ホールは、粒や皮の姿が残ったもの。煮込む料理や飲みものなら、香りを移してから取り出せます。粉は、下味や煮汁に混ぜたいときに扱いやすい形です。',
          '初めての瓶は、一度にいくつも開けず、一つだけ選んで料理に使ってみます。食用の表示があるものを使い、香りの強さは一皿ずつ覚えていきます。',
        ],
      },
    ],
    sources: [spiceParts, cuminSource, cardamomSource],
  },
  {
    id: 'cumin',
    kind: 'plant',
    title: 'クミン、細い粒に残る筋',
    scientificName: 'Cuminum cyminum',
    summary: '「クミンシード」と呼ばれる細長い果実を、細かな葉と小さな花がつく株までたどる。',
    opening: [
      '指先よりずっと小さい一粒にも、縦に細い筋が走っています。',
      'クミンシードの名前でおなじみのその粒を、花のつく株の写真から見直してみます。',
    ],
    searchTerms: ['クミン', 'クミンシード', 'Cumin', 'Jeera', 'ジーラ', 'スパイス', '香辛料', 'セリ科', 'テンパリング'],
    relatedIds: ['caraway-and-cumin', 'ajwain-spice', 'nigella-seeds', 'spice-pantry', 'coriander', 'fenugreek', 'turmeric'],
    photo: photos.cuminFruit,
    note: wildPlantNote,
    sections: [
      {
        title: 'セリ科の株につく小さな花',
        paragraphs: [
          'クミンはセリ科。株の写真では細く分かれた葉と、枝先にまとまってつく小さな花が見えます。',
          '「シード」として流通するのは乾かした果実。花と粒の写真を見比べると、調味料としての名前に植物の姿が重なります。',
        ],
        photo: photos.cuminPlant,
      },
      {
        title: '油に香りを移す、煮込みに混ぜる',
        paragraphs: [
          'ホールは料理の初めに油で香りを立てる使い方があり、粉なら煮汁や野菜の下味に混ぜやすくなります。',
          '食用のホールを使うときは、焦がさないよう弱めの火で香りを見ます。豆やじゃがいものような普段の材料でも、粒の香りに気づけます。',
        ],
      },
    ],
    sources: [cuminSource, spiceParts],
  },
  {
    id: 'coriander',
    kind: 'plant',
    title: 'パクチーの葉、コリアンダーの丸い実',
    scientificName: 'Coriandrum sativum',
    summary: '青い葉の束と、スパイス売り場の丸い粒。一つの植物の違う部位を写真で見比べる。',
    opening: [
      '野菜売り場で手に取るパクチーの葉。スパイス売り場では、ころんとしたコリアンダーシード。',
      '売り場が離れている二つを並べると、香りを使う部位の違いが分かります。',
    ],
    searchTerms: ['パクチー', 'コリアンダー', 'コリアンダーシード', 'Coriander', 'Cilantro', '香菜', 'シャンツァイ', 'スパイス', 'セリ科'],
    relatedIds: ['spice-pantry', 'cumin', 'mitsuba', 'green-cardamom'],
    photo: photos.corianderLeaf,
    comparison: {
      title: 'コリアンダーの葉と実',
      introduction: '青果売り場のパクチーと、香辛料のコリアンダーシード。同じ植物の二つの部位です。',
      photos: [
        { label: 'パクチーの葉', detail: '葉の縁に、深い切れ込みがあります。', photo: photos.corianderLeaf },
        { label: '乾燥させた果実', detail: '丸い粒の表面に縦の筋が見えます。', photo: photos.corianderFruit },
      ],
    },
    note: wildPlantNote,
    sections: [
      {
        title: '葉には切れ込み、完熟した実は丸い',
        paragraphs: [
          '葉として食卓にのぼる部分には切れ込みがあり、育つと株の上の葉は細く分かれます。乾いた実は丸く、縦に細い筋が見えます。',
          'パクチーやシラントロは主に葉を指す呼び名です。料理の材料欄でコリアンダーとだけ書かれていたら、葉か、ホールの実か、粉かを読むと姿がはっきりします。',
        ],
      },
      {
        title: '葉はひとつまみ、実はつぶして',
        paragraphs: [
          '香りを残したいときは、葉を仕上げに添えてみます。乾いた実を使うレシピなら、食用のホールを少しつぶすと、粒の中から香りが立ちます。',
          'コリアンダーの粒は柑橘を思わせる香りがあります。クミンと並べれば、名前や形だけでなく、料理の中での香りの違いにも気づけます。',
        ],
      },
    ],
    sources: [corianderSource, spiceParts],
  },
  {
    id: 'green-cardamom',
    kind: 'plant',
    title: 'カルダモン、緑のさやの内側',
    scientificName: 'Elettaria cardamomum',
    summary: 'グリーンカルダモンの果実と中の種子。栽培中の実から、チャイに香りが移るまで。',
    opening: [
      '薄い緑のさやを、包丁の腹でそっと押すと小さな割れ目が入ります。中から、色の濃い種子が見えます。',
      '茶葉と合わせる前に、植物についていた頃の姿も見てみます。',
    ],
    searchTerms: ['カルダモン', 'グリーンカルダモン', '小カルダモン', 'Cardamom', 'エライチ', 'Elaichi', 'ショウガ科', 'スパイス', 'チャイ'],
    relatedIds: ['black-cardamom', 'masala-chai', 'ginger', 'spice-pantry', 'cinnamon'],
    photo: photos.cardamomPods,
    comparison: {
      title: '株につくカルダモンと、乾いた果実',
      introduction: 'インド・ゴアで撮られた実を、店頭で見かける緑のさやと並べます。',
      photos: [
        { label: '株の低いところに実る果実', detail: '茎から伸びた先に実がつきます。', photo: photos.cardamomPlant },
        { label: 'グリーンカルダモン', detail: '乾燥した果実にも、細長い形と筋が残ります。', photo: photos.cardamomPods },
      ],
    },
    note: wildPlantNote,
    sections: [
      {
        title: 'ショウガ科の、果実を使う',
        paragraphs: [
          'グリーンカルダモンはショウガと同じ科の植物です。葉が茂る株の下のほうで花が咲き、写真のような細長い果実をつけます。',
          'インド香辛料局の資料では、乾かした果実を小カルダモンとして扱っています。商品の「グリーン」「小」という表示と、資料の名前がつながります。',
        ],
      },
      {
        title: 'ひと粒を割って、香りを移す',
        paragraphs: [
          'ホールを使うマサラチャイでは、果実に割れ目を入れてから煮出し、茶こしで取り除きます。初めの一杯は、甘みを入れる前に香りを確かめてみます。',
        ],
      },
    ],
    sources: [cardamomSource, chaiSource],
  },
  {
    id: 'fenugreek',
    kind: 'plant',
    title: 'フェヌグリーク、三枚の葉と角ばった粒',
    scientificName: 'Trigonella foenum-graecum',
    summary: 'メティ、コロハとも呼ばれるマメ科のスパイス。若い葉、乾燥葉、種子の姿をたどる。',
    opening: [
      '角ばった黄色い粒を皿に出すと、クミンの細さやコリアンダーの丸さとは違います。',
      'フェヌグリークの株は、三枚の小葉を持つマメ科の植物。台所では種子の袋も、葉の袋も見かけます。',
    ],
    searchTerms: ['フェヌグリーク', 'フェネグリーク', 'コロハ', 'メティ', 'Methi', 'Fenugreek', 'カスリメティ', 'スパイス', '香辛料', 'マメ科'],
    relatedIds: ['spice-pantry', 'cumin', 'coriander', 'spices-and-extracts'],
    photo: photos.fenugreekSeed,
    note: wildPlantNote,
    sections: [
      {
        title: '種子の袋と、葉の袋',
        paragraphs: [
          '育った株には三枚の小葉があり、その間に淡い花が見えます。種子は細長いさやに入り、乾くと角ばった粒として手に取れます。',
          'インドの料理では、若い葉が青菜として使われ、乾燥葉でも香りを添えます。調味料の表示でメティの名を見つけたら、葉か種子かまで確かめてみます。',
        ],
        photo: photos.fenugreekLeaf,
      },
      {
        title: '台所の使い方と、健康製品の資料',
        paragraphs: [
          '種子には苦みがあるので、料理では使う形と量をレシピで確かめます。',
          '健康目的の製品については、安全性や薬との関係を別途確認します。米国国立補完統合衛生センターは、妊娠中に食品で通常使う量を超えて摂ることに注意を示しています。',
        ],
      },
    ],
    sources: [
      { label: 'ノースカロライナ州立大学 ｜ フェヌグリークの葉と種子', url: 'https://plants.ces.ncsu.edu/plants/trigonella-foenum-graecum/' },
      { label: '米国国立補完統合衛生センター ｜ フェヌグリークの研究と安全性', url: 'https://www.nccih.nih.gov/health/fenugreek' },
    ],
  },
  {
    id: 'cinnamon',
    kind: 'culture',
    title: 'シナモン、巻いているのは木の皮',
    summary: 'セイロンシナモンとカシア。樹皮の巻き方を入り口に、料理と製品の表示を読む。',
    opening: [
      'シナモンスティックを端から見ると、木の皮が内側へくるりと巻いています。',
      '同じ名前で並ぶ瓶にも、もとの種や樹皮の姿に違いがあります。',
    ],
    searchTerms: ['シナモン', '桂皮', 'ケイヒ', 'セイロンシナモン', 'カシア', 'Cinnamon', 'Cassia', 'Cinnamomum verum', 'Cinnamomum cassia', 'クマリン', 'スパイス'],
    relatedIds: ['clove', 'masala-chai', 'green-cardamom', 'spices-and-extracts'],
    photo: photos.cinnamonBark,
    sections: [
      {
        title: '薄い層と、厚い一巻き',
        paragraphs: [
          'セイロンシナモンのスティックは細い樹皮が層になったものが見られます。カシアとして流通するものには、より厚い皮が巻いた姿もあります。粉になると形は見えないので、商品の表示で種類をたどります。',
          '香りを飲みものに移すならスティック、焼き菓子の生地に混ぜるなら粉と、形から使い方を選べます。',
        ],
        photo: photos.cinnamonCassia,
      },
      {
        title: '香りをつける一皿の、その先',
        paragraphs: [
          '健康への効果について、米国国立補完統合衛生センターは、用途をはっきり支持できる研究は不足しているとまとめています。カシアではクマリンの量が製品で異なり、多い量を長期間摂る場合は、特に肝臓に問題のある人への影響が懸念されます。',
          '料理なら食用のものを香りづけに。健康目的の製品を考える場面では、種類と成分を表示で確認してから相談できます。',
        ],
      },
    ],
    sources: [
      spiceParts,
      { label: 'ドイツ連邦リスク評価研究所 ｜ 樹皮の見分け方とクマリン', url: 'https://www.bfr.bund.de/en/service/frequently-asked-questions/topic/faq-on-coumarin-in-cinnamon-and-other-foods' },
      { label: '米国国立補完統合衛生センター ｜ シナモンの種類、研究と安全性', url: 'https://www.nccih.nih.gov/health/cinnamon' },
    ],
  },
  {
    id: 'clove',
    kind: 'plant',
    title: 'クローブ、まだ開いていない花',
    scientificName: 'Syzygium aromaticum',
    summary: '小さな釘のようなスパイスの正体は花のつぼみ。生の姿と乾いた姿を見比べる。',
    opening: [
      'クローブを横から見ると、細い柄のような部分の先に丸い頭があります。',
      '木についていた頃は、これから開こうとする花のつぼみでした。',
    ],
    searchTerms: ['クローブ', '丁子', '丁香', 'チョウジ', 'Clove', 'ラワン', 'つぼみ', 'スパイス', '香辛料'],
    relatedIds: ['cinnamon', 'spice-pantry', 'green-cardamom', 'masala-chai'],
    photo: photos.cloveBuds,
    note: wildPlantNote,
    sections: [
      {
        title: '乾いても、つぼみの形が残る',
        paragraphs: [
          'クローブはフトモモ科の樹木。香辛料として使うのは、開く前のつぼみを乾燥させたものです。',
          '乾かして色が濃くなっても、先には開く前の花の丸みが残っています。小さな釘のように見えるのは、この形からです。',
        ],
      },
      {
        title: '取り出せる形のまま、香りを移す',
        paragraphs: [
          '煮込みや飲みものでは、食用のホールを入れ、仕上げに取り出す使い方があります。香りがしっかりしているので、ほかのスパイスと混ぜる前に単体の匂いを知っておくと加減しやすくなります。',
        ],
      },
    ],
    sources: [
      { label: '日本大学薬学部薬用植物園 ｜ チョウジのつぼみ', url: 'https://mpgarden.pha.nihon-u.ac.jp/archives/556/' },
      spiceParts,
    ],
  },
  {
    id: 'masala-chai',
    kind: 'recipe',
    title: 'カルダモンとショウガで、鍋からチャイ',
    summary: 'ふた粒のカルダモンを割り、薄切りのショウガと煮出す。家の小鍋で作るミルクティー。',
    opening: [
      'カルダモンを押して、さやに小さな割れ目を入れます。ショウガの薄切りと水に入れて火にかけると、台所まで香りが届きます。',
      'インドのマサラチャイにはいろいろな配合があります。ここでは二つの香りを使います。',
    ],
    searchTerms: ['マサラチャイ', 'チャイ', 'Chai', '紅茶', 'ミルクティー', 'カルダモン', 'しょうが', 'ショウガ', '飲みもの', 'インド', 'スパイス'],
    relatedIds: ['black-tea-styles', 'green-cardamom', 'ginger-tea', 'cinnamon', 'clove'],
    photo: photos.masalaChai,
    note: '食用として販売されている材料を使います。牛乳を含みます。紅茶にはカフェインが含まれます。',
    yield: '1杯分',
    ingredients: ['水 100 mL', '牛乳 120 mL', '紅茶の茶葉 小さじ1', 'グリーンカルダモン 2粒（ホール）', 'ショウガの薄切り 2枚', '砂糖 好みで'],
    steps: [
      'カルダモンをスプーンの背で押して割れ目を入れる。小鍋に水、カルダモン、ショウガを入れ、弱めの火で2分ほど煮出す。',
      '茶葉を加えて1分ほど煮出してから、牛乳を入れて温める。縁がふつふつしてきたら火を止める。吹きこぼれやすいので、加熱中は鍋のそばで火加減を見る。',
      '茶こしを通してカップに注ぐ。香りを確かめてから、好みで砂糖を入れる。',
    ],
    tip: '次に淹れるときに一つだけ変えるなら、ショウガの枚数。どの香りが先に来るか、比べてみます。',
    sources: [chaiSource, cardamomSource, foodHygiene],
  },
];
