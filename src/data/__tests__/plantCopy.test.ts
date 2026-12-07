import { PLANTS } from '../plants';
import { PLANT_USE_TAGS } from '../plantUseTags';

// Release gate (APP_STORE_RELEASE_FINALIZATION.md §4.1): treatment-style
// wording must not silently return to the catalog.
const HEALTH_CLAIM =
  /効果|効能|薬効|改善|治療|治る|予防|緩和|抗菌|抗炎症|抗酸化|抗アレルギー|消炎|鎮静|鎮痛|利尿|咳止め|去痰|解毒|デトックス|滋養|強壮|免疫|健胃|整腸|作用|健康(?:に|維持)|薬用|民間療法/;
// "食用と判断しない…" is a warning against eating, so it stays allowed.
const EATING_PROMPT = /食べられ|食べやす|食用(?!と判断)/;

describe('plant catalog copy', () => {
  it.each(PLANTS.map((plant) => [plant.id, plant] as const))('%s uses only reviewed use tags', (_id, plant) => {
    for (const tag of plant.effects) expect(PLANT_USE_TAGS).toContain(tag);
    expect(new Set(plant.effects).size).toBe(plant.effects.length);
  });

  it.each(PLANTS.map((plant) => [plant.id, plant] as const))('%s makes no health or eating claim', (_id, plant) => {
    for (const text of [plant.description, plant.habitat, plant.warningNote ?? '']) {
      expect(text).not.toMatch(HEALTH_CLAIM);
      expect(text).not.toMatch(EATING_PROMPT);
    }
  });
});
