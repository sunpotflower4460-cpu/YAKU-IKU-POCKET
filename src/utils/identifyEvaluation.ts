/**
 * 識別評価の台帳と集計（C2）。
 *
 * 入力（どの写真を、どの方式で送ったか）・出力（主回答）・失敗を観察ごとに対応付け、
 * 主回答の回答率と回答中誤り率、追加撮影の前後の遷移を計算する。
 * これは集計の道具で、実画像API評価は未実施。ここにある試験の数値は
 * 計算の検算用の仮想データで、識別の精度を表すものではない。
 */

export type EvaluationSplit = 'development' | 'calibration' | 'holdout';

/** 提供元へ送る方式。写真ごとの単画像入力と、同じ個体を要求する複数写真入力は別。 */
export type EvaluationInputMode = 'single_per_photo' | 'multi_same_individual';

export interface EvaluationPhoto {
  photoId: string;
  /** 撮影順の根拠がある場合だけ。公開写真の掲載順を撮影順とみなさない。 */
  captureOrder?: number;
  organ: string;
  licenseCode: string;
}

export interface EvaluationObservation {
  observationId: string;
  photos: EvaluationPhoto[];
  /** 公開ラベルの階級。独立に確認された正解ではない。 */
  labelRank: 'species' | 'genus' | 'family';
  labelName: string;
  /** 同一個体を確認できた根拠（撮影セッション・連続構造・観察記述など）。ないときは複数同時入力へ使わない。 */
  sameIndividualBasis?: string;
  split: EvaluationSplit;
  /** 調整に使った素材は、その後の未見評価として数えない。 */
  usedForTuning: boolean;
}

export interface PlannedRequest {
  observationId: string;
  mode: EvaluationInputMode;
  photoIds: string[];
}

export interface RequestPlan {
  requests: PlannedRequest[];
  /** 選んだ方式では送れなかった観察と、その理由。 */
  excluded: { observationId: string; reason: 'same_individual_unconfirmed' | 'no_photos' }[];
}

/** 方式ごとの要求数を数える。複数写真入力は同一個体の根拠がある観察だけ。 */
export function planRequests(observations: readonly EvaluationObservation[], mode: EvaluationInputMode): RequestPlan {
  const requests: PlannedRequest[] = [];
  const excluded: RequestPlan['excluded'] = [];
  for (const observation of observations) {
    if (observation.photos.length === 0) {
      excluded.push({ observationId: observation.observationId, reason: 'no_photos' });
    } else if (mode === 'single_per_photo') {
      for (const photo of observation.photos) {
        requests.push({ observationId: observation.observationId, mode, photoIds: [photo.photoId] });
      }
    } else if (!observation.sameIndividualBasis) {
      excluded.push({ observationId: observation.observationId, reason: 'same_individual_unconfirmed' });
    } else {
      requests.push({ observationId: observation.observationId, mode, photoIds: observation.photos.map(({ photoId }) => photoId) });
    }
  }
  return { requests, excluded };
}

export type PrimaryOutcome =
  | { kind: 'species'; name: string }
  | { kind: 'genus' | 'family'; name: string }
  | { kind: 'held' }
  | { kind: 'out_of_scope' }
  | { kind: 'quality_excluded' }
  | { kind: 'error'; code: string };

export interface EvaluationRun {
  observationId: string;
  mode: EvaluationInputMode;
  /** 送った写真ID。入力順を保つ。 */
  inputPhotoIds: string[];
  modelVersion: string;
  outcome: PrimaryOutcome;
}

export interface PrimaryMetrics {
  /** 種の採点対象にした観察数。識別を始めた後の画質除外・通信失敗も含む。 */
  N: number;
  /** 種の主回答を採用した観察数。保留中の候補一覧は含めない。 */
  D: number;
  C: number;
  W: number;
  answerRate: number | null;
  errorRateAmongAnswered: number | null;
  /** 種以外の結果の内訳。 */
  breakdown: Record<'genus' | 'family' | 'held' | 'out_of_scope' | 'quality_excluded' | 'error', number>;
  /** 種の正誤を採点できず、別の階級・期待動作の群で見るべき観察。 */
  notScoredAsSpecies: number;
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * 主指標。1観察につき最大1件の主回答だけを数える。
 * ラベルが属・科までの観察は、種の正誤に黙って数えず notScoredAsSpecies へ回す。
 */
export function computePrimaryMetrics(
  observations: readonly EvaluationObservation[],
  runs: readonly EvaluationRun[],
): PrimaryMetrics {
  const runByObservation = new Map<string, EvaluationRun>();
  for (const run of runs) {
    if (runByObservation.has(run.observationId)) throw new Error(`Multiple primary runs for ${run.observationId}`);
    runByObservation.set(run.observationId, run);
  }
  const metrics: PrimaryMetrics = {
    N: 0, D: 0, C: 0, W: 0, answerRate: null, errorRateAmongAnswered: null, notScoredAsSpecies: 0,
    breakdown: { genus: 0, family: 0, held: 0, out_of_scope: 0, quality_excluded: 0, error: 0 },
  };
  for (const observation of observations) {
    if (observation.labelRank !== 'species') {
      metrics.notScoredAsSpecies += 1;
      continue;
    }
    metrics.N += 1;
    const run = runByObservation.get(observation.observationId);
    // 実行されなかった観察も分母に残し、失敗として数える。
    const outcome: PrimaryOutcome = run?.outcome ?? { kind: 'error', code: 'not_run' };
    if (outcome.kind === 'species') {
      metrics.D += 1;
      if (normalizeName(outcome.name) === normalizeName(observation.labelName)) metrics.C += 1;
      else metrics.W += 1;
    } else {
      metrics.breakdown[outcome.kind] += 1;
    }
  }
  metrics.answerRate = metrics.N > 0 ? metrics.D / metrics.N : null;
  metrics.errorRateAmongAnswered = metrics.D > 0 ? metrics.W / metrics.D : null;
  return metrics;
}

export type Transition = 'improved' | 'worsened' | 'to_held' | 'unchanged' | 'changed_wrong';

function isCorrect(outcome: PrimaryOutcome, labelName: string): boolean {
  return outcome.kind === 'species' && normalizeName(outcome.name) === normalizeName(labelName);
}

/** 追加撮影の前後の遷移。両方の結果がある観察だけを組にし、数えなかった理由も残す。 */
export function comparePairedRuns(
  observations: readonly EvaluationObservation[],
  before: readonly EvaluationRun[],
  after: readonly EvaluationRun[],
): { counts: Record<Transition, number>; unpaired: number } {
  const counts: Record<Transition, number> = { improved: 0, worsened: 0, to_held: 0, unchanged: 0, changed_wrong: 0 };
  let unpaired = 0;
  const beforeBy = new Map(before.map((run) => [run.observationId, run]));
  const afterBy = new Map(after.map((run) => [run.observationId, run]));
  for (const observation of observations) {
    const b = beforeBy.get(observation.observationId);
    const a = afterBy.get(observation.observationId);
    if (!b || !a) {
      unpaired += 1;
      continue;
    }
    const wasRight = isCorrect(b.outcome, observation.labelName);
    const isRight = isCorrect(a.outcome, observation.labelName);
    if (!wasRight && isRight) counts.improved += 1;
    else if (wasRight && !isRight) {
      if (a.outcome.kind === 'species') counts.worsened += 1;
      else counts.to_held += 1;
    } else if (b.outcome.kind === 'species' && a.outcome.kind === 'species' && !wasRight && !isRight
      && normalizeName(b.outcome.name) !== normalizeName(a.outcome.name)) counts.changed_wrong += 1;
    else counts.unchanged += 1;
  }
  return { counts, unpaired };
}

/** 調整に使った素材が、未見の評価群へ混ざっていないかを検査する。 */
export function findHoldoutLeaks(observations: readonly EvaluationObservation[]): string[] {
  return observations
    .filter(({ split, usedForTuning }) => split === 'holdout' && usedForTuning)
    .map(({ observationId }) => observationId);
}
