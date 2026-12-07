import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuideHerbPhotos as herbs } from './fieldGuideHerbPhotos';
import { spiceParts, wildPlantNote } from './fieldGuideReferences';
import { fieldGuideShelfPhotos as photos } from './fieldGuideShelfPhotos';

const spiceNote = `${wildPlantNote} 台所では食用として販売されているスパイスを使ってください。`;
const largeCardamom: GuideSource = {
  label: 'インド香辛料委員会 ｜ ラージカルダモンの植物と乾燥',
  url: 'https://www.indianspices.com/large-cardamom.html',
};
const veraPaprika: GuideSource = {
  label: '欧州連合 ｜ ピメントン・デ・ラ・ベラの原料と燻煙乾燥（PDF）',
  url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A52025XC03697',
};

export const FIELD_GUIDE_PANTRY_SPICES: readonly FieldReading[] = [
  {
    id: 'sumac-spice',
    kind: 'plant',
    title: 'スマック、赤い粒の粉で酸味を添える',
    scientificName: 'Rhus coriaria',
    summary: '地中海東部などの食卓で使う果実のスパイス。粉の色と、味の役割を知ります。',
    searchTerms: ['スマック', 'スマク', 'スーマック', 'sumac', 'ザータル', 'ウルシ科', '酸味'],
    relatedIds: ['yakuzen-five-flavors', 'allspice-single', 'paprika-powder', 'spice-pantry'],
    photo: photos.sumac,
    note: spiceNote,
    sections: [
      { title: '木の果実から、深い赤の粉へ', paragraphs: ['食用香辛料としてのスマックは、ウルシ科の Rhus coriaria の果実に由来します。乾いた果実を粉状にしたものが売られ、レモンを思わせる酸味が特徴です。'] },
      { title: '玉ねぎや豆に、仕上げのひと振り', paragraphs: ['レバント地方の料理では、サラダの具に合わせたり、香草やごまを合わせたザータルの配合に入れたりします。袋に塩などが入った配合品もあるので、単品か混合品かを見て使います。'] },
    ],
    sources: [{ label: '英国王立園芸協会 ｜ Rhus coriaria の葉と果実', url: 'https://www.rhs.org.uk/plants/151447/rhus-coriaria/details' }, { label: '植物・食品研究のレビュー ｜ スマックの果実と食文化', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7002821/' }],
  },
  {
    id: 'nigella-seeds',
    kind: 'plant',
    title: 'ニゲラの黒い種、パンに残る小さな角',
    scientificName: 'Nigella sativa',
    summary: 'カロンジと呼ばれる香辛料。黒ごまと見比べ、パンやスパイスミックスでの出番を知ります。',
    searchTerms: ['ニゲラ', 'カロンジ', 'カロンジー', 'ブラッククミン', 'ブラックシード', '黒い種', 'kalonji'],
    relatedIds: ['sesame-two-colors', 'cumin', 'mustard-seed', 'spice-pantry'],
    photo: photos.nigella,
    note: spiceNote,
    comparison: {
      title: '黒い粒を、色以外でも見てみる',
      introduction: '皿に広げると、粒の輪郭と表面の違いに気づきます。買うときは名称と原材料を確認します。',
      photos: [
        { label: 'ニゲラ', detail: '小さな角が見える、つやの少ない黒い種子。', photo: photos.nigella },
        { label: '黒ごま', detail: '平たく丸みがある種子。和え衣やごはんの仕上げに使うことがある。', photo: photos.blackSesame },
      ],
    },
    sections: [
      { title: '呼び名が多いので、袋の学名を読む', paragraphs: ['カロンジのほか、ブラックシードやブラッククミンと呼ばれる場合があります。ここで扱うのはキンポウゲ科の Nigella sativa。クミン売り場でよく見る Cuminum cyminum とは別の植物です。'] },
      { title: '生地に散らすと、粒と香りを一緒に覚えられる', paragraphs: ['ナンなどのパンには、表面に黒い粒を散らす使い方があります。スパイスを数種類合わせるベンガル地方の料理でも使われます。配合は作り手によって変わるので、買ったものの原材料を見ると一粒の出番をたどれます。'] },
    ],
    sources: [{ label: 'インド香辛料研究所 ｜ ニゲラの学名と利用', url: 'https://spices.res.in/products/spices/nigella.html' }, { label: 'マコーミック科学研究所 ｜ ニゲラの料理での使い方', url: 'https://www.mccormickscienceinstitute.com/resources/culinary-spices/herbs-spices/black-seed' }],
  },
  {
    id: 'ajwain-spice',
    kind: 'plant',
    title: 'アジョワン、細い筋のある粒とタイムのような香り',
    scientificName: 'Trachyspermum ammi',
    summary: '小さな乾いた果実。インドの台所で使われる香りと、似た形のスパイスとの違いを見ます。',
    searchTerms: ['アジョワン', 'アジョバン', 'アジョワイン', 'カロムシード', 'carom seed', 'ajwain', 'チモール'],
    relatedIds: ['caraway-and-cumin', 'common-thyme', 'nigella-seeds', 'fennel-fruit'],
    photo: photos.ajwain,
    note: spiceNote,
    sections: [
      { title: '種のように見える、セリ科の乾いた実', paragraphs: ['アジョワンはセリ科。売り場ではカロムシードと呼ばれることもありますが、香辛料として使う粒は乾いた果実です。表面の筋と、粒全体の短い姿が写真で見えます。'] },
      { title: '一粒で覚える、すっとした香り', paragraphs: ['チモールを含み、タイムに通じる香りがします。インドでは生地や豆料理に香りを添える使い方があります。袋の中で似た粒を見かけたら、まずアジョワンと書かれた袋の香りを覚えておくと比較できます。'] },
    ],
    sources: [{ label: 'インド国立森林アカデミー ｜ アジョワンの植物と芳香成分（PDF）', url: 'https://library.ignfa.gov.in/wp-content/uploads/2026/01/aromatic-plants1-29062021-2.pdf#page=148' }, { label: 'インド香辛料研究所 ｜ アジョワンの果実と利用', url: 'https://spices.res.in/products/spices/ajwain.html' }],
  },
  {
    id: 'black-cardamom',
    kind: 'plant',
    title: 'ラージカルダモン、濃い色のさやに香りが詰まる',
    scientificName: 'Amomum subulatum',
    summary: 'ブラックカルダモンと呼ばれる大きな乾燥果実。緑のカルダモンと並べて見ます。',
    searchTerms: ['ラージカルダモン', 'ブラックカルダモン', '黒カルダモン', '大型カルダモン', 'さや', '燻煙'],
    relatedIds: ['green-cardamom', 'masala-chai', 'paprika-powder', 'spice-pantry'],
    photo: photos.blackCardamom,
    note: spiceNote,
    comparison: {
      title: '茶色い大きなさやと、緑の小さなさや',
      introduction: '名前の近い二つを、皮の色、筋、香りから見比べます。',
      photos: [
        { label: 'ラージカルダモン', detail: '茶褐色で厚く、縦に深い筋がある。', photo: photos.blackCardamom },
        { label: 'グリーンカルダモン', detail: '緑色の小さなさや。開けると香りのある種子が見える。', photo: herbs.cardamomPods },
      ],
    },
    sections: [
      { title: '色だけで、同じカルダモンと思い込まない工夫', paragraphs: ['インド香辛料委員会が紹介するラージカルダモンは、グリーンカルダモンと別の植物です。大きな果実を乾かして使い、伝統的な火を使う乾燥では煙の香りがつくことがあります。'] },
      { title: '煮汁に香りを移すスパイスとして', paragraphs: ['煮込みや米料理の香りづけに使われます。市販品を選ぶときは、配合の「カルダモン」だけで想像するより、袋にある large、black、green などの表記まで見ると料理の香りを思い描けます。'] },
    ],
    sources: [largeCardamom, spiceParts],
  },
  {
    id: 'paprika-powder',
    kind: 'culture',
    title: 'パプリカの赤、甘口や燻製を表示で選ぶ',
    summary: '乾かした赤いトウガラシの粉。色の似た袋から、辛さと煙の香りを読み取ります。',
    searchTerms: ['パプリカパウダー', 'スモークパプリカ', '燻製パプリカ', 'ピメントン', 'Pimentón de la Vera', '甘口', '辛口'],
    relatedIds: ['black-cardamom', 'sumac-spice', 'spice-pantry', 'saffron-stigma'],
    photo: photos.paprika,
    note: '料理には食用として販売されている香辛料を使い、甘口・辛口などの表示を見ます。',
    sections: [
      { title: '赤の濃さからは、香りを全部読み取れない', paragraphs: ['パプリカパウダーは乾燥させた赤いトウガラシを挽いたものです。甘口、辛口、燻製タイプがあり、見た目の赤だけでは仕上がりを想像しにくいので、袋にある説明を読んでから選びます。'] },
      { title: 'ラ・ベラでは、乾燥する工程で煙が香りになる', paragraphs: ['スペインのピメントン・デ・ラ・ベラの規格には、地元で育った熟果を木の煙で乾かして挽く工程があります。smoked の文字を見つけたら、原産地と辛さの表示も合わせて見ると、似た赤い粉を使い分けられます。'] },
    ],
    sources: [veraPaprika, spiceParts],
  },
];
