import type { GuidePhoto } from './fieldGuide';
import { cc0, ccBy2, ccBy4, ccBySa3, ccBySa4 } from './fieldGuideReferences';

const ccBy3 = { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' } as const;
const ccBy3Us = { label: 'CC BY 3.0 US', url: 'https://creativecommons.org/licenses/by/3.0/us/' } as const;
const ccBySa2 = { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' } as const;
const ccBySa2Fr = { label: 'CC BY-SA 2.0 FR', url: 'https://creativecommons.org/licenses/by-sa/2.0/fr/' } as const;

export const fieldGuideStudyPhotos = {
  birdseye: {
    source: require('../../assets/field-guide/veronica-persica-flower.jpg'),
    description: 'オオイヌノフグリの鮮やかな青い花。中心と葉の縁が見える。',
    credit: {
      author: 'Robert Flogaus-Faust',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Veronica_persica_4_RF.jpg' },
      license: ccBy4,
    },
  },
  chickweed: {
    source: require('../../assets/field-guide/chickweed-white-flowers.jpg'),
    description: 'コハコベの小さな白い花と、茎をはさんで向かい合う緑の葉。',
    credit: {
      author: 'Robert Flogaus-Faust',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Stellaria_media_3_RF.jpg' },
      license: ccBy4,
    },
  },
  vetch: {
    source: require('../../assets/field-guide/narrow-leaf-vetch-flowers.jpg'),
    description: 'カラスノエンドウの紅紫色の花と、細かく分かれた葉。',
    credit: {
      author: 'Krzysztof Golik',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Vicia_sativa_subsp._nigra_in_Aveyron.jpg' },
      license: ccBySa4,
    },
  },
  kihada: {
    source: require('../../assets/field-guide/kihada-compound-leaves.jpg'),
    description: '植物園で撮影されたキハダ。枝には小葉が並ぶ大きな葉がつく。',
    credit: {
      author: 'A. Barra',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Phellodendron_amurense.jpg' },
      license: ccBy3,
    },
  },
  magnolia: {
    source: require('../../assets/field-guide/magnolia-obovata-bloom.jpg'),
    description: '神代植物公園のホオノキ。白い花のまわりに、大きな葉が広がる。',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Magnolia_obovata_10.JPG' },
      license: ccBySa3,
    },
  },
  jujube: {
    source: require('../../assets/field-guide/jujube-fruits.jpg'),
    description: '卓上に置かれたナツメの果実。色や表面のしわに違いがある。',
    credit: {
      author: 'Jacqueline Gabardy',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Jujube_fruit.jpg' },
      license: ccBySa4,
    },
  },
  winterMelon: {
    source: require('../../assets/field-guide/winter-melon-fruit-and-cut.jpg'),
    description: '冬瓜の株と実、黄色い花、切った断面の三つの実写。',
    credit: {
      author: 'Akshay.paramatmuni1987（左）、মৌচুমী（右下）、Zhangzhugang（右上）、RoRo（組版）',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Benincasa_hispida_compose.jpg' },
      license: ccBySa3,
    },
  },
  shiitake: {
    source: require('../../assets/field-guide/dried-shiitake-caps.jpg'),
    description: '乾燥したしいたけの傘と軸。濃淡の異なる茶色の傘が並ぶ。',
    credit: {
      author: 'François Nguyen',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Dried_shiitake_mushrooms.jpg' },
      license: ccBy2,
    },
  },
  caraway: {
    source: require('../../assets/field-guide/caraway-dried-fruit.jpg'),
    description: 'キャラウェイの乾いた果実。縦に筋があり、弓なりの粒が見える。',
    credit: {
      author: 'Slick',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:K%C3%BCmmel_2012-07-08-9523.jpg' },
      license: cc0,
    },
  },
  nutmegFresh: {
    source: require('../../assets/field-guide/nutmeg-open-fruit.jpg'),
    description: 'ニクズクの果実を割ったところ。淡い果肉と中心の赤い仮種皮が見える。',
    credit: {
      author: 'Slashme',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Nutmeg_fruit_seed_and_aril.jpg' },
      license: ccBySa4,
    },
  },
  maceSpice: {
    source: require('../../assets/field-guide/nutmeg-red-aril.jpg'),
    description: 'ニクズクの種子を覆う赤い部分。網のような筋が表面を走る。',
    credit: {
      author: 'AntanO',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Nutmeg_mace.JPG' },
      license: ccBySa4,
    },
  },
  allspice: {
    source: require('../../assets/field-guide/dried-allspice-berries.jpg'),
    description: '皿に盛られたオールスパイスの乾燥果実。丸みと表面の凹凸が見える。',
    credit: {
      author: 'Jonathunder',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:AllspiceBowl.JPG' },
      license: ccBySa3,
    },
  },
  gyokuro: {
    source: require('../../assets/field-guide/gyokuro-leaves.jpg'),
    description: '白い背景に広げた、細長く濃い緑色の玉露の茶葉。',
    credit: {
      author: 'Rama',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Gyokuro_img_0067.jpg' },
      license: ccBySa2Fr,
    },
  },
  jasmineTea: {
    source: require('../../assets/field-guide/jasmine-loose-leaves.jpg'),
    description: 'ジャスミン茶の茶葉を拡大した写真。細長くねじれた乾いた葉。',
    credit: {
      author: 'Hayden Soloviev',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Loose_Jasmine_Tea_Leaves.jpg' },
      license: ccBy4,
    },
  },
  jasmineFlower: {
    source: require('../../assets/field-guide/jasminum-sambac-flower.jpg'),
    description: 'マツリカの白い花。重なった花びらの広がりが見える。',
    credit: {
      author: 'Jun\'s World',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Jasminum_sambac.jpg' },
      license: ccBy2,
    },
  },
  basil: {
    source: require('../../assets/field-guide/sweet-basil-leaves.jpg'),
    description: '広げたスイートバジルの葉。先がとがり、表面につやがある。',
    credit: {
      author: 'Paul Goyette',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Basil_leaves.jpg' },
      license: ccBySa2,
    },
  },
  rosemary: {
    source: require('../../assets/field-guide/rosemary-leaves-and-flower.jpg'),
    description: 'ローズマリーの細長い葉と、枝の側につく淡い色の花。',
    credit: {
      author: 'Forest and Kim Starr',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Starr-070402-6275-Rosmarinus_officinalis-leaves_and_flowers-Lanai_City-Lanai_(24590634890).jpg' },
      license: ccBy3Us,
    },
  },
  thyme: {
    source: require('../../assets/field-guide/common-thyme-sprigs.jpg'),
    description: 'コモンタイムの細い枝と、枝に並ぶ小さな葉。',
    credit: {
      author: 'Balles2601',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Thymus_vulgaris_2601.JPG' },
      license: ccBySa4,
    },
  },
  dill: {
    source: require('../../assets/field-guide/dill-feathery-leaves.jpg'),
    description: 'ディルの株。細い糸のように分かれた葉が重なる。',
    credit: {
      author: 'Forest & Kim Starr',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Starr_070906-8839_Anethum_graveolens.jpg' },
      license: ccBy3,
    },
  },
  dillFlower: {
    source: require('../../assets/field-guide/dill-flower-umbel.jpg'),
    description: '柄の先に小さな花が放射状に広がるディル。',
    credit: {
      author: 'Tepeyac',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Anethum_graveolens_02.jpg' },
      license: ccBySa3,
    },
  },
  lemonBalm: {
    source: require('../../assets/field-guide/lemon-balm-leaves.jpg'),
    description: 'レモンバームの葉。丸みを帯びた縁のぎざぎざが見える。',
    credit: {
      author: 'David J. Stang',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Melissa_officinalis_7zz.jpg' },
      license: ccBySa4,
    },
  },
  oregano: {
    source: require('../../assets/field-guide/oregano-young-leaves.jpg'),
    description: '育苗中のオレガノの株。茎の両側に小さな葉が並ぶ。',
    credit: {
      author: 'Tremello',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Origanum_vulgare_young_plant_4.JPG' },
      license: ccBySa3,
    },
  },
  sage: {
    source: require('../../assets/field-guide/common-sage-potted.jpg'),
    description: '鉢に育つコモンセージ。幅のある灰緑の葉が茎に並ぶ。',
    credit: {
      author: 'Kolforn',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:-2019-08-05_Sage_(Salvia_officinalis)_plant_in_a_pot,_Trimingham.JPG' },
      license: ccBySa4,
    },
  },
} satisfies Record<string, GuidePhoto>;
