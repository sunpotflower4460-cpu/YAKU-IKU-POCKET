import type { GuidePhoto, GuideSource } from './fieldGuide';

export const ccBySa3: GuideSource = { label: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' };
export const ccBySa4: GuideSource = { label: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };

export const wildPlantSafety: GuideSource = {
  label: '厚生労働省 ｜ 有毒植物による食中毒',
  url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html',
};

export const foodHygiene: GuideSource = {
  label: '農林水産省 ｜ 家庭での食中毒予防',
  url: 'https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/point.html',
};

export const wildPlantNote = '写真と文章は観察の参考です。野外の植物の採取・飲食・薬用の判断には使わないでください。';
export const recipeIllustration = '盛り付けイメージ（AI生成）';

export const watersidePhoto: GuidePhoto = {
  source: require('../../assets/field-guide/waterside.jpg'),
  description: '水元公園で水辺の植物と奥に広がる水面を写した風景',
  credit: {
    author: '江戸村のとくぞう',
    original: { label: '写真の原本', url: 'https://commons.wikimedia.org/wiki/File:Mizumoto_Park-1.jpg' },
    license: ccBySa4,
  },
};
