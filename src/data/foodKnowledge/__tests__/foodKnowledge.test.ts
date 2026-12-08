import { FOOD_COMPOSITION, getFoodCompositionForPlant, selectCompositionRows } from '../composition';
import {
  FOOD_KNOWLEDGE,
  applyFoodCorrections,
  findFoodSubjectByPlantId,
  findFoodSubjectByScientificName,
  foodCardShareText,
  getFoodSubjectViews,
  searchFood,
  validateFoodKnowledge,
  type FoodClaim,
} from '../index';
import { FOOD_PROVENANCE } from '../seed';
import { validateKnowledgeProvenance } from '../../../types/provenance';
import { PLANTS } from '../../plants';

// 無根拠な断定の意味を検査する（語の一致だけに頼らない）: 写真の植物への食用の保証・安全の断定。
const UNSUPPORTED_ASSURANCE = /食べられます|食べて(大丈夫|よい|問題ない)|安全に(食べ|摂取|収穫)|安心して食べ|誰でも食べ|毒はありません|認識精度/;

describe('食知識データの関係の検査', () => {
  it('主張・材料・出典の関係に欠落がない', () => {
    expect(validateFoodKnowledge(FOOD_KNOWLEDGE)).toEqual([]);
    expect(validateKnowledgeProvenance(FOOD_PROVENANCE)).toEqual([]);
  });

  it('図鑑IDを持つ対象は、実在する項目の学名と対応している', () => {
    for (const { plantId, scientificName, name } of FOOD_KNOWLEDGE.subjects) {
      if (!plantId) continue;
      const plant = PLANTS.find(({ id }) => id === plantId);
      expect(plant).toBeDefined();
      // 旧学名で登録された項目は、別名として食の対象にも残してある。
      const known = [plant!.nameLatin, ...FOOD_KNOWLEDGE.subjects.find((s) => s.plantId === plantId)!.aliases];
      expect([scientificName, ...known].some((n) => n.toLowerCase().includes(plant!.nameLatin.split(' ')[1].toLowerCase()))).toBe(true);
      expect(name.length).toBeGreaterThan(0);
    }
  });

  it('分類資料を味・料理の根拠にした主張を検出する', () => {
    const bad: FoodClaim = {
      ...FOOD_KNOWLEDGE.claims[0],
      claim: { ...FOOD_KNOWLEDGE.claims[0].claim, sourceRefIds: FOOD_KNOWLEDGE.claims.find((c) => c.topic === 'taxon_link')!.claim.sourceRefIds },
    };
    const issues = validateFoodKnowledge({ ...FOOD_KNOWLEDGE, claims: [bad] });
    expect(issues.some((issue) => issue.includes('taxonomy_source_used_for_food_claim'))).toBe(true);
  });

  it('存在しない出典・材料を検出する', () => {
    const base = FOOD_KNOWLEDGE.claims[0];
    const missingSource = { ...base, claim: { ...base.claim, sourceRefIds: ['yaku:source:nope' as never] } };
    const missingMaterial = { ...base, materialId: 'nope' };
    expect(validateFoodKnowledge({ ...FOOD_KNOWLEDGE, claims: [missingSource] }).join()).toContain('source_missing');
    expect(validateFoodKnowledge({ ...FOOD_KNOWLEDGE, claims: [missingMaterial] }).join()).toContain('material_missing');
  });

  it('掲載文に禁止表現・味の点数・調理の分量を含めない', () => {
    for (const entry of FOOD_KNOWLEDGE.claims) {
      const text = [entry.title, entry.text, entry.attribution, ...entry.limits].join('\n');
      expect(text).not.toMatch(UNSUPPORTED_ASSURANCE);
      expect(text).not.toMatch(/\d+\s*(分|秒|g|ml|度|℃|点)/);
    }
  });
});

describe('B1 表示の導出', () => {
  it('撮影や観察の記録がなくても、図鑑IDから食の知識を読める', () => {
    const tsukushi = findFoodSubjectByPlantId('p009');
    expect(tsukushi?.cards.map(({ title }) => title)).toEqual(['胞子の残り方と苦味', '粕漬けで楽しむ歯ごたえ']);
    for (const card of tsukushi!.cards) {
      expect(card.sources.length).toBeGreaterThan(0);
      expect(card.sources[0].locator).toBeTruthy();
    }
  });

  it('ツクシの味と料理を、スギナ（栄養茎）の項目へ転記しない', () => {
    expect(findFoodSubjectByPlantId('p005')).toBeUndefined();
    expect(findFoodSubjectByPlantId('p009')?.subject.relatedPlantIds).toContain('p005');
  });

  it('同名別植物を混ぜない: 七草のホトケノザはp068、p023とp069は別', () => {
    const view = findFoodSubjectByPlantId('p068')!;
    expect(view.subject.distinctFrom?.map(({ plantId }) => plantId)).toEqual(['p023', 'p069']);
    expect(findFoodSubjectByPlantId('p023')).toBeUndefined();
    expect(findFoodSubjectByPlantId('p069')).toBeUndefined();
  });

  it('図鑑にない食文化は、近い別種へ割り当てず単独で掲載する', () => {
    const view = findFoodSubjectByScientificName('Pseudognaphalium affine')!;
    expect(view.subject.plantId).toBeUndefined();
    expect(view.cards.map(({ scopeLabel }) => scopeLabel)).toEqual(['部位は資料に記載なし・水炊き', '若葉・草団子']);
    expect(view.notes).toHaveLength(1);
  });

  it('部位の記載がない記録も、その状態を保ったまま読める', () => {
    const card = findFoodSubjectByScientificName('Pseudognaphalium affine')!.cards[0];
    expect(card.scopeLabel).toContain('部位は資料に記載なし');
    expect(card.limits.join()).toContain('毛');
  });

  it('イタドリの研究結果を、味の記録や家庭の手順として扱わない', () => {
    const view = findFoodSubjectByPlantId('p019')!;
    const research = view.cards.find(({ topicLabel }) => topicLabel === '研究の結果')!;
    expect(research.facets).toEqual([]);
    expect(research.scopeLabel).toContain('皮と節を除いた若芽の茎');
    expect(research.text).toContain('別の研究');
  });

  it('共有文字列に部位・料理・書き手と出典を残す', () => {
    const view = findFoodSubjectByPlantId('p009')!;
    const text = foodCardShareText(view.subject.name, view.cards[1]);
    expect(text).toContain('対象: 胞子茎（穂を残す）・粕漬け');
    expect(text).toContain('愛媛県西予市');
    expect(text).toContain('https://gn.nbkbooks.com/?p=5991');
    expect(text).toContain('食べられるかどうかを示すものではありません');
  });
});

describe('B2 見つける', () => {
  it('名前・別名・ひらがなで見つかる', () => {
    expect(searchFood({ query: 'つくし' }).map(({ view }) => view.subject.id)).toEqual(['subject-tsukushi']);
    expect(searchFood({ query: '母子草' })[0].view.subject.id).toBe('subject-hahakogusa');
  });

  it('「七草」「ホトケノザ」はコオニタビラコを示し、別の植物の説明を添える', () => {
    const [result] = searchFood({ query: 'ホトケノザ' });
    expect(result.view.subject.plantId).toBe('p068');
    expect(result.view.subject.distinctFrom?.[0].note).toContain('別の植物');
  });

  it('味の絞込みは、その味を持つ主張のある対象だけに一致する', () => {
    const bitter = searchFood({ facets: ['bitter'] });
    expect(bitter.map(({ view }) => view.subject.id).sort()).toEqual(['subject-kootabirako', 'subject-tsukushi']);
    expect(bitter.every(({ matchKind }) => matchKind === 'facet')).toBe(true);
  });

  it('複数の絞込みは同じ一つの主張で照合する（歯ごたえ＋甘みは粕漬けだけ）', () => {
    const [result] = searchFood({ facets: ['crunchy', 'sweet'] });
    expect(result.view.subject.id).toBe('subject-tsukushi');
    expect(result.matched.map(({ scopeLabel }) => scopeLabel)).toEqual(['胞子茎（穂を残す）・粕漬け']);
  });

  it('別々の主張にまたがる条件の組合せは一致にしない（イタドリ: 歯ごたえ＋苦味）', () => {
    expect(searchFood({ query: 'イタドリ', facets: ['crunchy', 'bitter'] })).toEqual([]);
    expect(searchFood({ facets: ['sweet', 'fibrous'] })).toEqual([]);
  });

  it('名前と味を重ねると、その対象のその味の主張だけを返す', () => {
    const results = searchFood({ query: 'ツクシ', facets: ['bitter'] });
    expect(results[0].matched).toHaveLength(2);
    expect(searchFood({ query: 'イタドリ', facets: ['bitter'] })).toEqual([]);
  });

  it('本文に一致した結果は、名前の一致と区別する', () => {
    const [result] = searchFood({ query: '粕漬け' });
    expect(result.matchKind).toBe('text');
    expect(result.reason).toContain('粕漬け');
  });

  it('0件の検索は空を返す', () => {
    expect(searchFood({ query: 'まったくない名前' })).toEqual([]);
  });
});

describe('U1 訂正・撤回', () => {
  const target = FOOD_KNOWLEDGE.claims.find(({ claim }) => claim.id.endsWith('TASTE5-F02-C04'))!;

  it('一つの主張の訂正が、本文・検索・共有文字列へ同じ版で届く', () => {
    const replacement: FoodClaim = {
      ...target,
      claim: { ...target.claim, id: 'yaku:claim:TASTE5-F02-C04-r2' as never, status: 'source_validated' },
      text: '訂正後の本文。粕漬けの歯ごたえを楽しむ地域の食べ方が紹介されています。',
      facets: ['crunchy'],
    };
    const next = applyFoodCorrections(FOOD_KNOWLEDGE, [{ kind: 'replace', claimId: target.claim.id, replacement }], '2026-12-08.2');
    expect(validateFoodKnowledge(next)).toEqual([]);

    const view = getFoodSubjectViews(next).find(({ subject }) => subject.id === 'subject-tsukushi')!;
    expect(view.cards.map(({ text }) => text)).toContain(replacement.text);
    expect(view.cards.map(({ text }) => text)).not.toContain(target.text);
    // 検索の切り口も訂正後の主張から導出される（甘みは外れる）。
    expect(searchFood({ facets: ['sweet'] }, next)).toEqual([]);
    expect(searchFood({ facets: ['sweet'] })).toHaveLength(1);
    // 無関係な主張は変わらない。
    const before = getFoodSubjectViews(FOOD_KNOWLEDGE).find(({ subject }) => subject.id === 'subject-itadori')!;
    const after = getFoodSubjectViews(next).find(({ subject }) => subject.id === 'subject-itadori')!;
    expect(after).toEqual(before);
    // 来歴として古い主張は残るが、公開の導出からは外れる。
    expect(next.claims.find(({ claim }) => claim.id === target.claim.id)?.claim.status).toBe('superseded');
    expect(FOOD_KNOWLEDGE.claims.find(({ claim }) => claim.id === target.claim.id)?.claim.status).toBe('source_validated');
  });

  it('撤回した主張は表示・検索から外れ、他の主張は残る', () => {
    const next = applyFoodCorrections(FOOD_KNOWLEDGE, [{ kind: 'invalidate', claimId: target.claim.id, reason: '原資料の撤回' }], '2026-12-08.2');
    const view = getFoodSubjectViews(next).find(({ subject }) => subject.id === 'subject-tsukushi')!;
    expect(view.cards).toHaveLength(1);
    expect(searchFood({ query: '粕漬け' }, next)).toEqual([]);
  });

  it('存在しない主張の訂正は失敗する', () => {
    expect(() => applyFoodCorrections(FOOD_KNOWLEDGE, [{ kind: 'invalidate', claimId: 'x', reason: '' }], 'v')).toThrow();
  });

  it('全ての主張を失った対象は、一覧から外れる', () => {
    const ids = FOOD_KNOWLEDGE.claims.filter(({ claim }) => claim.subjectId === 'subject-itadori').map(({ claim }) => claim.id);
    const next = applyFoodCorrections(FOOD_KNOWLEDGE, ids.map((claimId) => ({ kind: 'invalidate' as const, claimId, reason: 'test' })), 'v');
    expect(getFoodSubjectViews(next).some(({ subject }) => subject.id === 'subject-itadori')).toBe(false);
  });
});

describe('N1 食品成分表の補足', () => {
  it('フキは葉柄と花序、生とゆでの4行を分けて保つ', () => {
    const group = getFoodCompositionForPlant('p011')!;
    expect(group.rows.map(({ foodNumber }) => foodNumber)).toEqual(['06256', '06257', '06258', '06259']);
    expect(selectCompositionRows(group, '葉柄').map(({ state }) => state)).toEqual(['生', 'ゆで']);
    expect(selectCompositionRows(group, '花序').map(({ refusePercent }) => refusePercent)).toEqual([2, 0]);
  });

  it('食品番号を植物の分類IDとして使わず、生の行を生食の推奨にしない', () => {
    const group = FOOD_COMPOSITION[0];
    expect(group.scopeNote).toContain('生で食べてよいことを示すものではありません');
    expect(group.scopeNote).toContain('成分値は未掲載');
    expect(group.plantId).toBe('p011');
    for (const row of group.rows) expect(row.foodNumber).toMatch(/^\d{5}$/);
  });

  it('ゆでの試料の調理条件を、安全な処理手順として扱わない', () => {
    const boiled = getFoodCompositionForPlant('p011')!.rows.filter(({ state }) => state === 'ゆで');
    for (const row of boiled) expect(row.sampleMethod).toContain('成分表の試料の調理');
  });
});
