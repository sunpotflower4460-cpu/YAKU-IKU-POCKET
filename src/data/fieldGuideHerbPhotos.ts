import type { GuidePhoto, GuideSource } from './fieldGuide';
import { cc0, ccBy2, ccBy4, ccBySa3, ccBySa4, publicDomain } from './fieldGuideReferences';

const ccBySa1: GuideSource = { label: 'CC BY-SA 1.0', url: 'https://creativecommons.org/licenses/by-sa/1.0/' };
const ccBySa2: GuideSource = { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' };
const ccBy3: GuideSource = { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' };
const pdMark: GuideSource = { label: 'パブリックドメイン', url: 'https://creativecommons.org/publicdomain/mark/1.0/' };
const freeArt: GuideSource = { label: 'フリーアートライセンス 1.3', url: 'https://artlibre.org/licence/lal/en/' };
const pexels: GuideSource = { label: 'Pexels License', url: 'https://www.pexels.com/license/' };

export const fieldGuideHerbPhotos = {
  spiceMarket: {
    source: require('../../assets/field-guide/spice-market.jpg'),
    description: 'インド・オールドデリーのカリ・バオリ。店先の袋にさまざまな香辛料が並んでいます。',
    credit: {
      author: 'Michael Vito',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Shop_selling_spices%2C_at_Khari_Baoli%2C_Old_Delhi.jpg' },
      license: ccBySa2,
    },
  },
  spiceVariety: {
    source: require('../../assets/field-guide/spice-variety.jpg'),
    description: '木の皮のシナモン、つぼみのクローブ、緑のカルダモンなどを混ぜた香辛料。',
    credit: {
      author: 'Qirille',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Spices_cinnamon%2C_clove%2C_cardamon%2C_fennel%2C_black_pepper.jpg' },
      license: ccBySa4,
    },
  },
  cuminFruit: {
    source: require('../../assets/field-guide/cumin-fruit.jpg'),
    description: '乾いたクミンの果実。細長い粒に縦の筋が見えます。',
    credit: {
      author: 'Sugeesh',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cumin_Seeds.jpg' },
      license: ccBySa3,
    },
  },
  cuminPlant: {
    source: require('../../assets/field-guide/cumin-plant.jpg'),
    description: 'クミンの株。細く分かれた葉と、枝先に集まる小さな白い花。',
    credit: {
      author: 'Steffen Bauer',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cuminum_cyminum_(cumin)%2C_cumin_plants_with_finely_divided_leaves_and_small_white_umbels_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  corianderLeaf: {
    source: require('../../assets/field-guide/coriander-leaf.jpg'),
    description: '切れ込みのあるコリアンダーの緑の葉。食卓でパクチーの名でも見かけます。',
    credit: {
      author: 'Azaadsameer3',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Coriander_leaves.jpg' },
      license: ccBySa4,
    },
  },
  corianderFruit: {
    source: require('../../assets/field-guide/coriander-fruit.jpg'),
    description: 'コリアンダーの乾いた果実。表面の筋が見える丸い粒です。',
    credit: {
      author: 'OttawaAC',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Coriander_Seed.jpg' },
      license: ccBySa3,
    },
  },
  cardamomPods: {
    source: require('../../assets/field-guide/cardamom-pods.jpg'),
    description: 'グリーンカルダモンの果実。淡い緑で、表面に長い筋があります。',
    credit: {
      author: 'Prathyush Thomas',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cardamom_pods_-_Green_BNC.jpg' },
      license: freeArt,
    },
  },
  cardamomPlant: {
    source: require('../../assets/field-guide/cardamom-plant.jpg'),
    description: 'インド・ゴアで撮影されたカルダモン。茎の低いところに実がついています。',
    credit: {
      author: 'J.M.Garg',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Elettaria_cardamomum_fruit_in_Goa_W_IMG_2472.jpg' },
      license: ccBy3,
    },
  },
  cinnamonBark: {
    source: require('../../assets/field-guide/cinnamon-bark.jpg'),
    description: '木の皮が巻いたシナモンスティック。端に皮の重なりが見えます。',
    credit: {
      author: 'Roman Odintsov',
      original: { label: '写真の原本', url: 'https://www.pexels.com/photo/close-up-of-cinnamon-5060282/' },
      license: pexels,
    },
  },
  cinnamonCassia: {
    source: require('../../assets/field-guide/cinnamon-cassia.jpg'),
    description: 'オランダのデ・ヴァハターで展示されたカシアの樹皮。',
    credit: {
      author: 'Rasbak',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Molen_De_Wachter%2C_Zuidlaren_Cassia_kaneel.jpg' },
      license: ccBySa3,
    },
  },
  cloveBuds: {
    source: require('../../assets/field-guide/clove-buds.jpg'),
    description: '乾燥したクローブ。丸いつぼみの頭と細く伸びた部分が見えます。',
    credit: {
      author: 'Henna',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cloves-spice.jpg' },
      license: ccBySa1,
    },
  },
  fenugreekLeaf: {
    source: require('../../assets/field-guide/fenugreek-leaf.jpg'),
    description: 'フェヌグリークの三枚の小葉と、葉の間につく淡い花。',
    credit: {
      author: 'Eleftherios Katsillis',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/628571601' },
      license: ccBy4,
    },
  },
  fenugreekSeed: {
    source: require('../../assets/field-guide/fenugreek-seed.jpg'),
    description: '皿に集めたフェヌグリークの種子。黄褐色で角ばった粒です。',
    credit: {
      author: 'Formulate Health',
      original: { label: '写真の原本', url: 'https://www.flickr.com/photos/formulatehealth/50191695161/' },
      license: ccBy2,
    },
  },
  masalaChai: {
    source: require('../../assets/field-guide/masala-chai.jpg'),
    description: 'マサラチャイの一例。ミルクティーにビスケットを添えた写真です。',
    credit: {
      author: 'Miansari66',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Masala_Chai.JPG' },
      license: publicDomain,
    },
  },
  turmericRhizome: {
    source: require('../../assets/field-guide/turmeric-rhizome.jpg'),
    description: '台に並べたウコンの根茎。表面にも鮮やかな橙色が見えます。',
    credit: {
      author: 'Formulate Health',
      original: { label: '写真の原本', url: 'https://www.flickr.com/photos/formulatehealth/50396528993/' },
      license: ccBy2,
    },
  },
  turmericPlant: {
    source: require('../../assets/field-guide/turmeric-plant.jpg'),
    description: 'ウコンの株。幅広い葉の間に、白と淡い紅色の苞が見えます。',
    credit: {
      author: 'Steffen Bauer',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Curcuma_longa_(turmeric)%2C_flower_spike_with_white_and_pink_bracts_among_broad_leaves_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  licoriceSlices: {
    source: require('../../assets/field-guide/licorice-slices.jpg'),
    description: '内モンゴルの甘草の切片。淡い内側と細い外皮が見えます。',
    credit: {
      author: 'Fumikas Sagisavas',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Inner_Mongolia_Ulanqab_Liuyepianhong_licorice_slices.jpg' },
      license: cc0,
    },
  },
  licoriceFlower: {
    source: require('../../assets/field-guide/licorice-flower.jpg'),
    description: 'ウラルカンゾウ。小葉が並ぶ茎のそばに淡紫色の花がついています。',
    credit: {
      author: 'Steffen Bauer',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Glycyrrhiza_uralensis_(Chinese_liquorice)%2C_close-up_of_pinnate_leaves_and_pale_violet_flowers_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  chamomileFlower: {
    source: require('../../assets/field-guide/chamomile-flower.jpg'),
    description: 'カミツレ。いくつもの小さな黄色い花を、白い舌状花が取り囲んでいます。',
    credit: {
      author: 'Beatrix Kammerer',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/709497574' },
      license: ccBy4,
    },
  },
  japaneseMint: {
    source: require('../../assets/field-guide/japanese-mint.jpg'),
    description: 'Mentha canadensis の観察例。向かい合う葉の間に薄紫の花がまとまってついています。',
    credit: {
      author: 'elik03',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/423150934' },
      license: ccBy4,
    },
  },
  ayurvedicMaterials: {
    source: require('../../assets/field-guide/ayurvedic-materials.jpg'),
    description: 'アーユルヴェーダに使われる植物材料の展示。瓶と乾燥した材料が並びます。',
    credit: {
      author: 'Vis M',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Ayurvedic_plant_materials.jpg' },
      license: ccBySa4,
    },
  },
  ayurvedaManuscript: {
    source: require('../../assets/field-guide/ayurveda-manuscript.jpg'),
    description: 'アーユルヴェーダの古典『スシュルタ・サンヒター』の貝葉写本。ロサンゼルス郡立美術館蔵。',
    resizeMode: 'contain',
    credit: {
      author: 'Los Angeles County Museum of Art',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:The_Susruta-Samhita_or_Sahottara-Tantra_(A_Treatise_on_Ayurvedic_Medicine)_LACMA_M.87.271a-g_(1_of_8).jpg' },
      license: pdMark,
    },
  },
  tulsiPlant: {
    source: require('../../assets/field-guide/tulsi-plant.jpg'),
    description: 'トゥルシーの株。向かい合う葉の先に花の穂が立ち上がっています。',
    credit: {
      author: 'Navaneeth Sini George',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/99026319' },
      license: ccBy4,
    },
  },
  tulsiFlower: {
    source: require('../../assets/field-guide/tulsi-flower.jpg'),
    description: 'トゥルシーの小さな花の近景。細い茎を囲むように花がついています。',
    credit: {
      author: 'Swarochi Tathagath',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/103330983' },
      license: ccBy4,
    },
  },
  ashwagandhaPlant: {
    source: require('../../assets/field-guide/ashwagandha-plant.jpg'),
    description: 'アシュワガンダ。茎に葉が伸び、その付け根近くに小さな花がつきます。',
    credit: {
      author: 'Andrew Hankey',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/273104609' },
      license: ccBySa4,
    },
  },
  ashwagandhaFlower: {
    source: require('../../assets/field-guide/ashwagandha-flower.jpg'),
    description: 'アシュワガンダの花の近景。花の内側が見えています。',
    credit: {
      author: 'Nicola van Berkel',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/30850733' },
      license: ccBySa4,
    },
  },
  amlaFruit: {
    source: require('../../assets/field-guide/amla-fruit.jpg'),
    description: '小さな葉が並ぶ枝についた、緑色のアムラの果実。',
    credit: {
      author: 'Dinesh Valke',
      original: { label: '写真の原本', url: 'https://www.flickr.com/photos/dinesh_valke/4938449876/' },
      license: ccBySa2,
    },
  },
  amlaHarvest: {
    source: require('../../assets/field-guide/amla-harvest.jpg'),
    description: '手のひらに集めたアムラの果実。淡い緑の表面に筋が走っています。',
    credit: {
      author: 'rajesh rocky',
      original: { label: '写真の原本', url: 'https://www.inaturalist.org/photos/718031117' },
      license: ccBy4,
    },
  },
  supplementCapsules: {
    source: require('../../assets/field-guide/supplement-capsules.jpg'),
    description: 'スプーンのウコン粉末と、その隣に並ぶカプセル。食品の粉とカプセルの形を見比べます。',
    credit: {
      author: 'Formulate Health',
      original: { label: '写真の原本', url: 'https://www.flickr.com/photos/formulatehealth/50191697691/' },
      license: ccBy2,
    },
  },
} satisfies Record<string, GuidePhoto>;
