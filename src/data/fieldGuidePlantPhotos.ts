import type { GuidePhoto, GuideSource } from './fieldGuide';
import { ccBySa3, ccBySa4 } from './fieldGuideReferences';

const ccBy2: GuideSource = { label: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' };
const ccBySa2: GuideSource = { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' };

export const fieldGuidePlantPhotos = {
  yuzu: {
    source: require('../../assets/field-guide/yuzu.jpg'),
    description: '枝に、黄色く色づいたユズの実がまとまってついている',
    credit: {
      author: 'Sphl',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%E6%9F%9A%E5%AD%90%E3%81%AE%E6%9E%9C%E5%AE%9F.jpg' },
      license: ccBySa3,
    },
  },
  shepherdsPurseFruit: {
    source: require('../../assets/field-guide/shepherds-purse-fruit.jpg'),
    description: 'ナズナの茎に沿って、緑色の平たい三角形の実が並ぶ',
    resizeMode: 'contain',
    credit: {
      author: 'Harry Rose',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Capsella_bursa-pastoris_fruit6_%2814495341917%29.jpg' },
      license: ccBy2,
    },
  },
  woodSorrel: {
    source: require('../../assets/field-guide/wood-sorrel.jpg'),
    description: 'カタバミの黄色い5枚の花びらと、周囲に広がる小葉',
    credit: {
      author: 'あおもりくま (Aomorikuma)',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Oxalis_corniculata_flower_P5191528.jpg' },
      license: ccBySa4,
    },
  },
  woodSorrelLeaf: {
    source: require('../../assets/field-guide/wood-sorrel-leaf.jpg'),
    description: '先にくぼみがあるカタバミの小葉が、3枚ずつ集まっている',
    resizeMode: 'contain',
    credit: {
      author: 'Ganesh Dhamodkar',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Leaves_of_Oxalis_corniculata.jpg' },
      license: ccBySa4,
    },
  },
  whiteClover: {
    source: require('../../assets/field-guide/white-clover.jpg'),
    description: '地面を覆うシロツメクサの葉と、柄の先の白い花の集まり',
    credit: {
      author: 'MurielBendel',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Trifolium_repens_flowers.jpg' },
      license: ccBySa4,
    },
  },
  whiteCloverFlower: {
    source: require('../../assets/field-guide/white-clover-flower.jpg'),
    description: '小さな花が一つの球のように集まるシロツメクサの花序',
    resizeMode: 'contain',
    credit: {
      author: 'Reaperman',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Trifolium_repens_flower.JPG' },
      license: ccBySa3,
    },
  },
  whiteCloverLeaf: {
    source: require('../../assets/field-guide/white-clover-leaf.jpg'),
    description: '白い弧の模様があるシロツメクサの丸みのある小葉',
    resizeMode: 'contain',
    credit: {
      author: 'Macleay Grass Man',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Trifolium_repens_leaf_NC6.jpg' },
      license: ccBy2,
    },
  },
  saxifrage: {
    source: require('../../assets/field-guide/saxifrage.jpg'),
    description: '上に短い3枚、下に長い2枚の花びらがあるユキノシタ',
    credit: {
      author: 'KENPEI',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Saxifraga_stolonifera_flower.jpg' },
      license: ccBySa3,
    },
  },
  saxifrageLeaf: {
    source: require('../../assets/field-guide/saxifrage-leaf.jpg'),
    description: '岩に沿って広がるユキノシタの丸い葉と淡い色の葉脈',
    resizeMode: 'contain',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Saxifraga_stolonifera_%28leaf%29.jpg' },
      license: ccBySa4,
    },
  },
  dayflower: {
    source: require('../../assets/field-guide/dayflower.jpg'),
    description: '草の間に開いたツユクサの青い花と緑の葉',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%E3%83%84%E3%83%A6%E3%82%AF%E3%82%B5_Commelina_communis.JPG' },
      license: ccBySa4,
    },
  },
  dayflowerFlower: {
    source: require('../../assets/field-guide/dayflower-flower.jpg'),
    description: 'ツユクサの花の正面。青い上側の花びらと花の中心が見える',
    resizeMode: 'contain',
    credit: {
      author: 'NotAnonymous',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Commelina-communis.jpg' },
      license: ccBySa3,
    },
  },
  aobana: {
    source: require('../../assets/field-guide/aobana.jpg'),
    description: '青い花をつけた栽培のオオボウシバナ',
    resizeMode: 'contain',
    credit: {
      author: 'Y tambe',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:C_communis_hortensis.JPG' },
      license: ccBySa3,
    },
  },
  lotus: {
    source: require('../../assets/field-guide/lotus.jpg'),
    description: '水面に広がるハスの丸い葉と、開いた淡い桃色の花',
    credit: {
      author: 'Prenn',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Nelumbo_nucifera_01.JPG' },
      license: ccBySa3,
    },
  },
  lotusFruit: {
    source: require('../../assets/field-guide/lotus-fruit.jpg'),
    description: 'ハスの実が埋まった緑色の花托と、横に並べた断面や実',
    resizeMode: 'contain',
    credit: {
      author: 'Shwabb1',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Lotus_fruit_and_seed.jpg' },
      license: ccBySa4,
    },
  },
  lotusRoot: {
    source: require('../../assets/field-guide/lotus-root.jpg'),
    description: '複数の穴が見えるレンコンの断面と輪切り',
    resizeMode: 'contain',
    credit: {
      author: 'FotoosRobin',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Lotus_root.jpg' },
      license: ccBySa2,
    },
  },
  spiderLily: {
    source: require('../../assets/field-guide/spider-lily.jpg'),
    description: '反り返った赤い花びらと長い雄しべが見えるヒガンバナ',
    credit: {
      author: 'Yasunori Koide',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Lycoris_radiata_spiderlily_higanbana_DSCN9312.JPG' },
      license: ccBySa3,
    },
  },
  groundIvy: {
    source: require('../../assets/field-guide/ground-ivy.jpg'),
    description: '淡い紫色のカキドオシの花と、縁に丸いギザギザがある葉',
    credit: {
      author: 'E-190',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Glechoma_hederacea_subsp_grandis_%28200705%29.jpg' },
      license: ccBySa3,
    },
  },
  mitsuba: {
    source: require('../../assets/field-guide/mitsuba.jpg'),
    description: 'ミツバの枝分かれした花茎につく、小さな白い花と緑の葉',
    resizeMode: 'contain',
    credit: {
      author: 'KENPEI',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cryptotaenia_japonica1.jpg' },
      license: ccBySa3,
    },
  },
} satisfies Record<string, GuidePhoto>;
