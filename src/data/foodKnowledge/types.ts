/**
 * 食のブックの知識データ。
 *
 * 原資料の読めた箇所 → 一つの主張 → 対象の材料・料理 → 表示する文章と出典、
 * の関係を一つの版のデータとして保持する。表示・検索・共有文字列は
 * すべてこの主張から導出し、プロフィール代表の出典や分類資料を
 * 食の主張の根拠へ流用しない。
 */

import type { KnowledgeClaim } from '../../types/knowledgeClaim';
import type { SourceRefV2 } from '../../types/sourceRef';

/** 食の知識の閲覧で絞り込める切り口。一つの主張が持つ切り口だけで照合する。 */
export type FoodFacet = 'bitter' | 'sweet' | 'aroma' | 'crunchy' | 'fibrous';

export const FOOD_FACET_LABEL: Record<FoodFacet, string> = {
  bitter: '苦味',
  sweet: '甘み',
  aroma: '香り',
  crunchy: '歯ごたえ',
  fibrous: '繊維感',
};

export const FOOD_FACETS = Object.keys(FOOD_FACET_LABEL) as FoodFacet[];

/** 主張の種類。表示欄と、味の絞込みに使えるかどうかが決まる。 */
export type FoodClaimTopic =
  | 'sensory' // 実食者の味・香り・食感の記録
  | 'dish' // 料理・食べ方の紹介
  | 'research' // 試料と条件を限った研究結果
  | 'taxon_link'; // 学名・名称の対応

export const FOOD_TOPIC_LABEL: Record<FoodClaimTopic, string> = {
  sensory: '味・香り・食感の記録',
  dish: '料理・食べ方',
  research: '研究の結果',
  taxon_link: '名前の対応',
};

/** 原資料。SourceRefV2 に、読んだ範囲と書き手を加える。 */
export interface FoodSource extends SourceRefV2 {
  author?: string;
  /** 読めた範囲。全文を読んだと装わない。 */
  readScope: string;
  /** 記述の所在（段落・頁・表）。 */
  locator: string;
  /** この資料を主張の根拠として使うときの限界。 */
  limits: string[];
}

/** 食の対象の植物。アプリの図鑑IDがない食文化も、そのまま載せられる。 */
export interface FoodSubject {
  id: string;
  name: string;
  scientificName: string;
  /** 図鑑の項目。未登録の植物は空のまま、近い別種へ割り当てない。 */
  plantId?: string;
  aliases: string[];
  /** 同じ名前で呼ばれる別の植物。混ぜない旨を表示する。 */
  distinctFrom?: { name: string; plantId?: string; note: string }[];
  /** 別の姿として関連付ける図鑑項目（例: ツクシとスギナ）。 */
  relatedPlantIds?: string[];
}

/** 食の材料。部位・段階・加工を主張ごとに保つ。 */
export interface FoodMaterial {
  id: string;
  subjectId: string;
  /** 例: 胞子茎、若葉、皮を剥いた若い茎。資料が部位を限定しない場合は null。 */
  part: string | null;
  /** 資料が示す試料・採取の条件。 */
  origin?: string;
}

/** 表示用の一つの主張。KnowledgeClaim に、読む人向けの文章と限定を添える。 */
export interface FoodClaim {
  claim: KnowledgeClaim;
  materialId: string;
  topic: FoodClaimTopic;
  facets: FoodFacet[];
  /** 料理・食べ方。例: 粕漬け、水炊き、草団子。 */
  dish?: string;
  title: string;
  /** 文章に残す、書き手・地域・試料の条件。 */
  attribution: string;
  text: string;
  /** この主張を超えて広げない範囲。 */
  limits: string[];
}

/** 訂正や撤回を、版のデータへ反映するための指示。 */
export type FoodClaimCorrection =
  | { kind: 'replace'; claimId: string; replacement: FoodClaim }
  | { kind: 'invalidate'; claimId: string; reason: string };

/** 公開用の一つの版。 */
export interface FoodKnowledgeSnapshot {
  version: string;
  sources: FoodSource[];
  subjects: FoodSubject[];
  materials: FoodMaterial[];
  claims: FoodClaim[];
}
