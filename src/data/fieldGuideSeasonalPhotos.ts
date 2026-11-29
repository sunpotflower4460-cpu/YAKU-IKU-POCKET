import type { GuidePhoto } from './fieldGuide';
import { cc0, ccBy2, ccBy4, ccBySa3, ccBySa4 } from './fieldGuideReferences';

export const fieldGuideSeasonalPhotos = {
  butterburBud: {
    source: require('../../assets/field-guide/butterbur-bud.jpg'),
    description: '枯れ葉の間から出た淡い緑色のフキノトウ',
    credit: {
      author: 'Syced',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%E3%83%95%E3%82%AD%E3%83%8E%E3%83%88%E3%82%A6.jpg' },
      license: cc0,
    },
  },
  butterburLeaves: {
    source: require('../../assets/field-guide/butterbur-leaves.jpg'),
    description: '長い柄の先に大きな葉を広げたフキ',
    resizeMode: 'contain',
    credit: {
      author: 'Joi Ito',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:FukiJI1.jpg' },
      license: ccBy2,
    },
  },
  daffodil: {
    source: require('../../assets/field-guide/daffodil-plant.jpg'),
    description: '白と黄色の花を咲かせたニホンズイセンと、株の細長い葉',
    resizeMode: 'contain',
    credit: {
      author: 'KENPEI',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Narcissus_tazetta_var_chinensis1.jpg' },
      license: ccBySa3,
    },
  },
  chivesFlower: {
    source: require('../../assets/field-guide/garlic-chives-flower.jpg'),
    description: '柄の先に集まるニラの白い花と淡い緑色のつぼみ',
    resizeMode: 'contain',
    credit: {
      author: 'Fukufukurou',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Allium_tuberosum_flowers_and_buds_-_Fukufukurou.jpg' },
      license: ccBySa4,
    },
  },
  chivesLeaves: {
    source: require('../../assets/field-guide/garlic-chives-leaves.jpg'),
    description: '細長い緑の葉が株元からまとまって伸びるニラ',
    credit: {
      author: 'David J. Stang',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Allium_tuberosum_3zz.jpg' },
      license: ccBySa4,
    },
  },
  hydrangea: {
    source: require('../../assets/field-guide/lacecap-hydrangea.jpg'),
    description: 'ガクアジサイの中心に集まる小さな花と、周囲の大きな装飾花',
    resizeMode: 'contain',
    credit: {
      author: 'Reggaeman',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Hydrangea_macrophylla_forma_normalis_01.JPG' },
      license: ccBySa3,
    },
  },
  lilyturf: {
    source: require('../../assets/field-guide/lilyturf.jpg'),
    description: '細長い葉を広げ、紫色の花茎を伸ばすヤブラン',
    credit: {
      author: 'Syrio',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Liriope_muscari%2C_Institute_for_Nature_Study%2C_Tokyo_02.jpg' },
      license: ccBySa4,
    },
  },
  lilyturfFlower: {
    source: require('../../assets/field-guide/lilyturf-flower.jpg'),
    description: 'ヤブランの花茎を拡大。淡い紫の小花とつぼみが並ぶ。',
    resizeMode: 'contain',
    credit: {
      author: 'M108t',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Liriope_muscari_flower_in_Izena_Island%2C_Okinawa.jpg' },
      license: ccBy4,
    },
  },
  nandina: {
    source: require('../../assets/field-guide/nandina.jpg'),
    description: '先のとがった小葉の間に、赤い実を房状につけたナンテン',
    credit: {
      author: '小石川人晃',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Fruit_of_Nandina_domestica.jpg' },
      license: ccBySa4,
    },
  },
  nandinaFruit: {
    source: require('../../assets/field-guide/nandina-fruit.jpg'),
    description: 'ナンテンの枝先にまとまってつく丸い赤い実',
    resizeMode: 'contain',
    credit: {
      author: 'rok1966',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Nandina_domestica_-fruits_01.jpg' },
      license: { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' },
    },
  },
  foxtail: {
    source: require('../../assets/field-guide/green-foxtail.jpg'),
    description: '細長い緑の穂と、その外側に伸びるエノコログサの剛毛',
    resizeMode: 'contain',
    credit: {
      author: 'Krzysztof Ziarnek, Kenraiz',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Setaria_viridis_kz03.jpg' },
      license: ccBySa4,
    },
  },
  foxtailHabitat: {
    source: require('../../assets/field-guide/green-foxtail-habitat.jpg'),
    description: '根元から細い葉や茎を広げる、エノコログサの株全体',
    resizeMode: 'contain',
    credit: {
      author: 'Rasbak',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Groene_naaldaar_plant_%28Setaria_viridis%29.jpg' },
      license: ccBySa3,
    },
  },
  knotweed: {
    source: require('../../assets/field-guide/bristly-knotweed.jpg'),
    description: 'イヌタデの赤い小さな花が細長い穂に密に並ぶ',
    credit: {
      author: 'Dalgial',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Polygonum_longisetum_4.JPG' },
      license: ccBySa3,
    },
  },
  knotweedHabitat: {
    source: require('../../assets/field-guide/bristly-knotweed-habitat.jpg'),
    description: '小さな赤い穂を何本も伸ばすイヌタデの群れ',
    credit: {
      author: '小石川人晃',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Persicaria_longiseta_in_Hitachiota%2C_Ibaraki%2C_Japan.jpg' },
      license: ccBySa4,
    },
  },
  violet: {
    source: require('../../assets/field-guide/japanese-violet.jpg'),
    description: '道ばたに並んで咲くスミレ。紫色の花と細長い葉が見える。',
    credit: {
      author: 'Keisotyo',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Viola_mandshurica_roadside.JPG' },
      license: ccBySa3,
    },
  },
  milkVetch: {
    source: require('../../assets/field-guide/milk-vetch.jpg'),
    description: '長い柄の先に紅紫色の小花がまとまるレンゲソウ',
    credit: {
      author: 'Miya',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Astragalus_sinicus_ja_Renge01.jpg' },
      license: ccBySa3,
    },
  },
  milkVetchField: {
    source: require('../../assets/field-guide/milk-vetch-field.jpg'),
    description: '一面にレンゲソウが咲いて畑の地表が花で覆われている様子',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Field_of_Astragalus_sinicus.jpg' },
      license: ccBySa4,
    },
  },
} satisfies Record<string, GuidePhoto>;
