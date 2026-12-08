import { COMPARISON_PAIRS, selectCaptureGuidance } from '../comparisonFeatures';
import { getPlantById } from '../plants';

describe('追加撮影の比較特徴（C2）', () => {
  it('組の図鑑IDは実在し、全ての特徴に出典URLがある', () => {
    for (const pair of COMPARISON_PAIRS) {
      for (const member of pair.members) {
        if (member.plantId) expect(getPlantById(member.plantId)?.nameLatin).toBe(member.scientificName);
      }
      expect(pair.sources.length).toBeGreaterThan(0);
      for (const feature of pair.features) {
        expect(feature.sourceUrls.length).toBeGreaterThan(0);
        for (const url of feature.sourceUrls) expect(url).toMatch(/^https:\/\//);
        expect(feature.caution.length).toBeGreaterThan(0);
      }
    }
  });

  it('候補が組に入るときだけ案内し、撮影済みの部位は繰り返さない', () => {
    const input = { candidates: [{ plantId: 'p008' }, { plantId: 'p065' }], takenOrgans: [] as const };
    expect(selectCaptureGuidance(input)?.feature.organ).toBe('leaf');
    expect(selectCaptureGuidance({ ...input, takenOrgans: ['leaf'] })?.feature.organ).toBe('stem');
    expect(selectCaptureGuidance({ ...input, takenOrgans: ['leaf', 'stem'] })).toBeUndefined();
  });

  it('候補が一つだけ、または別の組の片方だけなら一般の案内に任せる', () => {
    expect(selectCaptureGuidance({ candidates: [{ plantId: 'p008' }], takenOrgans: [] })).toBeUndefined();
    expect(selectCaptureGuidance({ candidates: [{ plantId: 'p008' }, { plantId: 'p026' }], takenOrgans: [] })).toBeUndefined();
  });

  it('図鑑にない相手は学名で組に加わる', () => {
    const guidance = selectCaptureGuidance({
      candidates: [{ plantId: 'p026' }, { scientificName: 'Euphorbia maculata' }],
      takenOrgans: ['whole'],
    });
    expect(guidance?.pairId).toBe('suberihiyu-konishikisou');
    expect(guidance?.feature.caution).toContain('ありません');
    expect(guidance?.stopWhen.join()).toContain('操作は頼みません');
  });

  it('案内の文章は判定を断定せず、資料にない違いを述べない', () => {
    for (const pair of COMPARISON_PAIRS) {
      for (const feature of pair.features) {
        expect(feature.prompt).not.toMatch(/食べられ|安全|毒がない|判定できます/);
      }
    }
  });
});
