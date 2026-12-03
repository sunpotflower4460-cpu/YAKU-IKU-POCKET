import type { GuidePhoto, GuideSource } from './fieldGuide';

export const cc0: GuideSource = { label: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' };
export const ccBy2: GuideSource = { label: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' };
export const ccBy4: GuideSource = { label: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };
export const ccBySa3: GuideSource = { label: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' };
export const ccBySa4: GuideSource = { label: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };
export const publicDomain: GuideSource = { label: 'パブリックドメイン', url: 'https://commons.wikimedia.org/wiki/Template:PD-self' };

export const wildPlantSafety: GuideSource = {
  label: '厚生労働省 ｜ 有毒植物による食中毒',
  url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html',
};

export const foodHygiene: GuideSource = {
  label: '農林水産省 ｜ 家庭での食中毒予防',
  url: 'https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/point.html',
};

export const healthFoodSafety: GuideSource = {
  label: '消費者庁 ｜ 健康食品を利用する際に気をつけたいこと',
  url: 'https://www.caa.go.jp/policies/policy/consumer_safety/food_safety/food_safety_portal/health_food/',
};

export const turmericResearch: GuideSource = {
  label: '米国国立補完統合衛生センター ｜ ウコンの研究と安全性',
  url: 'https://www.nccih.nih.gov/health/turmeric',
};

export const spicesOfIndia: GuideSource = {
  label: 'インド香辛料局 ｜ スパイスの植物名と使う部位',
  url: 'https://www.indianspices.com/hin/sites/default/files/spices%20list%20under%20purview%20of%20spices%20board.pdf',
};

export const wildPlantNote = '写真と文章は観察の参考です。野外の植物の採取・飲食・薬用の判断には使わないでください。';

export const camelliaPhoto: GuidePhoto = {
  source: require('../../assets/field-guide/camellia.jpg'),
  description: 'つやのある緑の葉の間に、赤いヤブツバキの花が開いている',
  credit: {
    author: 'Alpsdake',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Camellia_japonica_(flower).jpg' },
    license: ccBySa4,
  },
};

export const fieldGuidePlantSources = {
  shepherdsPurse: {
    label: '国立科学博物館 ｜ ナズナ',
    url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/spring/19_nazuna.html',
  },
  woodSorrel: {
    label: '岡山理科大学 生物地球学部 ｜ カタバミ',
    url: 'https://www1.ous.ac.jp/garden/hada/plantsdic/angiospermae/dicotyledoneae/choripetalae/oxalidaceae/katabami/katabami.htm',
  },
  whiteClover: {
    label: '国立科学博物館 ｜ シロツメクサ',
    url: 'https://www.kahaku.go.jp/research/db/botany/wild_p100/spring/14_sirotumegusa.html',
  },
  cloverHistory: {
    label: '国立環境研究所 侵入生物データベース ｜ シロツメクサ',
    url: 'https://www.nies.go.jp/biodiversity/invasive/DB/detail/80160.html',
  },
  dayflower: {
    label: '環境省 皇居外苑 ｜ ツユクサ',
    url: 'https://www.env.go.jp/garden/kokyogaien/news/2022/06/post_486_00212.html',
  },
  lotusFruit: {
    label: '岡山理科大学 生物地球学部 ｜ ハスの実',
    url: 'https://www1.ous.ac.jp/garden/hada/plantsdic/angiospermae/dicotyledoneae/choripetalae/nelumbonaceae/hasu/hasu3.htm',
  },
  lotusLeaf: {
    label: '岡山理科大学 生物地球学部 ｜ ハスの葉と通気組織',
    url: 'https://www1.ous.ac.jp/garden/hada/plantsdic/angiospermae/dicotyledoneae/choripetalae/nelumbonaceae/hasu/hasu5.htm',
  },
  mitsuba: {
    label: '東京都公園協会 ｜ ミツバ',
    url: 'https://www.tokyo-park.or.jp/park/hachijo/creature/detail/0161.html',
  },
  mitsubaProduce: {
    label: '茨城県営業戦略部 販売戦略課 ｜ 谷和原の切りみつば',
    url: 'https://www.ibaraki-shokusai.net/seisan/detail/1582',
  },
} satisfies Record<string, GuideSource>;

export const watersidePhoto: GuidePhoto = {
  source: require('../../assets/field-guide/waterside.jpg'),
  description: '水元公園で水辺の植物と奥に広がる水面を写した風景',
  credit: {
    author: '江戸村のとくぞう',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Mizumoto_Park-1.jpg' },
    license: ccBySa4,
  },
};
