import type { GuidePhoto } from './fieldGuide';
import { cc0, ccBy2, ccBy4, ccBySa3, ccBySa4 } from './fieldGuideReferences';

const ccBy25 = { label: 'CC BY 2.5', url: 'https://creativecommons.org/licenses/by/2.5/' } as const;
const ccBy3 = { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' } as const;
const ccBySa2 = { label: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' } as const;
const ccBySa25 = { label: 'CC BY-SA 2.5', url: 'https://creativecommons.org/licenses/by-sa/2.5/' } as const;
const ccBySa25Ca = { label: 'CC BY-SA 2.5 CA', url: 'https://creativecommons.org/licenses/by-sa/2.5/ca/' } as const;
const publicDomainMark = { label: 'パブリックドメイン', url: 'https://creativecommons.org/publicdomain/mark/1.0/' } as const;

export const PLANT_FIELD_PHOTOS: Readonly<Partial<Record<string, GuidePhoto>>> = {
  h001: {
    source: require('../../assets/plant-profiles/h001-lavandula-angustifolia.jpg'),
    description: 'イングリッシュラベンダーの株。細い茎の先に紫の花穂が立つ。',
    resizeMode: 'contain',
    credit: {
      author: 'Daria Sitnikova',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Field_Lavandula_angustifolia.jpg' },
      license: ccBy4,
    },
  },
  h013: {
    source: require('../../assets/plant-profiles/h013-cinnamomum-verum.jpg'),
    description: 'セイロンシナモンの葉と、枝先の白っぽい小花。',
    credit: {
      author: 'USDA',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cinnamomum_verum1.jpg' },
      license: publicDomainMark,
    },
  },
  h015: {
    source: require('../../assets/plant-profiles/h015-syzygium-aromaticum.jpg'),
    description: 'クローブの木。枝に厚みのある緑色の葉が並ぶ。',
    credit: {
      author: 'Forest & Kim Starr',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Starr_070906-8563_Syzygium_aromaticum.jpg' },
      license: ccBy3,
    },
  },
  h018: {
    source: require('../../assets/plant-profiles/h018-vanilla-planifolia.jpg'),
    description: 'バニラの開花。つるの葉の間に黄緑を帯びた花が見える。',
    credit: {
      author: 'Everglades National Park',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Vanilla_planifolia_1.jpg' },
      license: publicDomainMark,
    },
  },
  h023: {
    source: require('../../assets/plant-profiles/h023-aspalathus-linearis.jpg'),
    description: '南アフリカのルイボス。枝から伸びる細い葉を撮った参考写真。',
    credit: {
      author: 'Winfried Bruenken ( Amrum )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Rooibos_(Aspalathus_linearis)PICT2813.JPG' },
      license: ccBySa25,
    },
  },
  h024: {
    source: require('../../assets/plant-profiles/h024-echinacea-purpurea.jpg'),
    description: 'エキナセア。盛り上がった中心の周りに桃紫色の舌状花が開く。',
    resizeMode: 'contain',
    credit: {
      author: 'Eric Hunt',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Echinacea_purpurea_Grandview_Prairie.jpg' },
      license: ccBySa4,
    },
  },
  h025: {
    source: require('../../assets/plant-profiles/h025-sambucus-nigra.jpg'),
    description: '開花したセイヨウニワトコの全体。白い花が枝の各所にまとまる。',
    credit: {
      author: 'Willow',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Sambucus_nigra_004.jpg' },
      license: ccBy25,
    },
  },
  h027: {
    source: require('../../assets/plant-profiles/h027-allium-sativum.jpg'),
    description: '葉が広がったニンニクの栽培株。上に伸びた花茎も見える。',
    resizeMode: 'contain',
    credit: {
      author: 'Steffen Bauer ( www.saatpilot.de )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Allium_sativum_(garlic),_garlic_plants_with_long_flat_leaves_and_developing_umbels_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  h030: {
    source: require('../../assets/plant-profiles/h030-pimpinella-anisum.jpg'),
    description: 'アニスの栽培株。白い小花が傘形に集まる。',
    credit: {
      author: 'Steffen Bauer ( www.saatpilot.de )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Pimpinella_anisum_(anise),_anise_with_white_umbels_and_finely_divided_leaves_in_a_garden_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  h031: {
    source: require('../../assets/plant-profiles/h031-carum-carvi.jpg'),
    description: 'キャラウェイの開花株。細かな葉と、小花の集まる花序。',
    resizeMode: 'contain',
    credit: {
      author: 'H. Zell',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Carum_carvi_001.JPG' },
      license: ccBySa3,
    },
  },
  h032: {
    source: require('../../assets/plant-profiles/h032-cuminum-cyminum.jpg'),
    description: 'クミンの栽培株。細く分かれた葉と白い小花。',
    credit: {
      author: 'Steffen Bauer ( www.saatpilot.de )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cuminum_cyminum_(cumin),_cumin_plants_with_finely_divided_leaves_and_small_white_umbels_(SaatPilot).jpg' },
      license: ccBy4,
    },
  },
  h035: {
    source: require('../../assets/plant-profiles/h035-capsicum-annuum.jpg'),
    description: '株についたパプリカの果実。緑と赤の色が見える。',
    credit: {
      author: 'NPS',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Green_and_red_bell_peppers_growing_on_a_leafy_plant._(e4ebee26-ea15-4c22-a309-be03dcca0a28).JPG' },
      license: publicDomainMark,
    },
  },
  h037: {
    source: require('../../assets/plant-profiles/h037-zingiber-mioga.jpg'),
    description: 'ミョウガの株元。重なった苞から淡色の花が出る。',
    credit: {
      author: '‘Uncle Carl’ (カールおじさん).',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:W_myouga1071.jpg' },
      license: ccBySa3,
    },
  },
  h038: {
    source: require('../../assets/plant-profiles/h038-eutrema-japonicum.jpg'),
    description: '本わさびの株。丸みのある葉が株元から広がる。',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Wasabia_japonica_4.JPG' },
      license: ccBySa3,
    },
  },
  h039: {
    source: require('../../assets/plant-profiles/h039-angelica-keiskei.jpg'),
    description: 'アシタバ。つやがあり、縁に刻みのある葉が大きく分かれる。',
    credit: {
      author: 'ja:User:Sphl',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Angelica_keiskei_leaves.jpg' },
      license: ccBySa3,
    },
  },
  h040: {
    source: require('../../assets/plant-profiles/h040-arctium-lappa.jpg'),
    description: 'ゴボウの成長した株。大きな葉の上に花をつける茎が伸びる。',
    credit: {
      author: 'Christian Fischer',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:ArctiumLappa1.jpg' },
      license: ccBySa3,
    },
  },
  h041: {
    source: require('../../assets/plant-profiles/h041-corchorus-olitorius.jpg'),
    description: 'モロヘイヤの黄色い小花。茎の葉の付け根が写る。',
    credit: {
      author: 'Prenn',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Corchorus_olitorius_(2).JPG' },
      license: ccBySa3,
    },
  },
  h042: {
    source: require('../../assets/plant-profiles/h042-morus-alba.jpg'),
    description: 'クワの樹冠。夏の緑の葉が枝に茂っている。',
    credit: {
      author: 'Emőke Dénes',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Rosales_-_Morus_alba_-_3.jpg' },
      license: ccBySa4,
    },
  },
  h045: {
    source: require('../../assets/plant-profiles/h045-urtica-dioica.jpg'),
    description: 'ネトルの仲間の参考写真。葉の付け根から小さな花の集まりが下がる。',
    credit: {
      author: 'Evelyn Simak',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Fen_nettle_(Urtica_dioica_ssp._galeopsifolia)_-_geograph.org.uk_-_5423125.jpg' },
      license: ccBySa2,
    },
  },
  h046: {
    source: require('../../assets/plant-profiles/h046-borago-officinalis.jpg'),
    description: 'ボリジの花。先がとがった青い花びらが星形に開く。',
    credit: {
      author: 'Christian Orlandi',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Borago_officinalis_(2025).jpg' },
      license: ccBySa4,
    },
  },
  h047: {
    source: require('../../assets/plant-profiles/h047-hyssopus-officinalis.jpg'),
    description: 'ヒソップの紫青色の花。細い枝の上側に小花が並ぶ。',
    credit: {
      author: 'Dj Capricorn',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Hyssopusofficinalis.JPG' },
      license: ccBySa3,
    },
  },
  h051: {
    source: require('../../assets/plant-profiles/h051-stevia-rebaudiana.jpg'),
    description: 'ステビアの株。緑色の葉の間に白い小花が見える。',
    credit: {
      author: 'Ethel Aardvark',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Stevia_rebaudiana_flowers.jpg' },
      license: ccBy3,
    },
  },
  h052: {
    source: require('../../assets/plant-profiles/h052-calendula-officinalis.jpg'),
    description: 'カレンデュラの株。緑の葉の上に橙色の頭花が開く。',
    credit: {
      author: 'Betty Cai',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Calendula_officinalis,_pot_marigold.JPG' },
      license: ccBySa4,
    },
  },
  h053: {
    source: require('../../assets/plant-profiles/h053-aloysia-citrodora.jpg'),
    description: 'レモンバーベナ。細長い葉と、枝先に並んだ小さな花。',
    resizeMode: 'contain',
    credit: {
      author: 'H. Zell',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Aloysia_citriodora_002.jpg' },
      license: ccBySa3,
    },
  },
  h054: {
    source: require('../../assets/plant-profiles/h054-cichorium-intybus.jpg'),
    description: 'チコリの青い頭花。開いた花が茎に沿って見える。',
    credit: {
      author: 'amantedarmanin',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cichorium_intybus_-_amantedarmanin_-_129658822.jpeg' },
      license: ccBy4,
    },
  },
  h055: {
    source: require('../../assets/plant-profiles/h055-juniperus-communis.jpg'),
    description: 'セイヨウネズの枝。針のような葉と丸い球果。',
    resizeMode: 'contain',
    credit: {
      author: 'Ivar Leidus',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Juniperus_communis_fruits_-_Keila.jpg' },
      license: ccBySa4,
    },
  },
  h056: {
    source: require('../../assets/plant-profiles/h056-sesamum-indicum.jpg'),
    description: 'ゴマの白い筒形の花。茎の葉の付け根から伸びる。',
    credit: {
      author: '‘Uncle Carl’ (カールおじさん).',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Sesamum_idicum_flos.jpg' },
      license: ccBySa3,
    },
  },
  h057: {
    source: require('../../assets/plant-profiles/h057-backhousia-citriodora.jpg'),
    description: 'レモンマートルの枝。細長い葉と小花のまとまり。',
    credit: {
      author: 'Krzysztof Ziarnek, Kenraiz',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Backhousia_citriodora_kz01.jpg' },
      license: ccBySa4,
    },
  },
  h058: {
    source: require('../../assets/plant-profiles/h058-alpinia-zerumbet.jpg'),
    description: 'ゲットウの開花。淡い花が葉の間から房になって下がる。',
    credit: {
      author: 'Cary Bass',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Alpinia_zerumbet2CaryCass.jpg' },
      license: ccBySa3,
    },
  },
  h059: {
    source: require('../../assets/plant-profiles/h059-ilex-paraguariensis.jpg'),
    description: 'マテの栽培株の葉。植物園で撮影された参考写真。',
    credit: {
      author: 'C T Johansson',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Ilex_paraguariensis-IMG_2108.jpg' },
      license: ccBySa3,
    },
  },
  h060: {
    source: require('../../assets/plant-profiles/h060-passiflora-incarnata.jpg'),
    description: 'パッションフラワーの果実。つるについている緑色の姿。',
    credit: {
      author: 'H3ini',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Passiflora_incarnata_fruit.jpg' },
      license: publicDomainMark,
    },
  },
  h061: {
    source: require('../../assets/plant-profiles/h061-helichrysum-italicum.jpg'),
    description: 'カレープラント。細い銀色の葉が茂った株。',
    credit: {
      author: '(c) 2005 Zubro',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Helichrysum_italicum_(immortelle).JPG' },
      license: ccBySa3,
    },
  },
  h062: {
    source: require('../../assets/plant-profiles/h062-galium-odoratum.jpg'),
    description: 'ウッドラフ。葉のような部分が輪に並び、上に白い花がつく。',
    credit: {
      author: 'Hajotthu 13:34, 11. Mai 2009 (CEST)',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Waldmeister(Mai).JPG' },
      license: ccBySa3,
    },
  },
  h063: {
    source: require('../../assets/plant-profiles/h063-nasturtium-officinale.jpg'),
    description: 'クレソンの葉。丸い小葉がつながり、葉先の一枚が大きい。',
    credit: {
      author: 'Masparasol',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Watercress_(2).JPG' },
      license: ccBy3,
    },
  },
  h064: {
    source: require('../../assets/plant-profiles/h064-apium-graveolens.jpg'),
    description: '野生のセロリ。枝先にまとまって小花が開く。',
    resizeMode: 'contain',
    credit: {
      author: 'MPF',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:2023-06-22_Apium_graveolens_(Wild_Celery),_Elswick,_Northumberland_4.jpg' },
      license: ccBySa4,
    },
  },
  h065: {
    source: require('../../assets/plant-profiles/h065-armoracia-rusticana.jpg'),
    description: 'ホースラディッシュ。緑の葉の上に集まって開く白花。',
    resizeMode: 'contain',
    credit: {
      author: 'Pethan',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Armoracia_rusticana.jpg' },
      license: ccBySa3,
    },
  },
  h066: {
    source: require('../../assets/plant-profiles/h066-persicaria-hydropiper.jpg'),
    description: 'ヤナギタデ。細めの葉が茎に互い違いについている。',
    resizeMode: 'contain',
    credit: {
      author: 'Show_ryu',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Persicaria_hydropiper_leaves.JPG' },
      license: ccBySa3,
    },
  },
  h067: {
    source: require('../../assets/plant-profiles/h067-actinidia-polygama.jpg'),
    description: 'マタタビの白い花。花の横に緑色の葉が見える。',
    credit: {
      author: 'Shu Suehiro',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Actinidia_polygama1SHSU.jpg' },
      license: ccBy3,
    },
  },
  h068: {
    source: require('../../assets/plant-profiles/h068-senna-alexandrina.jpg'),
    description: 'センナの開花株。複葉のそばに鮮やかな黄色い花が咲く。',
    credit: {
      author: 'Lalithamba from India',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Senna_alexandrina_Mill.-Cassia_angustifolia_L._(Senna_Plant).jpg' },
      license: ccBy2,
    },
  },
  h069: {
    source: require('../../assets/plant-profiles/h069-clitoria-ternatea.jpg'),
    description: 'バタフライピーの青い花。つるにつく葉も見える。',
    resizeMode: 'contain',
    credit: {
      author: 'Suyash Dwivedi',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Asian_pigeonwings_in_Bhopal_04.jpg' },
      license: ccBySa4,
    },
  },
  h070: {
    source: require('../../assets/plant-profiles/h070-hibiscus-sabdariffa.jpg'),
    description: 'ローゼル。実を包むように残った赤いがくが茎に並ぶ。',
    credit: {
      author: 'Invertzoo',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Roselle,_Hibiscus_sabdariffa,_2014_01.JPG' },
      license: ccBySa4,
    },
  },
  p007: {
    source: require('../../assets/plant-profiles/p007-allium-macrostemon.jpg'),
    description: 'ノビル。小さな花と珠芽のつく花茎の先。',
    resizeMode: 'contain',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Allium_macrostemon_1.JPG' },
      license: ccBySa4,
    },
  },
  p010: {
    source: require('../../assets/plant-profiles/p010-aralia-cordata.jpg'),
    description: 'ウド。大きく分かれた葉と、白っぽい花の集まり。',
    resizeMode: 'contain',
    credit: {
      author: 'User:BotBln',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Aralia_cordata_BotGardBln07122011E.JPG' },
      license: ccBySa3,
    },
  },
  p012: {
    source: require('../../assets/plant-profiles/p012-pteridium-aquilinum.jpg'),
    description: '夏に広がったワラビの葉。まとまった株を引いて撮った実写。',
    resizeMode: 'contain',
    credit: {
      author: 'Rasbak',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Adelaarsvaren_planten_Pteridium_aquilinum.jpg' },
      license: ccBySa3,
    },
  },
  p013: {
    source: require('../../assets/plant-profiles/p013-osmunda-japonica.jpg'),
    description: 'ゼンマイの開いた葉。小葉が一枚ずつ並ぶ。',
    credit: {
      author: 'Loasa',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Osmunda_japonica_leaf.jpg' },
      license: ccBySa3,
    },
  },
  p014: {
    source: require('../../assets/plant-profiles/p014-erythronium-japonicum.jpg'),
    description: '花びらが上に反ったカタクリの花と、足元に出た葉。',
    resizeMode: 'contain',
    credit: {
      author: 'Kropsoq',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Erythronium_japonicum_2006_005.jpg' },
      license: ccBySa3,
    },
  },
  p019: {
    source: require('../../assets/plant-profiles/p019-reynoutria-japonica.jpg'),
    description: '枝を伸ばしたイタドリ。葉の間に細い花の房が見える。',
    credit: {
      author: 'W.carter',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Reynoutria_japonica_in_Brastad_1.jpg' },
      license: cc0,
    },
  },
  p020: {
    source: require('../../assets/plant-profiles/p020-adenophora-triphylla.jpg'),
    description: 'ツリガネニンジン。花を横から見ると鐘の形が分かる。',
    credit: {
      author: 'Σ64',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Adenophora_triphylla_var._japonica_09.jpg' },
      license: ccBy4,
    },
  },
  p022: {
    source: require('../../assets/plant-profiles/p022-sambucus-racemosa.jpg'),
    description: 'ニワトコの花と葉。日本のニワトコを撮った参考例。',
    credit: {
      author: 'Gondahara',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Sambucus_sieboldiana1.JPG' },
      license: ccBySa3,
    },
  },
  p024: {
    source: require('../../assets/plant-profiles/p024-aconitum-japonicum.jpg'),
    description: 'ヤマトリカブト。先が頭巾のように見える紫色の花。',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Aconitum_japonicum_subsp._japonicum_04.JPG' },
      license: ccBySa4,
    },
  },
  p025: {
    source: require('../../assets/plant-profiles/p025-convallaria-majalis.jpg'),
    description: '花茎に並んで下を向くスズランの白い花。',
    resizeMode: 'contain',
    credit: {
      author: 'Ivar Leidus',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Convallaria_majalis_inflorescence_-_Keila.jpg' },
      license: ccBySa4,
    },
  },
  p026: {
    source: require('../../assets/plant-profiles/p026-portulaca-oleracea.jpg'),
    description: '地面に沿って伸びたスベリヒユ。茎に肉厚な葉がつく。',
    credit: {
      author: '(c) Tyler Ekholm, some rights reserved (CC BY)',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Common_Purslane,_United_States_imported_from_iNaturalist_photo_541953905.jpg' },
      license: ccBy4,
    },
  },
  p027: {
    source: require('../../assets/plant-profiles/p027-aster-yomena.jpg'),
    description: 'ヨメナの花が咲く株。明るい頭花がいくつも見える。',
    credit: {
      author: 'Keisotyo',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Aster_yomena_yomena01.jpg' },
      license: ccBySa3,
    },
  },
  p028: {
    source: require('../../assets/plant-profiles/p028-rumex-japonicus.jpg'),
    description: 'ギシギシ。小さな粒が集まった花序の拡大。',
    resizeMode: 'contain',
    credit: {
      author: 'Zhangzhugang',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Rumex_japonicus_2015.05.09_11-32-57.jpg' },
      license: ccBySa4,
    },
  },
  p030: {
    source: require('../../assets/plant-profiles/p030-cirsium-japonicum.jpg'),
    description: 'ノアザミ。紫の頭花と、その下につく緑色の総苞。',
    credit: {
      author: '小石川人晃',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Flower_of_Japanese_thistle_01.jpg' },
      license: ccBySa4,
    },
  },
  p032: {
    source: require('../../assets/plant-profiles/p032-swertia-japonica.jpg'),
    description: 'センブリの小花。白い花びらに紫の筋が走る。',
    resizeMode: 'contain',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Swertia_japonica.JPG' },
      license: ccBySa3,
    },
  },
  p033: {
    source: require('../../assets/plant-profiles/p033-rumex-acetosa.jpg'),
    description: '地面に広がったスイバの根元の葉。',
    credit: {
      author: 'Didier Descouens',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:(MHNT)_Rumex_acetosa_-_Habit.jpg' },
      license: ccBySa4,
    },
  },
  p034: {
    source: require('../../assets/plant-profiles/p034-hemerocallis-fulva.jpg'),
    description: 'ヤブカンゾウ。橙色の花の内側で花びらが重なる。',
    resizeMode: 'contain',
    credit: {
      author: 'Cory',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Yabukanzo_06c2437sv.jpg' },
      license: ccBySa3,
    },
  },
  p036: {
    source: require('../../assets/plant-profiles/p036-scopolia-japonica.jpg'),
    description: 'ハシリドコロ。大きな葉の間から暗い色の花が下がる。',
    credit: {
      author: 'Pieria (Uploader and Photographer)',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Scopolia_japonica-03.jpg' },
      license: publicDomainMark,
    },
  },
  p037: {
    source: require('../../assets/plant-profiles/p037-cicuta-virosa.jpg'),
    description: 'ドクゼリ。小さな白い花が放射状に集まる花序。',
    credit: {
      author: 'H. Zell',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Cicuta_virosa_002.JPG' },
      license: ccBySa3,
    },
  },
  p039: {
    source: require('../../assets/plant-profiles/p039-colchicum-autumnale.jpg'),
    description: 'イヌサフラン。秋に地面近くから伸びる淡い紫色の花。',
    credit: {
      author: 'Müller Tamás',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%C5%90szi_kikerics.jpg' },
      license: ccBySa4,
    },
  },
  p040: {
    source: require('../../assets/plant-profiles/p040-allium-victorialis.jpg'),
    description: 'ギョウジャニンニクの株。幅のある長い葉が根元に集まる。',
    resizeMode: 'contain',
    credit: {
      author: 'Isidre blanc',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:ALLIUM_VICTORIALIS_-_GENTO_-_IB-888_(All_victorial).JPG' },
      license: ccBySa4,
    },
  },
  p041: {
    source: require('../../assets/plant-profiles/p041-hosta-sieboldiana.jpg'),
    description: 'オオバギボウシの花と葉。原本は Hosta montana の名で掲載。',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%E3%82%AA%E3%82%AA%E3%83%90%E3%82%AE%E3%83%9C%E3%82%A6%E3%82%B7_Hosta_montana.JPG' },
      license: ccBySa4,
    },
  },
  p042: {
    source: require('../../assets/plant-profiles/p042-veratrum-album-subsp-oxysepalum.jpg'),
    description: 'バイケイソウの開花した株。葉と小花の集まり。',
    resizeMode: 'contain',
    credit: {
      author: 'Alpsdake',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Veratrum_album_subsp._oxysepalum.JPG' },
      license: ccBySa3,
    },
  },
  p043: {
    source: require('../../assets/plant-profiles/p043-datura-metel.jpg'),
    description: 'チョウセンアサガオ。葉の間に開く漏斗形の花。',
    resizeMode: 'contain',
    credit: {
      author: 'David Dickerson',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:DaturaMetel-plant.jpg' },
      license: ccBySa3,
    },
  },
  p044: {
    source: require('../../assets/plant-profiles/p044-aralia-elata.jpg'),
    description: 'タラノキ。木の枝に広がる大きな複葉。',
    credit: {
      author: '‘Uncle Carl’ (カールおじさん).',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Aralia_elata_en_fleur4081.jpg' },
      license: ccBySa3,
    },
  },
  p045: {
    source: require('../../assets/plant-profiles/p045-matteuccia-struthiopteris.jpg'),
    description: 'クサソテツの若い葉が巻いている姿。',
    credit: {
      author: 'The Cosmonaut',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Matteuccia_struthiopteris_fiddleheads.jpg' },
      license: ccBySa25Ca,
    },
  },
  p046: {
    source: require('../../assets/plant-profiles/p046-elatostema-umbellatum-var-majus.jpg'),
    description: 'ウワバミソウの群れ。茎の先につく緑色の葉。',
    resizeMode: 'contain',
    credit: {
      author: 'Michael Becker',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Elatostema_umbellatum_2006.04.19_06.17.14-p4190208.jpg' },
      license: ccBySa3,
    },
  },
  p048: {
    source: require('../../assets/plant-profiles/p048-corydalis-incisa.jpg'),
    description: 'ムラサキケマン。茎の先に小さな紫色の花が集まる。',
    resizeMode: 'contain',
    credit: {
      author: 'KENPEI',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Corydalis_incisa2.jpg' },
      license: ccBySa3,
    },
  },
  p049: {
    source: require('../../assets/plant-profiles/p049-ranunculus-silerifolius.jpg'),
    description: 'キツネノボタンの株。細い茎に小さな黄色い花が開く。',
    resizeMode: 'contain',
    credit: {
      author: 'Mason Brock ( Masebrock )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Ranunculus_silerifolius.jpg' },
      license: publicDomainMark,
    },
  },
  p050: {
    source: require('../../assets/plant-profiles/p050-phytolacca-americana.jpg'),
    description: 'ヨウシュヤマゴボウ。実のついた房が葉の間から下がる。',
    credit: {
      author: 'Huw Williams ( Huwmanbeing )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Pokeberries.png' },
      license: publicDomainMark,
    },
  },
  p051: {
    source: require('../../assets/plant-profiles/p051-arisaema-serratum.jpg'),
    description: 'マムシグサ。地上の葉と、株の中に伸びる花の部分。',
    credit: {
      author: 'harum.koh from Kobe city, Japan',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Arisaema_serratum_(16697280624).jpg' },
      license: ccBySa2,
    },
  },
  p052: {
    source: require('../../assets/plant-profiles/p052-akebia-quinata.jpg'),
    description: 'アケビのつる。葉と、淡い色の花の集まり。',
    resizeMode: 'contain',
    credit: {
      author: 'Jeffdelonge',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Akebia_quinata02.jpg' },
      license: ccBySa3,
    },
  },
  p054: {
    source: require('../../assets/plant-profiles/p054-pinellia-ternata.jpg'),
    description: 'カラスビシャク。細い花の部分と、三つに分かれた葉。',
    credit: {
      author: 'The original uploader was Polyhedron at Chinese Wikipedia .',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Puanh_ghrah.jpg' },
      license: ccBySa3,
    },
  },
  p056: {
    source: require('../../assets/plant-profiles/p056-hemerocallis-fulva-var-angustifolia.jpg'),
    description: 'ノカンゾウ。橙色の一重の花が咲く株。',
    resizeMode: 'contain',
    credit: {
      author: 'KENPEI',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Hemerocallis_fulva_var_disticha2.jpg' },
      license: ccBySa3,
    },
  },
  p058: {
    source: require('../../assets/plant-profiles/p058-sonchus-oleraceus.jpg'),
    description: 'ノゲシの黄色い頭花。花の下に切れ込みのある葉がつく。',
    credit: {
      author: 'Alvesgaspar',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Sonchus_February_2008-1.jpg' },
      license: ccBySa3,
    },
  },
  p059: {
    source: require('../../assets/plant-profiles/p059-cyperus-rotundus.jpg'),
    description: 'ハマスゲ。細い茎の先に枝分かれした穂がつく。',
    resizeMode: 'contain',
    credit: {
      author: 'Rickjpelleg',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Nutgrass_Cyperus_rotundus02.jpg' },
      license: ccBy25,
    },
  },
  p060: {
    source: require('../../assets/plant-profiles/p060-calystegia-japonica.jpg'),
    description: 'ヒルガオの淡い桃色の花。原本は Calystegia pubescens の名で掲載。',
    credit: {
      author: 'KENPEI',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Calystegia_pubescens3.jpg' },
      license: ccBySa3,
    },
  },
  p061: {
    source: require('../../assets/plant-profiles/p061-ajuga-decumbens.jpg'),
    description: 'キランソウ。地面に沿って広がった葉と小さな紫の花。',
    credit: {
      author: 'Mason Brock ( Masebrock )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Ajuga_decumbens_Japan.jpg' },
      license: publicDomainMark,
    },
  },
  p062: {
    source: require('../../assets/plant-profiles/p062-imperata-cylindrica.jpg'),
    description: 'チガヤの白い穂がそろって伸びた草地。',
    credit: {
      author: 'Keisotyo',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Imperata_cylindrica_tigaya_colony.jpg' },
      license: ccBySa3,
    },
  },
  p063: {
    source: require('../../assets/plant-profiles/p063-clerodendrum-trichotomum.jpg'),
    description: 'クサギ。赤く開いたがくの中央に果実が残る。',
    credit: {
      author: 'Wendy Cutler from Vancouver, Canada',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Clerodendrum_trichotomum,_Vancouver.jpg' },
      license: ccBy2,
    },
  },
  p065: {
    source: require('../../assets/plant-profiles/p065-conium-maculatum.jpg'),
    description: 'ドクニンジン。白い小花が集まる枝と細かく分かれた葉。',
    resizeMode: 'contain',
    credit: {
      author: 'William & Wilma Follette（USDA-NRCS PLANTS Database）',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Conium.jpg' },
      license: publicDomainMark,
    },
  },
  p066: {
    source: require('../../assets/plant-profiles/p066-macleaya-cordata.jpg'),
    description: 'タケニグサ。細かく枝分かれした花序と、切れ込みのある葉。',
    resizeMode: 'contain',
    credit: {
      author: 'Sphl',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Macleaya_cordata_2.jpg' },
      license: ccBySa3,
    },
  },
  p067: {
    source: require('../../assets/plant-profiles/p067-saururus-chinensis.jpg'),
    description: 'ハンゲショウ。白くなった葉と緑の葉が同じ株に見える。',
    credit: {
      author: '小石川人晃',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Saururus_chinensis_(at_Tsukuba_Botanical_Garden)_02.jpg' },
      license: ccBySa4,
    },
  },
  p068: {
    source: require('../../assets/plant-profiles/p068-lapsana-apogonoides.jpg'),
    description: 'コオニタビラコ。低い位置に黄色い頭花と株元の葉が見える。',
    credit: {
      author: 'Keisotyo',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Lapsana_apogonoides_konitb01.jpg' },
      license: ccBy3,
    },
  },
  p069: {
    source: require('../../assets/plant-profiles/p069-youngia-japonica.jpg'),
    description: 'オニタビラコ。地面から伸びる花茎と小さな黄花。',
    resizeMode: 'contain',
    credit: {
      author: 'Mason Brock ( Masebrock )',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Youngia_japonica_Japan.jpg' },
      license: publicDomainMark,
    },
  },
  p070: {
    source: require('../../assets/plant-profiles/p070-oenothera-stricta.jpg'),
    description: 'マツヨイグサ。茎に沿う細長い葉と、黄色い四弁の花。',
    resizeMode: 'contain',
    credit: {
      author: 'Krzysztof Ziarnek, Kenraiz',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Oenothera_stricta_kz3.jpg' },
      license: ccBySa4,
    },
  },
  p071: {
    source: require('../../assets/plant-profiles/p071-coriaria-japonica.jpg'),
    description: 'ドクウツギ。枝の葉の付け根に赤くなった果実が並ぶ。',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%E3%83%89%E3%82%AF%E3%82%A6%E3%83%84%E3%82%AE02_Coriaria_japonica.JPG' },
      license: ccBySa4,
    },
  },
  p072: {
    source: require('../../assets/plant-profiles/p072-nerium-oleander.jpg'),
    description: 'キョウチクトウ。枝先に集まる桃色の花と細長い葉。',
    credit: {
      author: 'Alvesgaspar',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Nerium_oleander_flowers_leaves.jpg' },
      license: ccBy25,
    },
  },
  p073: {
    source: require('../../assets/plant-profiles/p073-toxicodendron-trichocarpum.jpg'),
    description: '色づいたヤマウルシ。多数の小葉のまとまりが枝に並ぶ。',
    credit: {
      author: 'Dalgial',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Rhus_trichocarpa_01.JPG' },
      license: ccBySa3,
    },
  },
  p074: {
    source: require('../../assets/plant-profiles/p074-wisteria-floribunda.jpg'),
    description: 'フジ。枝から垂れ下がる、紫色の長い花房。',
    resizeMode: 'contain',
    credit: {
      author: 'Raul654',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Wisteria_floribunda5.jpg' },
      license: ccBySa3,
    },
  },
  p075: {
    source: require('../../assets/plant-profiles/p075-lespedeza-bicolor.jpg'),
    description: 'ヤマハギ。細い枝に葉が並び、間に紅紫色の花が咲く。',
    resizeMode: 'contain',
    credit: {
      author: 'user:Miya.m',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Lespedeza_ja01.jpg' },
      license: ccBySa3,
    },
  },
  p077: {
    source: require('../../assets/plant-profiles/p077-dianthus-superbus-var-longicalycinus.jpg'),
    description: 'カワラナデシコの野外の株。花びらの先が細かく裂けている。',
    credit: {
      author: 'Qwert1234',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:%E3%82%AB%E3%83%AF%E3%83%A9%E3%83%8A%E3%83%87%E3%82%B7%E3%82%B3_Dianthus_superbus_var._longicalycinus.JPG' },
      license: ccBySa4,
    },
  },
  p078: {
    source: require('../../assets/plant-profiles/p078-patrinia-scabiosifolia.jpg'),
    description: 'オミナエシ。多くの黄色い小花が枝先にまとまって開く。',
    resizeMode: 'contain',
    credit: {
      author: 'Krzysztof Ziarnek, Kenraiz',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Patrinia_scabiosifolia_kz2.jpg' },
      license: ccBySa4,
    },
  },
  p079: {
    source: require('../../assets/plant-profiles/p079-eupatorium-japonicum.jpg'),
    description: '開花したフジバカマ。淡い色の小さな花が枝先に集まる。',
    credit: {
      author: 'Koba-chan',
      original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Eupatorium_japonicum_flower_leaf.jpg' },
      license: ccBy25,
    },
  },
};
