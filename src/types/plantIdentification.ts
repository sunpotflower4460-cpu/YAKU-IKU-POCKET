import type { CandidateScore, IdentificationCandidate } from './observation';
import type { CapturedPhoto } from './capture';
import type { SubjectCategory } from './subject';

export const TAXON_RANK_LABEL = { subspecies: '亜種', variety: '変種', form: '品種（分類）', species: '種', genus: '属', family: '科' } as const;
export type PlantTaxonRank = keyof typeof TAXON_RANK_LABEL;
export type PlantTaxonScope = 'species' | 'genus' | 'family';

export interface ReferencedPlantTaxon {
  id: string;
  rank: PlantTaxonRank;
  scientificName: string;
  japaneseName?: string;
}

export interface TaxonIdentificationCandidate {
  plant?: never;
  taxon: ReferencedPlantTaxon;
  score: CandidateScore;
  reason?: never;
}

export type PlantScanCandidate = IdentificationCandidate | TaxonIdentificationCandidate;

export type VisionProvider = 'plantnet' | 'claude';

export const PHOTO_ISSUE_LABEL = {
  too_small: '解像度が足りません',
  too_dark: '暗くて特徴が見えません',
  too_bright: '明るすぎて特徴が見えません',
  detail_missing: '輪郭や葉脈などの細部が見えません',
  duplicate: '同じ写真が含まれています',
  unreadable: '写真を読み取れませんでした',
} as const;

export type PhotoIssue = { photoIndex: number; kind: keyof typeof PHOTO_ISSUE_LABEL };

export const RETAKE_PHOTO_GUIDANCE: Record<PhotoIssue['kind'], string> = {
  too_small: '植物が画面に大きく入る位置から、葉や茎にピントを合わせます。',
  too_dark: '葉や茎の色が見える明るさで、撮影する向きを少し変えてみてください。',
  too_bright: '光が強い場合は、反射で白くなった部分が見える角度から撮ります。',
  detail_missing: '手を止めて、葉のふちや葉脈にピントが合ったところで撮ります。',
  duplicate: '同じ株を少し横から撮るか、別の葉・花・実を写します。',
  unreadable: '同じ植物をもう一度撮影して、この写真と入れ替えます。',
};

export type IdentificationLimit = 'different_candidates' | 'name_unverified' | 'ambiguous_name' | 'lookalike';

export type IdentificationReview = {
  providers: VisionProvider[];
  mode: 'agreement' | 'single' | 'broader';
  limitedBy?: IdentificationLimit;
  /** Local catalog IDs whose risk information is relevant to the compared candidates. */
  cautionPlantIds: string[];
};

export type PlantIdentificationOutcome = (
  | { status: 'identified'; candidates: [PlantScanCandidate, ...PlantScanCandidate[]]; nextPhoto?: NextPhotoHint; review: IdentificationReview }
  | { status: 'unidentified'; nextPhoto: NextPhotoHint; reason?: IdentificationLimit; cautionPlantIds?: string[] }
  | { status: 'catalogue_unavailable'; nextPhoto: NextPhotoHint; cautionPlantIds?: string[] }
  | { status: 'photo_quality' }
  | { status: 'invalid_photo'; photoIndex: number }
  | { status: 'out_of_scope'; category: SubjectCategory; guidance: string }
) & { excludedPhotos?: PhotoIssue[] };

export function scanCandidateId(candidate: PlantScanCandidate): string {
  return candidate.plant ? candidate.plant.id : `col:${candidate.taxon.id}`;
}

export const NEXT_PHOTO_GUIDANCE = {
  whole: '株全体が入るように少し引いて、葉や茎のつき方が見える写真を撮ってください。',
  leaf: '葉のふちと、葉が茎につくところが一緒に写るように近づいてください。',
  flower: '花があれば正面から形を撮ります。花がなければ、葉が茎につくところも手がかりになります。',
  fruit: '実があれば、形と枝へのつき方を撮ります。実がなければ、枝先と葉が入る角度で撮ってください。',
  bark: '幹があれば、樹皮の模様が分かる距離から撮ってください。',
  stem: '茎に葉が並ぶ様子が分かるように、少し横から撮ってください。',
  leaf_underside: '葉の裏側が見える位置から、葉の模様にピントを合わせてください。',
  fern_underside: '葉の裏側が見える位置から、胞子がつく部分を撮ってください。',
  close_up: '同じ株の細部が見えるよう、ピントが合う範囲で近づいてください。',
} as const;

export type NextPhotoHint = keyof typeof NEXT_PHOTO_GUIDANCE;

export function suggestNextPhoto(photos: readonly Pick<CapturedPhoto, 'organ'>[]): NextPhotoHint {
  const organs = new Set(photos.map(({ organ }) => organ));
  if (!organs.has('whole') && !organs.has('auto')) return 'whole';
  if (!organs.has('leaf')) return 'leaf';
  if (!organs.has('flower')) return 'flower';
  return 'stem';
}
