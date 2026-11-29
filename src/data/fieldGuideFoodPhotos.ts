import type { GuidePhoto, GuideSource } from './fieldGuide';
import { cc0, ccBy2, ccBySa3, ccBySa4, publicDomain } from './fieldGuideReferences';

const maffPhotoTerms: GuideSource = { label: '農林水産省の利用条件', url: 'https://www.maff.go.jp/j/use/link.html' };

export const fieldGuideFoodPhotos = {
  shisoLeaves: {
    source: require('../../assets/field-guide/shiso.jpg'),
    description: '縁にギザギザがある青じその緑の葉',
    credit: {
      author: 'ChrisRuvolo',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Shiso_detail.jpg' },
      license: { label: 'CC BY-SA 2.5', url: 'https://creativecommons.org/licenses/by-sa/2.5/' },
    },
  },
  myogaBud: {
    source: require('../../assets/field-guide/myoga-flower-bud.jpg'),
    description: '花みょうがの実物（材料写真）',
    credit: {
      author: 'Mariko GODA（Avenafatua）',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Mioga.jpg' },
      license: { label: 'CC BY-SA 2.5', url: 'https://creativecommons.org/licenses/by-sa/2.5/' },
    },
  },
  mugwortLeaves: {
    source: require('../../assets/field-guide/mugwort.jpg'),
    description: '羽状に切れ込んだ葉が重なるヨモギ',
    credit: {
      author: 'Sphl',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Yomogi.jpg' },
      license: ccBySa3,
    },
  },
  kusamochi: {
    source: require('../../assets/field-guide/yomogi-kusamochi.jpg'),
    description: 'よもぎを加えた草餅。緑色の生地が見える。',
    credit: {
      author: 'Ocdp',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Yomogi-dango_001.jpg' },
      license: cc0,
    },
  },
  kuzuMochi: {
    source: require('../../assets/field-guide/kuzu-mochi.jpg'),
    description: '奈良で撮影された、きな粉を添えた葛餅',
    credit: {
      author: '663highland',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:140614_Yagyu_Iris_Garden_Nara_Japan07s.jpg' },
      license: { label: 'CC BY 2.5', url: 'https://creativecommons.org/licenses/by/2.5/' },
    },
  },
  kantoKuzumochi: {
    source: require('../../assets/field-guide/kanto-kuzumochi.jpg'),
    description: 'きな粉を添えた関東の久寿餅（船橋屋）',
    credit: {
      author: 'カイロス',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Funabashiya_Kuzumochi.jpg' },
      license: publicDomain,
    },
  },
  lotusRootKinpira: {
    source: require('../../assets/field-guide/lotus-root-kinpira.jpg'),
    description: '茨城県のれんこんのきんぴら。レンコンを棒状に切った作例。',
    credit: {
      author: '農林水産省「うちの郷土料理」',
      original: { label: '掲載元の写真', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/renkonnokinpira_ibaraki.html' },
      license: maffPhotoTerms,
    },
  },
  yuzuDaikon: {
    source: require('../../assets/field-guide/yuzu-daikon.jpg'),
    description: '茨城県の柚子大根。大根にユズの皮と昆布を合わせた作例。',
    credit: {
      author: '農林水産省「うちの郷土料理」',
      original: { label: '掲載元の写真', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/yuzudaikon_ibaraki.html' },
      license: maffPhotoTerms,
    },
  },
  mitsubaLeaves: {
    source: require('../../assets/field-guide/mitsuba-leaves.jpg'),
    description: 'ミツバの葉（材料になる植物の写真）',
    credit: {
      author: 'Mbc',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Mitsuba.jpg' },
      license: ccBySa3,
    },
  },
  furofukiDaikon: {
    source: require('../../assets/field-guide/furofuki-daikon.jpg'),
    description: '柔らかく煮た大根に、ユズ味噌をのせたふろふき大根',
    credit: {
      author: 'サフィル',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:SimmeredRadishWithYuzuMizo_FurofukiDaikon.jpg' },
      license: ccBySa4,
    },
  },
  yudofu: {
    source: require('../../assets/field-guide/yudofu.jpg'),
    description: '土鍋の中で温めた湯豆腐',
    credit: {
      author: 'cobacco（hiro kobashi）',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Yud%C5%8Dfu_001.jpg' },
      license: ccBy2,
    },
  },
} satisfies Record<string, GuidePhoto>;
