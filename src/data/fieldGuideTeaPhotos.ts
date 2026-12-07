import type { GuidePhoto } from './fieldGuide';
import { cc0, ccBy2, ccBySa3, ccBySa4 } from './fieldGuideReferences';

const ccBy2Kr = { label: 'CC BY 2.0 KR', url: 'https://creativecommons.org/licenses/by/2.0/kr/' } as const;

export const fieldGuideTeaPhotos = {
  teaPlant: {
    source: require('../../assets/field-guide/tea-plant-bud.jpg'),
    description: 'チャノキの新芽。黄緑色の若い葉が上を向いて開きかけている',
    credit: {
      author: 'Mandeep Singh',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Tea_Bud.jpg' },
      license: ccBySa3,
    },
  },
  sencha: {
    source: require('../../assets/field-guide/sencha-dry-leaf.jpg'),
    description: '深蒸し煎茶の乾いた茶葉。細い葉に、小さく砕けた葉が混ざっている',
    credit: {
      author: 'Difference engine',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:2017_Kagoshima_sencha.jpg' },
      license: ccBySa4,
    },
  },
  hojicha: {
    source: require('../../assets/field-guide/hojicha-roasted-leaf.jpg'),
    description: '焙じたほうじ茶の茶葉。赤茶色の葉と茎のかけらが重なる',
    credit: {
      author: 'FCartegnie',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Houjicha.jpg' },
      license: ccBySa3,
    },
  },
  genmaicha: {
    source: require('../../assets/field-guide/genmaicha-leaves-and-cup.jpg'),
    description: '炒った米と茶葉を合わせた玄米茶の材料の皿と、淹れたお茶のカップ',
    credit: {
      author: 'Matt Gibson',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Genmaicha_tea_brewed_and_unbrewed.jpg' },
      license: ccBySa3,
    },
  },
  matcha: {
    source: require('../../assets/field-guide/matcha-powder-scoop.jpg'),
    description: 'さじに盛った細かい緑色の抹茶',
    credit: {
      author: 'Evanhoever',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Matcha_Scoop.jpg' },
      license: ccBySa4,
    },
  },
  matchaMill: {
    source: require('../../assets/field-guide/matcha-granite-mill.jpg'),
    description: '宇治で撮影した、碾茶を石臼で挽いて抹茶にするところ',
    credit: {
      author: 'Derjochenmeyer',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Matcha_stone_mill_grinding_tencha_into_powder.jpg' },
      license: ccBySa4,
    },
  },
  matchaBowl: {
    source: require('../../assets/field-guide/matcha-whisked-bowl.jpg'),
    description: '黒い茶碗に点てた抹茶。緑色の表面に細かな泡がある',
    credit: {
      author: 'rumpleteaser',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Matcha_(5026245674).jpg' },
      license: ccBy2,
    },
  },
  oolong: {
    source: require('../../assets/field-guide/oolong-rolled-leaf.jpg'),
    description: '白い皿に置いた烏龍茶の茶葉。小さく巻いた葉が並ぶ',
    credit: {
      author: 'Suguri F（すぐり）',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Oolong_tea_leaf.jpg' },
      license: ccBySa3,
    },
  },
  barley: {
    source: require('../../assets/field-guide/mugicha-roasted-barley.jpg'),
    description: '日本の麦茶に使う、色の濃い焙煎大麦の粒',
    credit: {
      author: 'WolfgangMichel',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Japanese-Barley_tea-Mugicha.jpg' },
      license: cc0,
    },
  },
  buckwheat: {
    source: require('../../assets/field-guide/buckwheat-tea-cup.jpg'),
    description: '黄金色のそば茶を入れたカップとガラスのポット',
    credit: {
      author: 'whdtns',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Memil-cha_(buckwheat_tea).jpg' },
      license: ccBy2Kr,
    },
  },
  rooibos: {
    source: require('../../assets/field-guide/rooibos-dry-stems.jpg'),
    description: '茶色に仕上がったルイボス。細く刻まれた葉や茎が集まっている',
    credit: {
      author: 'André Helbig（soultea.de）',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Rooibos_geschnitten.jpg' },
      license: ccBySa3,
    },
  },
  roselle: {
    source: require('../../assets/field-guide/roselle-calyces.jpg'),
    description: 'ローゼルの果実を包む、赤く肉厚になった萼の実物',
    credit: {
      author: 'Salil Kumar Mukherjee',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Roselle_(Hibiscus_sabdariffa)_fruits.jpg' },
      license: ccBySa4,
    },
  },
  hibiscusTea: {
    source: require('../../assets/field-guide/hibiscus-infusion-cup.jpg'),
    description: 'カップに注いだ赤いハイビスカスティー',
    credit: {
      author: 'Emna Mizouni',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Hibiscus_tea.jpg' },
      license: ccBySa4,
    },
  },
  peppermint: {
    source: require('../../assets/field-guide/peppermint-flowers-leaves.jpg'),
    description: 'セイヨウハッカの株。向かい合う葉と穂状の花が見える',
    credit: {
      author: 'Sten Porse',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Mentha-piperita.JPG' },
      license: ccBySa3,
    },
  },
  blackTea: {
    source: require('../../assets/field-guide/kerala-black-tea-cup.jpg'),
    description: 'インド・ケーララで撮影した、ガラスのカップに注いだ紅茶',
    credit: {
      author: 'Ranjithsiji',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Black_Tea_from_Kerala_IMG_20200924_201237.jpg' },
      license: ccBySa4,
    },
  },
  senchaBrew: {
    source: require('../../assets/field-guide/sencha-kagoshima-brewed.jpg'),
    description: '鹿児島の深蒸し煎茶を淹れた一例。緑がかった茶液が見える',
    credit: {
      author: 'Difference engine',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:2017_Kagoshima_sencha_-_second_infusion.jpg' },
      license: ccBySa4,
    },
  },
} satisfies Record<string, GuidePhoto>;
