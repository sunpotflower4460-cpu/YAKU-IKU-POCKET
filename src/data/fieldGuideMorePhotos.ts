import type { GuidePhoto, GuideSource } from './fieldGuide';
import { ccBySa3, ccBySa4 } from './fieldGuideReferences';

const maffTerms: GuideSource = { label: '農林水産省の利用条件', url: 'https://www.maff.go.jp/j/use/link.html' };

export const fieldGuideMorePhotos = {
  sasanqua: {
    source: require('../../assets/field-guide/sasanqua.jpg'),
    description: '白い花が開いたサザンカ。株には緑の葉も残っている',
    credit: {
      author: 'そらみみ',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Flowers_of_Camellia_sasanqua_20171106.jpg' },
      license: ccBySa4,
    },
  },
  farfugium: {
    source: require('../../assets/field-guide/farfugium.jpg'),
    description: 'ツワブキの黄色い花。いくつもの花のまとまりが並んでいる',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Farfugium_japonicum_%28flower%29.jpg' },
      license: ccBySa4,
    },
  },
  gardeniaFruit: {
    source: require('../../assets/field-guide/gardenia-fruit.jpg'),
    description: 'クチナシの枝に色づいた実。実の先には細長い萼の裂片が残る',
    credit: {
      author: 'Naokijp',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Gardenia_jasminoides_fruit_001.jpg' },
      license: ccBySa4,
    },
  },
  gardeniaDouble: {
    source: require('../../assets/field-guide/gardenia-double.jpg'),
    description: '花びらが重なる八重咲きのクチナシ',
    credit: {
      author: 'KENPEI',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Gardenia_jasminoides1.jpg' },
      license: ccBySa3,
    },
  },
  yamabuki: {
    source: require('../../assets/field-guide/yamabuki.jpg'),
    description: '一重咲きのヤマブキ。黄色い花と、縁にぎざぎざのある葉',
    credit: {
      author: 'Sten Porse',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Kerria-japonica.JPG' },
      license: ccBySa3,
    },
  },
  hamanasu: {
    source: require('../../assets/field-guide/hamanasu.jpg'),
    description: '大阪府堺市の浜寺公園で撮影されたハマナスの花',
    credit: {
      author: 'Midori',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Rosa_rugosa_Hamadera_Park.JPG' },
      license: ccBySa3,
    },
  },
  mizubasho: {
    source: require('../../assets/field-guide/mizubasho.jpg'),
    resizeMode: 'contain',
    description: '銚子ヶ峰の笠場湿原で撮影されたミズバショウ。白い仏炎苞の内側に緑色の花の集まりが見える',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Lysichiton_camtschatcense_in_Mount_Choshi.jpg' },
      license: ccBySa3,
    },
  },
  sansho: {
    source: require('../../assets/field-guide/sansho.jpg'),
    resizeMode: 'contain',
    description: 'サンショウの枝。複数の小葉からできた葉と、まとまってついた実',
    credit: {
      author: 'Didier Descouens',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Zanthoxylum_piperitum.jpg' },
      license: ccBySa4,
    },
  },
  chestnutRice: {
    source: require('../../assets/field-guide/kuri-gohan.jpg'),
    description: '農林水産省が京都府の郷土料理として紹介する栗ごはん',
    credit: {
      author: '農林水産省「うちの郷土料理」',
      original: { label: '掲載元の写真', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/kurigohan_kyoto.html' },
      license: maffTerms,
    },
  },
  seriYogoshi: {
    source: require('../../assets/field-guide/seri-yogoshi.jpg'),
    description: '農林水産省「うちの郷土料理」に掲載された宮崎県のせりのよごし',
    credit: {
      author: '農林水産省「うちの郷土料理」／画像提供 JA宮崎県女性組織協議会',
      original: { label: '掲載元の写真', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/serino_yogoshi_miyazaki.html' },
      license: maffTerms,
    },
  },
  chomeiji: {
    source: require('../../assets/field-guide/sakura-mochi-chomeiji.jpg'),
    description: '東京・向島の長命寺桜もち。薄い皮で包んだ桜もちと桜の葉、湯のみ',
    credit: {
      author: 'Fred Cherrygarden',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Chomeiji_Sakuramochi.jpg' },
      license: ccBySa4,
    },
  },
  domyoji: {
    source: require('../../assets/field-guide/sakura-mochi-domyoji.jpg'),
    description: '道明寺の桜餅。もちの表面につぶが見える',
    credit: {
      author: 'Kyu3a',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%E9%81%93%E6%98%8E%E5%AF%BA%E6%A1%9C%E9%A4%85.jpg' },
      license: ccBySa4,
    },
  },
  kurikinton: {
    source: require('../../assets/field-guide/tono-kurikinton.jpg'),
    description: '岐阜県の和菓子、栗の生地を茶巾で絞った栗きんとん',
    credit: {
      author: '農林水産省「うちの郷土料理」',
      original: { label: '掲載元の写真', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/38_17_gifu.html' },
      license: maffTerms,
    },
  },
} satisfies Record<string, GuidePhoto>;
