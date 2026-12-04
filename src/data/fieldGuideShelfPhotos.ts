import type { GuidePhoto } from './fieldGuide';
import { cc0, ccBy2, ccBy4, ccBySa3, ccBySa4, publicDomain } from './fieldGuideReferences';

const ccBy3 = { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' } as const;
const ccBy3Us = { label: 'CC BY 3.0 US', url: 'https://creativecommons.org/licenses/by/3.0/us/' } as const;
const ccBySa1 = { label: 'CC BY-SA 1.0', url: 'https://creativecommons.org/licenses/by-sa/1.0/' } as const;
const ccBySa2 = { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' } as const;

export const fieldGuideShelfPhotos = {
  henbit: {
    source: require('../../assets/field-guide/henbit-flowers.jpg'),
    description: 'ホトケノザの紅紫色の花と、茎を囲む丸い緑の葉。',
    credit: {
      author: 'Krzysztof Ziarnek, Kenraiz',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Lamium_amplexicaule_kz06.jpg' },
      license: ccBySa4,
    },
  },
  deadnettle: {
    source: require('../../assets/field-guide/purple-deadnettle-flowers.jpg'),
    description: 'ヒメオドリコソウの花と、その下に重なる上部の葉。',
    credit: {
      author: 'Ivar Leidus',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Lamium_purpureum_-_Tutermaa.jpg' },
      license: ccBySa4,
    },
  },
  philadelphia: {
    source: require('../../assets/field-guide/philadelphia-fleabane-head.jpg'),
    description: 'ハルジオンの頭花。黄色い中心の周りに細い白い舌状花が並ぶ。',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Erigeron_philadelphicus_(flower).jpg' },
      license: ccBySa4,
    },
  },
  annualFleabane: {
    source: require('../../assets/field-guide/annual-fleabane-head.jpg'),
    description: 'ヒメジョオンの頭花。黄色い中心を白い舌状花が囲む。',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Erigeron_annuus_(flower).jpg' },
      license: ccBySa4,
    },
  },
  ladysTresses: {
    source: require('../../assets/field-guide/ladys-tresses-spiral.jpg'),
    description: '草地のネジバナ。細い花茎を小さな桃色の花がらせん状に巡る。',
    credit: {
      author: 'yamatsu',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Spiranthes_australis_(7254263052).jpg' },
      license: cc0,
    },
  },
  touchMeNot: {
    source: require('../../assets/field-guide/textors-touch-me-not.jpg'),
    description: '葉の下に下がるツリフネソウの紅紫色の花。',
    credit: {
      author: 'Σ64',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Impatiens_textorii_03.jpg' },
      license: ccBy3,
    },
  },
  lithospermum: {
    source: require('../../assets/field-guide/lithospermum-white-flowers.jpg'),
    description: 'ムラサキの枝先に開く小さな白い花。',
    credit: {
      author: 'titanium22 on Flickr',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Lithospermum_erythrorhizon_flower.jpg' },
      license: ccBySa2,
    },
  },
  rehmannia: {
    source: require('../../assets/field-guide/rehmannia-flowers-and-rosette.jpg'),
    description: 'ジオウの株。地面近くに広がる葉の上に筒形の花がつく。',
    credit: {
      author: 'Steffen Bauer ( www.saatpilot.de )',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Rehmannia_glutinosa_(Chinese_foxglove),_chinese_foxglove_with_a_rosette_of_crinkled_leaves_and_nodding,_reddish_tubular_flowers_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  japaneseYam: {
    source: require('../../assets/field-guide/japanese-yam-vine.jpg'),
    description: '細い枝に巻きつくヤマノイモのつると緑の葉。',
    credit: {
      author: 'Magalí Arcodía',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Dioscorea_Japonica.JPG' },
      license: cc0,
    },
  },
  honeysuckle: {
    source: require('../../assets/field-guide/honeysuckle-flowers-and-buds.jpg'),
    description: 'スイカズラの枝に並ぶ、淡い色の花と開く前のつぼみ。',
    credit: {
      author: 'Fukufukurou',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Lonicera_japonica_flowers_and_pink_buds_-_Fukufukurou.jpg' },
      license: ccBySa4,
    },
  },
  bearberry: {
    source: require('../../assets/field-guide/bearberry-fruits-leaves.jpg'),
    description: 'クマコケモモの赤い果実。小さく厚みのある葉が周りに並ぶ。',
    credit: {
      author: 'Jesse Taylor',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Common_bearberry_(%22Kinnikinnick%22,_Arctostaphylos_uva-ursi)_-_fruits_and_leaves.JPG' },
      license: ccBySa3,
    },
  },
  multifloraRose: {
    source: require('../../assets/field-guide/multiflora-rose-fruits.jpg'),
    description: 'ノイバラの赤い果実を並べた標本写真。細い柄と丸い赤い部分が見える。',
    credit: {
      author: 'Stefan.lefnaer',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Rosa_multiflora_sl30.jpg' },
      license: ccBySa4,
    },
  },
  lotusSeeds: {
    source: require('../../assets/field-guide/dried-red-lotus-seeds.jpg'),
    description: '乾燥したハスの種子。小さな丸い粒が並ぶ。',
    credit: {
      author: 'Fumikas Sagisavas',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Dried_red_lotus_seeds.jpg' },
      license: cc0,
    },
  },
  sesame: {
    source: require('../../assets/field-guide/white-sesame-closeup.jpg'),
    description: '白ごまの粒を拡大した写真。淡い色と平たい輪郭が見える。',
    credit: {
      author: 'Sanjay ach',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Sa_white_sesame_seeds.jpg' },
      license: ccBySa3,
    },
  },
  blackSesame: {
    source: require('../../assets/field-guide/black-sesame-closeup.jpg'),
    description: '平たく小さい黒ごまの種子を広げたところ。',
    credit: {
      author: 'পাপৰি বৰা',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Black_sesame_seeds.jpg' },
      license: ccBySa4,
    },
  },
  lilyBulbs: {
    source: require('../../assets/field-guide/edible-lily-bulbs.jpg'),
    description: '売り場に並ぶ食材のゆり根。白い鱗片が重なっている。',
    credit: {
      author: 'Peachyeung316',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Fresh_Lily_Bulb_from_Japan.jpg' },
      license: ccBySa4,
    },
  },
  mung: {
    source: require('../../assets/field-guide/dried-mung-beans.jpg'),
    description: '市場の乾燥緑豆。容器に小さな緑色の粒が盛られている。',
    credit: {
      author: 'David E Mead',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Mung_beans_(dried_marketed).jpg' },
      license: cc0,
    },
  },
  nagaimo: {
    source: require('../../assets/field-guide/chinese-yam-market-segment.jpg'),
    description: '皿に置いたナガイモの一切れ。薄茶の皮と白い断面。',
    credit: {
      author: 'Ish ishwar（撮影）、Ubcule（色調補正）',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Dioscorea_polystachya_(batatas).jpg' },
      license: publicDomain,
    },
  },
  woodEar: {
    source: require('../../assets/field-guide/dried-wood-ear-package.jpg'),
    description: '袋入りの乾燥きくらげ。透明な部分から乾いた黒いひだが見える。',
    credit: {
      author: 'Pieceofmetalwork',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:%E5%BA%B7%E5%8E%BF%E9%BB%91%E6%9C%A8%E8%80%B3.jpg' },
      license: ccBySa4,
    },
  },
  bitterMelon: {
    source: require('../../assets/field-guide/bitter-melon-cut.jpg'),
    description: '縦に切ったゴーヤー。淡い緑の果肉と、種を含む内側が見える。',
    credit: {
      author: 'Vegan Feast Catering',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Momordica_charantia_(Bitter_Melon)_cut_in_half.jpg' },
      license: ccBy2,
    },
  },
  sumac: {
    source: require('../../assets/field-guide/sumac-ground-spice.jpg'),
    description: '白い皿に広げた食用スパイスのスマック。乾燥果実を挽いた濃い赤の粉。',
    credit: {
      author: 'Miansari66',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Sumak_powder.JPG' },
      license: publicDomain,
    },
  },
  nigella: {
    source: require('../../assets/field-guide/nigella-black-seeds.jpg'),
    description: 'ニゲラの種子を並べた写真。黒く、丸みよりも角が目立つ小粒。',
    credit: {
      author: 'Afifa Afrin',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Nigella_Sativa_seed.jpg' },
      license: ccBySa4,
    },
  },
  ajwain: {
    source: require('../../assets/field-guide/ajwain-dried-fruits.jpg'),
    description: 'アジョワンの小さな乾燥果実。薄茶色で粒に細い筋が見える。',
    credit: {
      author: 'Miansari66',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Ajwain.JPG' },
      license: publicDomain,
    },
  },
  blackCardamom: {
    source: require('../../assets/field-guide/large-cardamom-pods.jpg'),
    description: 'ラージカルダモンの乾いた果実。茶色の厚い皮に縦筋がある。',
    credit: {
      author: 'Brian Arthur',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:BlackCardamom.jpg' },
      license: ccBySa3,
    },
  },
  paprika: {
    source: require('../../assets/field-guide/paprika-ground-spice.jpg'),
    description: '赤いパプリカパウダー。白い背景に少量の粉が盛られている。',
    credit: {
      author: 'Henna',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Paprika-spice.jpg' },
      license: ccBySa1,
    },
  },
  bancha: {
    source: require('../../assets/field-guide/yoshino-sun-dried-bancha.jpg'),
    description: '吉野の日干番茶。広がった形の茶葉が褐色に乾いている。',
    credit: {
      author: 'Green（Wikimedia Commonsの著作権表示）',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Bancha_tea_yoshino-nikkan.jpg' },
      license: ccBySa3,
    },
  },
  shizuokaBancha: {
    source: require('../../assets/field-guide/shizuoka-bancha-leaves.jpg'),
    description: '静岡の番茶の茶葉。細い緑色の葉が重なっている。',
    credit: {
      author: 'Difference engine',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Shizuoka_bancha.jpg' },
      license: ccBySa4,
    },
  },
  kukicha: {
    source: require('../../assets/field-guide/kukicha-stems-and-leaves.jpg'),
    description: '茎茶の拡大。淡い色の細い茎と小さな葉が混ざっている。',
    credit: {
      author: 'Difference engine',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Kukicha.jpg' },
      license: ccBySa4,
    },
  },
  deepSencha: {
    source: require('../../assets/field-guide/kakegawa-deep-steamed-tea.jpg'),
    description: '湯のみに淹れた深蒸し掛川茶。明るい黄緑色の水色が見える。',
    credit: {
      author: '掛川市ウェブサイト（観光・CP課）',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Fukamushi_Kakegawa_Cha_201803mid.jpg' },
      license: ccBy4,
    },
  },
  goishi: {
    source: require('../../assets/field-guide/goishi-tea-blocks.jpg'),
    description: '四角く切って乾かした碁石茶。かたまりの側面に茶葉の層が残る。',
    credit: {
      author: 'Asset utilitist',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Goishi-cha_(tea_leaves_block)_01.jpg' },
      license: cc0,
    },
  },
  kabusecha: {
    source: require('../../assets/field-guide/kabusecha-leaves-and-cup.jpg'),
    description: 'かぶせ茶の乾いた茶葉と、一杯に淹れたお茶を並べた写真。',
    credit: {
      author: 'Shizuha',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Green_tea_kabuse-cha.jpg' },
      license: ccBySa3,
    },
  },
  teaCover: {
    source: require('../../assets/field-guide/kabuse-tea-cover-removal.jpg'),
    description: 'かぶせ茶の収穫前、斜面の茶畑で被覆の資材を外す人たち。',
    credit: {
      author: 'Aaron Armstrong',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Kabuse_tea.jpg' },
      license: ccBySa4,
    },
  },
  blackSoybeans: {
    source: require('../../assets/field-guide/roasted-black-soybeans-for-tea.jpg'),
    description: '黒豆茶に使う焙煎黒大豆。黒い丸い豆と、ところどころ割れた皮が見える。',
    credit: {
      author: 'MemColorLab',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Black_soy_beans_roasted_for_making_tea.jpg' },
      license: ccBySa4,
    },
  },
  parsley: {
    source: require('../../assets/field-guide/italian-flat-leaf-parsley.jpg'),
    description: 'イタリアンパセリの株。平たい小葉の縁に切れ込みがある。',
    credit: {
      author: 'dalli58',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Flat-leaf_parsley_-_13391321173.jpg' },
      license: ccBySa2,
    },
  },
  chervil: {
    source: require('../../assets/field-guide/chervil-divided-leaf.jpg'),
    description: 'チャービルの一変種の葉。葉は細い筋からいくつにも分かれている。',
    credit: {
      author: 'Stefan.lefnaer',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Anthriscus_cerefolium_var._longirostris_sl7.jpg' },
      license: ccBySa4,
    },
  },
  chives: {
    source: require('../../assets/field-guide/chives-green-leaves.jpg'),
    description: '園芸店のチャイブ。株元から緑色の葉が細く伸びている。',
    credit: {
      author: 'Forest & Kim Starr',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Starr_070906-8816_Allium_schoenoprasum.jpg' },
      license: ccBy3,
    },
  },
  tarragon: {
    source: require('../../assets/field-guide/tarragon-narrow-leaves.jpg'),
    description: 'タラゴンの細長い葉。茎に沿って何枚もの葉がつく。',
    credit: {
      author: 'Steffen Bauer ( www.saatpilot.de )',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Artemisia_dracunculus_(tarragon),_closer_view_of_the_narrow_tarragon_leaves_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  marjoram: {
    source: require('../../assets/field-guide/sweet-marjoram-leaves.jpg'),
    description: 'スイートマジョラムの丸みのある小さな葉が茎の左右に並ぶ。',
    credit: {
      author: 'Forest and Kim Starr',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Starr-070906-8861-Origanum_majorana-leaves-Kula_Ace_Hardware_and_Nursery-Maui_(24596691850).jpg' },
      license: ccBy3Us,
    },
  },
  spearmint: {
    source: require('../../assets/field-guide/spearmint-fresh-leaves.jpg'),
    description: 'スペアミントの葉。細い葉先と縁のぎざぎざが見える。',
    credit: {
      author: 'Commonists',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Mint_leaves_(Mentha_spicata).jpg' },
      license: ccBySa4,
    },
  },
  lemongrass: {
    source: require('../../assets/field-guide/lemongrass-blades.jpg'),
    description: 'レモングラスの長い葉を重ねたところ。細い緑の葉に水滴がつく。',
    credit: {
      author: 'Obsidian Soul',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Cymbopogon_citratus_leaves.jpg' },
      license: ccBySa3,
    },
  },
  vietnameseCoriander: {
    source: require('../../assets/field-guide/vietnamese-coriander-leaves.jpg'),
    description: 'ラウラムの枝。先のとがった長い葉に濃い色の模様がある。',
    credit: {
      author: 'Forest and Kim Starr',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Starr-170622-0752-Persicaria_odorata-leaves-Residences_Sand_Island-Midway_Atoll_(35648272473).jpg' },
      license: ccBy3Us,
    },
  },
  driedOregano: {
    source: require('../../assets/field-guide/dried-oregano-leaves.jpg'),
    description: '小皿に広げた乾燥オレガノ。乾いた葉が小さく砕けている。',
    credit: {
      author: 'Miansari66',
      original: { label: '写真の原本（掲載画像は縮小）', url: 'https://commons.wikimedia.org/wiki/File:Oregano_dried.JPG' },
      license: publicDomain,
    },
  },
} satisfies Record<string, GuidePhoto>;
