/**
 * The only labels allowed in `Plant.effects`.
 *
 * They describe how a plant appears in daily life and culture. They are not
 * claims about the body: no symptom, treatment, or health benefit may be added
 * here (docs/APP_STORE_RELEASE_FINALIZATION.md §4.1). The assignment per plant
 * is editorial and has no per-entry source yet.
 */
export const PLANT_USE_TAGS = [
  '料理の香りづけ',
  '薬味の文化',
  'お茶の素材',
  '香りを楽しむ文化',
  '観賞・季節の花',
  '食材として流通',
  '山菜文化に登場',
  '生薬の歴史に登場',
  '菓子づくりの素材',
  '色づけの素材',
  '甘味料の素材',
  '行事・暮らしの文化',
] as const;

export type PlantUseTag = (typeof PLANT_USE_TAGS)[number];
