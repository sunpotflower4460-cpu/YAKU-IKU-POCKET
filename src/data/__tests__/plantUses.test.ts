import { getPlantUses, FOOD_USE_OVERRIDE } from '../plantUses';
import { PLANTS, getPlantById } from '../plants';
import { isAuthoritativeSourceUrl } from '../../utils/sourceRefValidation';

describe('getPlantUses (PR22, honesty policy)', () => {
  it('includes the universal observe/press activities for every plant', () => {
    const plant = getPlantById('p001')!;
    const uses = getPlantUses(plant);
    expect(uses.some((u) => u.category === 'ecology')).toBe(true);
    expect(uses.some((u) => u.category === 'decoration')).toBe(true);
  });

  it('surfaces use tags as unverified culture content, never as a medical claim', () => {
    const plant = getPlantById('p001')!;
    const uses = getPlantUses(plant);
    const culture = uses.find((u) => u.category === 'culture')!;
    expect(culture.evidenceLevel).toBe('unverified');
    expect(culture.summary).toContain(plant.effects[0]);
    expect(culture.warnings.some((w) => w.includes('出典は確認していません'))).toBe(true);
  });

  it('never fabricates preparation steps — the food category (if present) says data is pending, not a recipe', () => {
    const greenPlant = getPlantById('p001')!; // GREEN danger
    const uses = getPlantUses(greenPlant);
    const food = uses.find((u) => u.category === 'food');
    expect(food).toBeDefined();
    expect(food!.preparation).toBeUndefined();
    expect(food!.summary).toContain('準備中');
  });

  it('does not offer a food-category card for RED (dangerous) plants', () => {
    const dangerousPlant = getPlantById('p024')!; // トリカブト, RED
    const uses = getPlantUses(dangerousPlant);
    expect(uses.some((u) => u.category === 'food')).toBe(false);
  });

  it('restricts food-category allowedOrigins to store-bought/verified-home-grown, never wild sourcing', () => {
    const greenPlant = getPlantById('p001')!;
    const uses = getPlantUses(greenPlant);
    const food = uses.find((u) => u.category === 'food');
    expect(food!.allowedOrigins).not.toContain('wild_observed');
    expect(food!.allowedOrigins).not.toContain('wild_collected');
  });

  it('surfaces a real, cited dish name for every FOOD_USE_OVERRIDE entry, on an authoritative .go.jp/.lg.jp source (PR32/33)', () => {
    // Iterates FOOD_USE_OVERRIDE's own keys (not one hardcoded plant) so a future
    // entry with a weak or non-government citation fails this test automatically —
    // uses the same isAuthoritativeSourceUrl policy as plantDefinitions.test.ts's
    // SOURCE_REFS_OVERRIDE check, so the two never drift apart.
    for (const [plantId, override] of Object.entries(FOOD_USE_OVERRIDE)) {
      const plant = getPlantById(plantId)!;
      const uses = getPlantUses(plant);
      const food = uses.find((u) => u.category === 'food')!;
      expect(food.summary).not.toContain('準備中');
      expect(food.summary).toBe(override.summary);
      expect(food.evidenceLevel).toBe('official_guidance');
      expect(food.sourceRefs.length).toBeGreaterThan(0);
      for (const ref of food.sourceRefs) {
        expect(isAuthoritativeSourceUrl(ref)).toBe(true);
      }
    }
  });

  it('never claims a food use for a species legally treated as a crude drug, not a food (PR32)', () => {
    const gennoshoko = getPlantById('p031')!; // ゲンノショウコ, GREEN danger but not a food ingredient
    const uses = getPlantUses(gennoshoko);
    const food = uses.find((u) => u.category === 'food')!;
    expect(food.summary).not.toContain('準備中');
    expect(food.summary).toContain('生薬');
    expect(food.preparation).toBeUndefined();
  });

  it('never suggests picking or pressing a plant that carries a caution level', () => {
    for (const plant of PLANTS.filter((item) => item.danger !== 'GREEN')) {
      const card = getPlantUses(plant).find((use) => use.category === 'decoration')!;
      expect(card.title).not.toContain('押し花');
      expect(card.summary).toContain('触れたり摘んだりせず');
    }
  });
});
