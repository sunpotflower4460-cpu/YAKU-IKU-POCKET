import type { GuidePhoto } from './fieldGuide';
import { cc0, ccBy2, ccBy4, ccBySa3, ccBySa4 } from './fieldGuideReferences';

const ccBy3 = { label: "CC BY 3.0", url: "https://creativecommons.org/licenses/by/3.0/" } as const;
const ccBySa2Kr = { label: "CC BY-SA 2.0 KR", url: "https://creativecommons.org/licenses/by-sa/2.0/kr/" } as const;

export const fieldGuideExpansionPhotos = {
  bellflower: {
    source: require('../../assets/field-guide/kikyo-flower.jpg'),
    description: "青紫色に開いたキキョウと、角のあるつぼみが並ぶ",
    credit: {
      author: "Rhododendrites",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Balloon_flowers_(71604).jpg" },
      license: ccBySa4,
    },
  },
  peony: {
    source: require('../../assets/field-guide/medicinal-peony.jpg'),
    description: "濃い桃色のシャクヤクの花。花弁と黄色の雄しべが見える",
    credit: {
      author: "Ulf Eliasson",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Lactiflora1b.UME.jpg" },
      license: ccBySa3,
    },
  },
  angelica: {
    source: require('../../assets/field-guide/japanese-angelica.jpg'),
    description: "トウキの白い小花が、長い柄でいくつもの集まりをつくる",
    credit: {
      author: "掬茶",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Flower_of_Angelica_acutiloba_photographed_at_the_vicinity_of_Soya_Ravine.jpg" },
      license: ccBySa4,
    },
  },
  ginseng: {
    source: require('../../assets/field-guide/ginseng-fruit.jpg'),
    description: "葉の上に赤い実が集まったオタネニンジンの株",
    credit: {
      author: "Steffen Bauer ( www.saatpilot.de )",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Panax_ginseng_(Korean_ginseng),_fruiting_plants_with_red_berry_clusters_in_a_forest_(SaatPilot).jpg" },
      license: ccBy4,
    },
  },
  ginsengRoot: {
    source: require('../../assets/field-guide/ginseng-root.jpg'),
    description: "細い枝根が残るオタネニンジンの根",
    credit: {
      author: "국립국어원",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Insam_(ginseng).jpg" },
      license: ccBySa2Kr,
    },
  },
  coptis: {
    source: require('../../assets/field-guide/coptis-flower.jpg'),
    description: "セリバオウレンの細い茎に白い花がついている",
    credit: {
      author: "KENPEI",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Coptis_japonica_var_dissecta1.jpg" },
      license: ccBy3,
    },
  },
  skullcap: {
    source: require('../../assets/field-guide/baikal-skullcap.jpg'),
    description: "コガネバナの葉の上に青紫色の花が並ぶ",
    credit: {
      author: "Doronenko",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Scutellaria_baicalensis_flowers.jpg" },
      license: ccBy3,
    },
  },
  atractylodes: {
    source: require('../../assets/field-guide/okera-flower.jpg'),
    description: "オケラの白い頭花と、その周りに広がる細く裂けた苞",
    credit: {
      author: "Qwert1234",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:%E3%82%AA%E3%82%B1%E3%83%A9_Atractylodes_japonica.JPG" },
      license: ccBySa4,
    },
  },
  wolfberry: {
    source: require('../../assets/field-guide/wolfberry-on-branch.jpg'),
    description: "クコの葉のそばに赤くなった果実が見える",
    credit: {
      author: "Forest and Kim Starr",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Starr-221108-1336-Lycium_chinense-potted_plant_with_fruit-Lowes_Kahului-Maui_(52506986676).jpg" },
      license: ccBy2,
    },
  },
  wolfberryDried: {
    source: require('../../assets/field-guide/wolfberry-dried.jpg'),
    description: "黒い背景に置いた、しわのある乾燥したクコの果実",
    credit: {
      author: "Didier Descouens",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Lycium_chinense_MHNT.jpg" },
      license: ccBySa4,
    },
  },
  adlay: {
    source: require('../../assets/field-guide/adlay-grain.jpg'),
    description: "淡い色をした、穀物のハトムギの粒",
    credit: {
      author: "국립국어원",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Yulmu_(Coix_lacryma-jobi_var._ma-yuen).jpg" },
      license: ccBySa2Kr,
    },
  },
  cassiaSenna: {
    source: require('../../assets/field-guide/sicklepod-flower.jpg'),
    description: "エビスグサの黄色い花と、葉の間に見える細長いさや",
    credit: {
      author: "Jeevan Jose, Kerala, India",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Senna_obtusifolia_with_flower_and_pods.jpg" },
      license: ccBySa4,
    },
  },
  loquat: {
    source: require('../../assets/field-guide/loquat-cut-fruit.jpg'),
    description: "ビワの果実と断面。橙色の果肉の中に種が見える",
    credit: {
      author: "Ivar Leidus",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Loquat_-_whole_and_cross_section.jpg" },
      license: ccBySa4,
    },
  },
  loquatTree: {
    source: require('../../assets/field-guide/loquat-on-branch.jpg'),
    description: "枝に黄色い果実をつけるビワ。大きな葉の縁にぎざぎざが見える",
    credit: {
      author: "Lindolfo Souto",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/387367829" },
      license: ccBy4,
    },
  },
  bupleurum: {
    source: require('../../assets/field-guide/mishima-saiko.jpg'),
    description: "ミシマサイコの細い柄の先に集まった黄色い小花",
    credit: {
      author: "Patrick Hacker",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/606687922" },
      license: ccBy4,
    },
  },
  bacopa: {
    source: require('../../assets/field-guide/bacopa-flower.jpg'),
    description: "バコパの白い花と肉厚な葉",
    credit: {
      author: "Douglas Goldman",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/592597313" },
      license: ccBySa4,
    },
  },
  gotuKola: {
    source: require('../../assets/field-guide/gotu-kola-leaves.jpg'),
    description: "ツボクサの丸みのある葉と、縁に連なる小さな波形",
    credit: {
      author: "Matt Berger",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/591064867" },
      license: ccBy4,
    },
  },
  shatavari: {
    source: require('../../assets/field-guide/shatavari-flowers.jpg'),
    description: "シャターヴァリーの細い緑の枝に並ぶ白っぽい花",
    credit: {
      author: "Shikha Sreenivas",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/681352042" },
      license: ccBy4,
    },
  },
  neem: {
    source: require('../../assets/field-guide/neem-fruit.jpg'),
    description: "ニームの小葉の間に集まる、黄緑色の果実",
    credit: {
      author: "Gonzalo Zepeda Martínez",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/322796983" },
      license: ccBySa4,
    },
  },
  haritaki: {
    source: require('../../assets/field-guide/haritaki-dried.jpg'),
    description: "ハリタキーの乾燥果実。褐色の表面に縦の筋が見える",
    credit: {
      author: "Salil Kumar Mukherjee",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Haritaki_(Terminalia_chebula)_fruits.jpg" },
      license: ccBySa4,
    },
  },
  blackPepper: {
    source: require('../../assets/field-guide/black-peppercorns.jpg'),
    description: "表面にしわがある黒こしょうの粒",
    credit: {
      author: "Bunchofgrapes",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Dried_Peppercorns.jpg" },
      license: ccBySa3,
    },
  },
  pepperVine: {
    source: require('../../assets/field-guide/pepper-vine.jpg'),
    description: "コショウのつるの葉と、緑色の粒がつく長い穂",
    credit: {
      author: "Klaus Wehrlin",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/65746891" },
      license: cc0,
    },
  },
  fennel: {
    source: require('../../assets/field-guide/fennel-fruit.jpg'),
    description: "フェンネルシードと呼ばれる乾燥果実を寄せた写真",
    credit: {
      author: "Holly Cheng",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Fennel_seed.jpg" },
      license: ccBySa3,
    },
  },
  saffron: {
    source: require('../../assets/field-guide/saffron-stigmas.jpg'),
    description: "乾燥したサフランの赤く細い柱頭",
    credit: {
      author: "Shaharbano",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Saffron_-_premium_spice.jpg" },
      license: ccBy4,
    },
  },
  saffronFlower: {
    source: require('../../assets/field-guide/saffron-bloom.jpg'),
    description: "サフランの紫の花。中央に雌しべの赤い先端が見える",
    credit: {
      author: "Julia Henning",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/745860044" },
      license: ccBy4,
    },
  },
  starAnise: {
    source: require('../../assets/field-guide/star-anise-fruit.jpg'),
    description: "星形に並ぶ乾いた八角の果実と種子",
    credit: {
      author: "Sanjay Acharya",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Dried_Star_Anise_Fruit_Seeds.jpg" },
      license: ccBySa4,
    },
  },
  mustard: {
    source: require('../../assets/field-guide/brown-mustard-flowers.jpg'),
    description: "カラシナの茎の先に集まる黄色い花",
    credit: {
      author: "Krish Dulal",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Brassica_juncea_flower_15_(2x3).jpg" },
      license: ccBySa3,
    },
  },
  bayLaurel: {
    source: require('../../assets/field-guide/bay-laurel-leaves.jpg'),
    description: "ゲッケイジュの枝と、中央に筋が通る細長い葉",
    credit: {
      author: "Gianni Del Bufalo bygdb",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/682731146" },
      license: ccBy4,
    },
  },
  herbalTea: {
    source: require('../../assets/field-guide/camomile-tea-cup.jpg'),
    description: "ティーセットに添えられたカモミールのお茶",
    credit: {
      author: "Payton Walton",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Camomile_tea,_High_Tea_at_the_Savoy_Hotel.jpg" },
      license: ccBySa4,
    },
  },
  blackTea: {
    source: require('../../assets/field-guide/black-tea-cup.jpg'),
    description: "カップに注いだ赤褐色の紅茶",
    credit: {
      author: "AntanO",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Cup_of_black_tea.JPG" },
      license: ccBySa4,
    },
  },
  meal: {
    source: require('../../assets/field-guide/japanese-breakfast-table.jpg'),
    description: "ごはん、焼き魚、卵料理などが並ぶ朝食",
    credit: {
      author: "MichaelMaggs",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:Breakfast_at_Tamahan_Ryokan,_Kyoto.jpg" },
      license: ccBySa3,
    },
  },
  johnsWort: {
    source: require('../../assets/field-guide/st-johns-wort-flower.jpg'),
    description: "セイヨウオトギリソウの黄色い花とつぼみ",
    credit: {
      author: "Ivan Wiljanen",
      original: { label: '写真の原本', url: "https://www.inaturalist.org/photos/137549575" },
      license: ccBy4,
    },
  },
  supplementLabel: {
    source: require('../../assets/field-guide/dietary-supplement-label.jpg'),
    description: "米国で流通していたビタミンBの栄養補助食品の容器と錠剤",
    credit: {
      author: "Ragesoss",
      original: { label: '写真の原本', url: "https://commons.wikimedia.org/wiki/File:B_vitamin_supplement_tablets.jpg" },
      license: ccBySa3,
    },
  },
} satisfies Record<string, GuidePhoto>;
