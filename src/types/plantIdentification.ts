import type { CandidateScore, IdentificationCandidate } from './observation';
import type { CapturedPhoto } from './capture';

export const TAXON_RANK_LABEL = { species: '種', genus: '属', family: '科' } as const;
export type PlantTaxonRank = keyof typeof TAXON_RANK_LABEL;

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

export function suggestNextPhoto(photos: readonly CapturedPhoto[]): NextPhotoHint {
  const organs = new Set(photos.map(({ organ }) => organ));
  if (!organs.has('whole') && !organs.has('auto')) return 'whole';
  if (!organs.has('leaf')) return 'leaf';
  if (!organs.has('flower')) return 'flower';
  return 'stem';
}
