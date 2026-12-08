/**
 * 追加撮影の案内に使う、出典付きの比較特徴（C2）。
 *
 * 候補の組ごとに、資料が実際に比べている部位だけを案内する。
 * 「撮れていないこと」「見えないこと」を、その特徴がないという確認にはしない。
 * 資料にない違い（形・大きさ・色の差）は、ここでも補わない。
 */

import type { PhotoOrgan } from '../types/capture';

export interface ComparisonFeature {
  id: string;
  /** 撮影で近づける部位。既存の器官ラベルに対応させる。 */
  organ: PhotoOrgan;
  /** 利用者への案内。資料が比べている部位を示し、判定はしない。 */
  prompt: string;
  /** 見えなかった・写らなかったときの扱い。 */
  caution: string;
  sourceUrls: string[];
}

export interface ComparisonPair {
  id: string;
  /** 比べる候補。図鑑の項目、または図鑑にない種は学名で指す。 */
  members: { plantId?: string; scientificName: string; name: string }[];
  features: ComparisonFeature[];
  /** この条件では追加撮影を続けさせない。 */
  stopWhen: string[];
  sources: { label: string; url: string; readScope: string }[];
}

export const COMPARISON_PAIRS: ComparisonPair[] = [
  {
    id: 'seri-dokuninjin',
    members: [
      { plantId: 'p008', scientificName: 'Oenanthe javanica', name: 'セリ' },
      { plantId: 'p065', scientificName: 'Conium maculatum', name: 'ドクニンジン' },
    ],
    features: [
      {
        id: 'leaflet-and-compound-leaf',
        organ: 'leaf',
        prompt: '小さな葉（小葉）の一枚ずつと、複葉全体が分かるように、同じ株を二枚に分けて撮ってください。',
        caution: '小葉の様子だけで二つを区別せず、複葉全体と茎も一緒に確かめてください。',
        sourceUrls: ['https://libir.josai.ac.jp/il/user_contents/02/G0000284repository/pdf/JOS-05470277-63(2)-172.pdf'],
      },
      {
        id: 'stem',
        organ: 'stem',
        prompt: '茎が見える位置から、葉がつながる様子も入れて撮ってください。',
        caution: '見分けがつかないときは、採らずに記録だけ残してください。',
        sourceUrls: ['https://libir.josai.ac.jp/il/user_contents/02/G0000284repository/pdf/JOS-05470277-63(2)-172.pdf'],
      },
    ],
    stopWhen: ['同じ不鮮明な部位しか撮れないとき', '採取済みの断片や混ざった束で、同じ株とのつながりが分からないとき'],
    sources: [
      {
        label: '野山の花 — セリ（城西大学 白瀧義明）',
        url: 'https://libir.josai.ac.jp/il/user_contents/02/G0000284repository/pdf/JOS-05470277-63(2)-172.pdf',
        readScope: 'pp.173–174 のドクニンジンとの小葉比較・茎の記述（著者付きの植物解説。事故報告や実画像の検証ではない）',
      },
    ],
  },
  {
    id: 'suberihiyu-konishikisou',
    members: [
      { plantId: 'p026', scientificName: 'Portulaca oleracea', name: 'スベリヒユ' },
      { scientificName: 'Euphorbia maculata', name: 'コニシキソウ' },
    ],
    features: [
      {
        id: 'leaf-and-stem-surface',
        organ: 'leaf',
        prompt: '同じ株で、葉が茎につく部分を数か所まとめて、葉の厚みと茎の表面が分かる角度から撮ってください。',
        caution: '毛が写らないことは、毛がないという確認ではありません。ピントや反射で見えない場合は判断しません。',
        sourceUrls: ['https://www.enken.jp/column/column6/6551', 'https://plants.ces.ncsu.edu/plants/euphorbia-maculata/'],
      },
      {
        id: 'flower-or-fruit',
        organ: 'flower',
        prompt: 'すでに開いた花や小さな実があれば、茎とのつながりも入れて撮ってください。',
        caution: '花や実がない、または閉じているだけでは、どちらかを除外できません。',
        sourceUrls: ['https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/weed-identification/common-purslane--portulaca-oleracea'],
      },
    ],
    stopWhen: [
      '必要な毛や実が、端末の解像度で見えないとき',
      '花や実がないか、閉じていて新しく写せるものがないとき',
      '残る違いが、折る・ちぎるなどの操作を必要とするとき（操作は頼みません）',
    ],
    sources: [
      { label: 'オープンデー準備しています（スベリヒユとコニシキソウ）', url: 'https://www.enken.jp/column/column6/6551', readScope: '外観と似た草への注意の段落' },
      { label: '侵入生物データベース コニシキソウ（国立環境研究所）', url: 'https://www.nies.go.jp/biodiversity/invasive/DB/detail/80180.html', readScope: '学名・形態の欄' },
      { label: 'Euphorbia maculata（NC State Extension）', url: 'https://plants.ces.ncsu.edu/plants/euphorbia-maculata/', readScope: '学名の旧名、Description、Stem' },
    ],
  },
];

export interface GuidanceInput {
  candidates: { plantId?: string; scientificName?: string }[];
  /** すでに撮った写真の器官。 */
  takenOrgans: readonly PhotoOrgan[];
}

export interface CaptureGuidance {
  pairId: string;
  pairNames: string[];
  feature: ComparisonFeature;
  stopWhen: string[];
  sources: ComparisonPair['sources'];
}

function matches(member: ComparisonPair['members'][number], candidate: GuidanceInput['candidates'][number]): boolean {
  if (member.plantId && candidate.plantId === member.plantId) return true;
  return !!candidate.scientificName && candidate.scientificName.toLowerCase() === member.scientificName.toLowerCase();
}

/**
 * 候補のうち二つ以上が同じ比較の組に入るとき、まだ撮っていない部位の案内を返す。
 * 当てはまる組や撮る特徴がなければ undefined（既存の一般の案内を使う）。
 */
export function selectCaptureGuidance({ candidates, takenOrgans }: GuidanceInput): CaptureGuidance | undefined {
  for (const pair of COMPARISON_PAIRS) {
    const present = pair.members.filter((member) => candidates.some((candidate) => matches(member, candidate)));
    if (present.length < 2) continue;
    const feature = pair.features.find(({ organ }) => !takenOrgans.includes(organ));
    if (!feature) continue;
    return { pairId: pair.id, pairNames: present.map(({ name }) => name), feature, stopWhen: pair.stopWhen, sources: pair.sources };
  }
  return undefined;
}
