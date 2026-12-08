import { normalizeForSearch } from '../../utils/kana';
import { validateKnowledgeClaim, type ClaimReviewStatus } from '../../types/knowledgeClaim';
import { validateSourceRefV2 } from '../../types/sourceRef';
import { FOOD_CLAIMS, FOOD_MATERIALS, FOOD_SOURCES, FOOD_SUBJECTS } from './seed';
import {
  FOOD_FACET_LABEL,
  FOOD_TOPIC_LABEL,
  type FoodClaim,
  type FoodClaimCorrection,
  type FoodFacet,
  type FoodKnowledgeSnapshot,
  type FoodSource,
  type FoodSubject,
} from './types';

export * from './types';

export const FOOD_KNOWLEDGE: FoodKnowledgeSnapshot = {
  version: '2026-12-08.1',
  sources: FOOD_SOURCES,
  subjects: FOOD_SUBJECTS,
  materials: FOOD_MATERIALS,
  claims: FOOD_CLAIMS,
};

/** 公開してよい状態。訂正・撤回・差し替えされた主張は表示の導出から外す。 */
const HIDDEN_STATUSES: readonly ClaimReviewStatus[] = ['rejected', 'superseded', 'invalidated', 'raw'];

export function isClaimPublishable(entry: FoodClaim): boolean {
  return !HIDDEN_STATUSES.includes(entry.claim.status);
}

/**
 * 主張・材料・出典の関係を検査する。型の必須欄の検査では見つからない
 * 参照の欠落や、材料と主張の対象の食い違いを返す。
 */
export function validateFoodKnowledge(snapshot: FoodKnowledgeSnapshot): string[] {
  const issues: string[] = [];
  const sources = new Map<string, FoodSource>();
  for (const source of snapshot.sources) {
    if (sources.has(source.id)) issues.push(`duplicate_source:${source.id}`);
    sources.set(source.id, source);
    for (const issue of validateSourceRefV2(source)) issues.push(`${source.id}:${issue}`);
    if (!source.readScope.trim()) issues.push(`${source.id}:read_scope_required`);
    if (!source.locator.trim()) issues.push(`${source.id}:locator_required`);
  }
  const subjects = new Map(snapshot.subjects.map((subject) => [subject.id, subject]));
  const materials = new Map(snapshot.materials.map((material) => [material.id, material]));
  const seen = new Set<string>();

  for (const entry of snapshot.claims) {
    const id = entry.claim.id;
    if (seen.has(id)) issues.push(`duplicate_claim:${id}`);
    seen.add(id);
    for (const issue of validateKnowledgeClaim(entry.claim)) issues.push(`${id}:${issue}`);

    const material = materials.get(entry.materialId);
    if (!material) {
      issues.push(`${id}:material_missing`);
      continue;
    }
    if (entry.claim.context.materialId !== entry.materialId) issues.push(`${id}:material_context_mismatch`);
    if (material.subjectId !== entry.claim.subjectId || !subjects.has(entry.claim.subjectId)) {
      issues.push(`${id}:subject_mismatch`);
    }
    for (const sourceRef of entry.claim.sourceRefIds) {
      const source = sources.get(sourceRef);
      if (!source) {
        issues.push(`${id}:source_missing:${sourceRef}`);
        continue;
      }
      // 主張の種類と資料の役割を合わせる。分類資料を食の主張の根拠にしない。
      const taxonomyOnly = source.scope.every((scope) => scope === 'taxonomy' || scope === 'nomenclature');
      if (entry.topic === 'taxon_link' && !source.scope.some((scope) => scope === 'taxonomy' || scope === 'nomenclature')) {
        issues.push(`${id}:taxon_claim_needs_taxonomy_source`);
      }
      if (entry.topic !== 'taxon_link' && taxonomyOnly) issues.push(`${id}:taxonomy_source_used_for_food_claim`);
    }
    if (entry.topic === 'taxon_link' && entry.facets.length > 0) issues.push(`${id}:taxon_link_has_taste_facets`);
    if (entry.topic === 'research' && entry.facets.length > 0) issues.push(`${id}:research_has_taste_facets`);
    if (!entry.text.trim() || !entry.attribution.trim()) issues.push(`${id}:display_text_required`);
    if (entry.limits.length === 0) issues.push(`${id}:limits_required`);
  }
  for (const material of snapshot.materials) {
    if (!subjects.has(material.subjectId)) issues.push(`${material.id}:subject_missing`);
  }
  return issues;
}

/**
 * 一つの主張の訂正・撤回を、新しい版のデータへ反映する。
 * 差し替えられた主張は superseded として残し（来歴を保つ）、置換後の主張だけを表示する。
 * 他の主張・材料・出典、および保存済みの観察は変えない。
 */
export function applyFoodCorrections(
  snapshot: FoodKnowledgeSnapshot,
  corrections: readonly FoodClaimCorrection[],
  version: string,
): FoodKnowledgeSnapshot {
  let claims = snapshot.claims;
  for (const correction of corrections) {
    if (!claims.some((entry) => entry.claim.id === correction.claimId)) {
      throw new Error(`Unknown food claim: ${correction.claimId}`);
    }
    claims = claims.flatMap((entry) => {
      if (entry.claim.id !== correction.claimId) return [entry];
      const status: ClaimReviewStatus = correction.kind === 'replace' ? 'superseded' : 'invalidated';
      const retired = { ...entry, claim: { ...entry.claim, status } };
      return correction.kind === 'replace' ? [retired, correction.replacement] : [retired];
    });
  }
  return { ...snapshot, version, claims };
}

export interface FoodMaterialView {
  part: string | null;
  origin?: string;
}

export interface FoodCard {
  claimId: string;
  subjectId: string;
  topicLabel: string;
  title: string;
  /** 「胞子茎・粕漬け」のように、対象の部位と料理を一行にしたもの。 */
  scopeLabel: string;
  attribution: string;
  text: string;
  limits: string[];
  facets: FoodFacet[];
  sources: { id: string; title: string; publisher?: string; url?: string; locator: string; readScope: string }[];
}

export interface FoodSubjectView {
  subject: FoodSubject;
  cards: FoodCard[];
  /** 名前の対応など、食の味・料理とは別の補足。 */
  notes: FoodCard[];
}

function scopeLabel(entry: FoodClaim, snapshot: FoodKnowledgeSnapshot): string {
  const material = snapshot.materials.find(({ id }) => id === entry.materialId);
  const part = material?.part ?? '部位は資料に記載なし';
  return [part, entry.dish].filter(Boolean).join('・');
}

export function buildFoodCard(entry: FoodClaim, snapshot: FoodKnowledgeSnapshot = FOOD_KNOWLEDGE): FoodCard {
  const sources = entry.claim.sourceRefIds.flatMap((id) => {
    const source = snapshot.sources.find((candidate) => candidate.id === id);
    return source
      ? [{ id, title: source.title, publisher: source.publisher, url: source.url, locator: source.locator, readScope: source.readScope }]
      : [];
  });
  return {
    claimId: entry.claim.id,
    subjectId: entry.claim.subjectId,
    topicLabel: FOOD_TOPIC_LABEL[entry.topic],
    title: entry.title,
    scopeLabel: scopeLabel(entry, snapshot),
    attribution: entry.attribution,
    text: entry.text,
    limits: entry.limits,
    facets: entry.facets,
    sources,
  };
}

export function getFoodSubjectViews(snapshot: FoodKnowledgeSnapshot = FOOD_KNOWLEDGE): FoodSubjectView[] {
  return snapshot.subjects
    .map((subject) => {
      const own = snapshot.claims.filter((entry) => isClaimPublishable(entry) && entry.claim.subjectId === subject.id);
      return {
        subject,
        cards: own.filter(({ topic }) => topic !== 'taxon_link').map((entry) => buildFoodCard(entry, snapshot)),
        notes: own.filter(({ topic }) => topic === 'taxon_link').map((entry) => buildFoodCard(entry, snapshot)),
      };
    })
    .filter(({ cards, notes }) => cards.length + notes.length > 0);
}

export function findFoodSubjectByPlantId(plantId: string, snapshot: FoodKnowledgeSnapshot = FOOD_KNOWLEDGE): FoodSubjectView | undefined {
  return getFoodSubjectViews(snapshot).find(({ subject }) => subject.plantId === plantId);
}

function normalizeScientific(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function findFoodSubjectByScientificName(name: string, snapshot: FoodKnowledgeSnapshot = FOOD_KNOWLEDGE): FoodSubjectView | undefined {
  const key = normalizeScientific(name);
  return getFoodSubjectViews(snapshot).find(({ subject }) => normalizeScientific(subject.scientificName) === key);
}

// ---------------------------------------------------------------- 検索

export interface FoodSearchInput {
  query?: string;
  /** 選んだ切り口すべてを、同じ一つの主張が持つ場合だけ一致とする。 */
  facets?: readonly FoodFacet[];
}

export type FoodMatchKind = 'browse' | 'name' | 'text' | 'facet';

export interface FoodSearchResult {
  view: FoodSubjectView;
  matchKind: FoodMatchKind;
  /** 一致した主張だけ。名前で見つかった場合は全ての主張。 */
  matched: FoodCard[];
  /** 一致の理由。検索結果の読み上げ・表示に使う。 */
  reason: string;
}

function includesNormalized(haystacks: readonly (string | undefined)[], needles: readonly string[]): boolean {
  const keys = haystacks.filter((value): value is string => !!value).map((value) => normalizeForSearch(value));
  return needles.every((needle) => keys.some((key) => key.includes(needle)));
}

export function searchFood(input: FoodSearchInput, snapshot: FoodKnowledgeSnapshot = FOOD_KNOWLEDGE): FoodSearchResult[] {
  const words = normalizeForSearch(input.query ?? '').split(/\s+/).filter(Boolean);
  const facets = input.facets ?? [];
  const results: FoodSearchResult[] = [];

  for (const view of getFoodSubjectViews(snapshot)) {
    const { subject } = view;
    const subjectNames = [subject.name, subject.scientificName, ...subject.aliases];
    const nameMatch = words.length > 0 && includesNormalized(subjectNames, words);
    // 切り口の絞込みは、一つの主張が全条件を満たすかで見る。別の料理・部位の主張を混ぜない。
    const candidates = view.cards.filter((card) => facets.every((facet) => card.facets.includes(facet)));

    if (facets.length > 0) {
      const matched = candidates.filter((card) => words.length === 0
        || nameMatch
        || includesNormalized([card.text, card.scopeLabel, card.title], words));
      if (matched.length === 0) continue;
      results.push({
        view,
        matchKind: 'facet',
        matched,
        reason: `${facets.map((facet) => FOOD_FACET_LABEL[facet]).join('・')}の記録: ${matched.map((card) => card.scopeLabel).join('、')}`,
      });
    } else if (words.length === 0) {
      results.push({ view, matchKind: 'browse', matched: view.cards, reason: '' });
    } else if (nameMatch) {
      results.push({ view, matchKind: 'name', matched: view.cards, reason: '名前・別名・学名が一致' });
    } else {
      const matched = view.cards.filter((card) => includesNormalized([card.text, card.scopeLabel, card.title], words));
      if (matched.length > 0) {
        results.push({ view, matchKind: 'text', matched, reason: `本文に一致: ${matched.map((card) => card.scopeLabel).join('、')}` });
      }
    }
  }
  return results;
}

// ---------------------------------------------------------------- 共有・読み上げ

/** 共有する文字列。部位・料理・書き手の条件と出典を落とさない。 */
export function foodCardShareText(subjectName: string, card: FoodCard): string {
  const source = card.sources[0];
  return [
    `${subjectName}｜${card.title}`,
    `対象: ${card.scopeLabel}`,
    card.text,
    `記録: ${card.attribution}`,
    source ? `出典: ${source.title}${source.url ? ` ${source.url}` : ''}` : '',
    '写真の植物が食べられるかどうかを示すものではありません。',
  ].filter(Boolean).join('\n');
}

export function foodCardAccessibilityLabel(card: FoodCard): string {
  return `${card.topicLabel}。${card.title}。対象は${card.scopeLabel}。${card.text}`;
}
