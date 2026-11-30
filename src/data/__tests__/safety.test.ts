import { getPlantById } from '../plants';
import { DANGEROUS_LOOKALIKES, getSafetyWarnings, hasDangerousLookalike } from '../safety';

describe('safety look-alike rule engine', () => {
  it('flags セリ (p008) as having a deadly look-alike (ドクゼリ)', () => {
    const warnings = getSafetyWarnings('p008');
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some((w) => w.name === 'ドクゼリ' && w.severity === 'high_risk')).toBe(true);
    expect(hasDangerousLookalike('p008')).toBe(true);
  });

  it('flags ノビル (p007) and ヨモギ (p002) as risky', () => {
    expect(hasDangerousLookalike('p007')).toBe(true);
    expect(hasDangerousLookalike('p002')).toBe(true);
  });

  it.each(['p040', 'p041'])('links %s to the official イヌサフラン look-alike warning', (plantId) => {
    expect(getSafetyWarnings(plantId)).toContainEqual(expect.objectContaining({
      name: 'イヌサフラン',
      inDbId: 'p039',
      severity: 'high_risk',
      sourceUrl: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000058791.html',
    }));
  });

  it.each([
    ['h039', 'チョウセンアサガオ'],
    ['h056', 'チョウセンアサガオ'],
    ['p040', 'イヌサフラン'],
    ['p041', 'イヌサフラン'],
    ['p008', 'タガラシ'],
    ['p007', 'ヒガンバナ'],
    ['p031', 'トリカブト'],
    ['p002', 'トリカブト'],
    ['h038', 'ドクゼリ'],
    ['h036', 'キダチタバコ'],
    ['h016', 'シキミ'],
  ])('backs the %s pairing with %s by a public-agency page', (plantId, name) => {
    const warning = getSafetyWarnings(plantId).find((w) => w.name === name);
    expect(warning?.severity).toBe('high_risk');
    expect(warning?.sourceUrl).toMatch(/^https:\/\/[^/]*(mhlw\.go\.jp|metro\.tokyo\.lg\.jp)\//);
  });

  it('never claims incidents for a pairing without a source', () => {
    for (const warning of Object.values(DANGEROUS_LOOKALIKES).flat()) {
      if (warning.sourceUrl) continue;
      expect(warning.note).toContain('公的資料でこの組み合わせは確認できていません');
      expect(warning.note).not.toMatch(/報告|事故|死亡/);
    }
  });

  it('only references catalogued dangerous plants', () => {
    for (const [plantId, warnings] of Object.entries(DANGEROUS_LOOKALIKES)) {
      expect(getPlantById(plantId)).toBeDefined();
      for (const warning of warnings) {
        if (!warning.inDbId) continue;
        expect(getPlantById(warning.inDbId)?.name).toBe(warning.name);
      }
    }
  });

  it('returns no warnings for a plant without catalogued look-alikes', () => {
    expect(getSafetyWarnings('p001')).toEqual([]);
    expect(hasDangerousLookalike('p001')).toBe(false);
  });

  it('returns empty for an unknown id (never throws)', () => {
    expect(getSafetyWarnings('does-not-exist')).toEqual([]);
  });
});
