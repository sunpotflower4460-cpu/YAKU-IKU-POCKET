import {
  comparePairedRuns,
  computePrimaryMetrics,
  findHoldoutLeaks,
  planRequests,
  type EvaluationObservation,
  type EvaluationRun,
} from '../identifyEvaluation';

// 仮想データ。集計の検算用で、識別精度の実測ではない。
function obs(id: string, photoCount: number, extra: Partial<EvaluationObservation> = {}): EvaluationObservation {
  return {
    observationId: id,
    photos: Array.from({ length: photoCount }, (_, i) => ({ photoId: `${id}-p${i + 1}`, organ: 'leaf', licenseCode: 'cc-by' })),
    labelRank: 'species',
    labelName: `Species ${id}`,
    split: 'development',
    usedForTuning: false,
    ...extra,
  };
}

function run(id: string, outcome: EvaluationRun['outcome']): EvaluationRun {
  return { observationId: id, mode: 'single_per_photo', inputPhotoIds: [`${id}-p1`], modelVersion: 'fixture', outcome };
}

describe('要求数の計画', () => {
  const set = [obs('a', 3), obs('b', 2, { sameIndividualBasis: '同一撮影セッション' }), obs('c', 0)];

  it('単画像入力は写真ごとに数え、複数写真入力は同一個体の根拠がある観察だけを数える', () => {
    expect(planRequests(set, 'single_per_photo').requests).toHaveLength(5);
    const multi = planRequests(set, 'multi_same_individual');
    expect(multi.requests).toEqual([{ observationId: 'b', mode: 'multi_same_individual', photoIds: ['b-p1', 'b-p2'] }]);
    expect(multi.excluded).toEqual([
      { observationId: 'a', reason: 'same_individual_unconfirmed' },
      { observationId: 'c', reason: 'no_photos' },
    ]);
  });
});

describe('主指標', () => {
  it('保留だけなら回答率は0、回答中誤り率はnull', () => {
    const observations = [obs('a', 1), obs('b', 1)];
    const metrics = computePrimaryMetrics(observations, [run('a', { kind: 'held' }), run('b', { kind: 'held' })]);
    expect(metrics).toMatchObject({ N: 2, D: 0, answerRate: 0, errorRateAmongAnswered: null });
    expect(metrics.breakdown.held).toBe(2);
  });

  it('D = C + W を保ち、画質除外・通信失敗・未実行も分母に残す', () => {
    const observations = [obs('a', 1), obs('b', 1), obs('c', 1), obs('d', 1), obs('e', 1)];
    const metrics = computePrimaryMetrics(observations, [
      run('a', { kind: 'species', name: 'species a' }),
      run('b', { kind: 'species', name: 'Other' }),
      run('c', { kind: 'quality_excluded' }),
      run('d', { kind: 'error', code: 'timeout' }),
    ]);
    expect(metrics).toMatchObject({ N: 5, D: 2, C: 1, W: 1, answerRate: 0.4, errorRateAmongAnswered: 0.5 });
    expect(metrics.D).toBe(metrics.C + metrics.W);
    expect(metrics.breakdown).toMatchObject({ quality_excluded: 1, error: 2 });
  });

  it('属・科までのラベルは、種の正誤に黙って数えない', () => {
    const metrics = computePrimaryMetrics([obs('a', 1, { labelRank: 'genus' }), obs('b', 1)], [
      run('a', { kind: 'species', name: 'x' }),
      run('b', { kind: 'species', name: 'species b' }),
    ]);
    expect(metrics).toMatchObject({ N: 1, D: 1, C: 1, notScoredAsSpecies: 1 });
  });

  it('同じ観察に複数の主回答があれば拒否する', () => {
    expect(() => computePrimaryMetrics([obs('a', 1)], [run('a', { kind: 'held' }), run('a', { kind: 'held' })])).toThrow();
  });
});

describe('追加撮影の前後', () => {
  it('改善・悪化・保留への退避・誤答のまま変化・変化なしを分け、未対の観察を数える', () => {
    const observations = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => obs(id, 2));
    const right = (id: string) => ({ kind: 'species', name: `species ${id}` }) as const;
    const wrong = (name: string) => ({ kind: 'species', name }) as const;
    const before = [
      run('a', wrong('X')), run('b', right('b')), run('c', right('c')), run('d', wrong('Y')), run('e', right('e')),
    ];
    const after = [
      run('a', right('a')), run('b', wrong('Z')), run('c', { kind: 'held' }), run('d', wrong('W')), run('e', right('e')),
    ];
    expect(comparePairedRuns(observations, before, after)).toEqual({
      counts: { improved: 1, worsened: 1, to_held: 1, changed_wrong: 1, unchanged: 1 },
      unpaired: 1,
    });
  });
});

describe('未見評価の保全', () => {
  it('調整に使った素材が固定評価群に入っていれば検出する', () => {
    expect(findHoldoutLeaks([obs('a', 1, { split: 'holdout', usedForTuning: true }), obs('b', 1, { split: 'holdout' })])).toEqual(['a']);
  });
});
