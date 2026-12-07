// Subject Router (v3 §12, PR23).
//
/** Honest, category-level guidance — never a fabricated per-image specific. */
export const SUBJECT_CATEGORY_GUIDANCE = {
  vascular_plant: '',
  bryophyte: '',
  plant_alga: '',
  moss_or_lichen: 'コケと地衣類を見分けるには、同じ場所の全体と、表面の粒や小さな葉が分かる写真を追加してください。',
  algae: '藻類のように見えます。緑藻・紅藻の候補は、全体や枝分かれが見える写真から確認できます。',
  dead_or_processed_plant: '枯れた植物、または加工された植物の可能性があります。特定が難しいため、生きた状態の全体・葉・花の写真を追加してください。',
  mushroom: 'キノコの可能性があります。植物識別の対象外です。',
  insect: '昆虫の可能性があります。植物識別の対象外です。',
  animal: '動物の可能性があります。植物識別の対象外です。',
  food_or_processed: '食材・加工品の可能性があります。植物識別の対象外です。',
  artificial_object: '植物ではなく人工物のようです。',
  multiple_subjects: '複数の被写体が写っている可能性があります。1つの植物にズームして撮り直すと精度が上がります。',
  unclear: '画像から判定できませんでした。明るい場所で、葉や花がはっきり写るように撮り直してください。',
};

export type SubjectCategory = keyof typeof SUBJECT_CATEGORY_GUIDANCE;
export type PlantSubject = 'vascular_plant' | 'bryophyte' | 'plant_alga';

export const SUBJECT_CATEGORY_LABEL: Record<SubjectCategory, string> = {
  vascular_plant: '植物',
  bryophyte: 'コケ植物',
  plant_alga: '緑藻・紅藻',
  moss_or_lichen: 'コケ・地衣類',
  algae: '藻類',
  dead_or_processed_plant: '枯れた植物・加工品',
  mushroom: 'キノコ',
  insect: '昆虫',
  animal: '動物',
  food_or_processed: '食材・加工品',
  artificial_object: '人工物',
  multiple_subjects: '複数の被写体',
  unclear: '判定不能',
};
