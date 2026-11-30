// Look-alike / toxicity rule engine (PR6).
//
// This data — NOT an LLM — is the source of truth for "this observation could
// be confused with something dangerous". It is deliberately conservative: when
// an otherwise-edible plant has a toxic look-alike, we surface a warning so a
// misidentification can never be treated as a safe-to-eat result.
//
// Pairings with a `sourceUrl` were checked against 厚生労働省 / 東京都 pages on
// 2026-11-30. Pairings without one are editorial precautions and say so. None of
// this has been reviewed by a botanist.

export interface LookalikeRisk {
  /** Display name of the dangerous look-alike. */
  name: string;
  /** Id in our own dataset, if the look-alike is also catalogued. */
  inDbId?: string;
  severity: 'caution' | 'high_risk';
  /** Short, actionable note (how they are confused / how to tell apart). */
  note: string;
  /**
   * Public-agency page that states this pairing. Omitted when the pairing is an
   * editorial precaution: such a note must not claim incidents or deaths.
   */
  sourceUrl?: string;
}

const MHLW_PROFILE = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/';
/** 厚生労働省「有毒植物による食中毒に注意しましょう」の間違えやすい植物の表 */
const MHLW_TABLE = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html';
/** 東京都保健医療局「間違えやすい有毒植物」 */
const TOKYO = 'https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/';

const DO_NOT_EAT = '見分けがつかない植物は採取・摂取しないでください。';
const EDITORIAL = '公的資料でこの組み合わせは確認できていませんが、念のため注意してください。';

function risk(name: string, note: string, sourceUrl?: string, inDbId?: string): LookalikeRisk {
  return {
    name,
    severity: 'high_risk',
    note: `${note}${DO_NOT_EAT}`,
    ...(inDbId ? { inDbId } : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
  };
}

const colchicum = () => risk('イヌサフラン', '春の葉が似ており、取り違えによる食中毒と死亡例が報告されています。', `${MHLW_PROFILE}0000058791.html`, 'p039');
const veratrum = () => risk('バイケイソウ', '春の若葉がよく似ており、取り違えによる食中毒が報告されています。', `${MHLW_PROFILE}0000079821.html`, 'p042');
const whiteVeratrum = () => risk('コバイケイソウ', '若葉が似た有毒植物で、取り違えによる食中毒が報告されています。', MHLW_TABLE);

/**
 * Keyed by the plant the user is likely looking at. Each entry lists the
 * dangerous species it is commonly confused with.
 */
export const DANGEROUS_LOOKALIKES: Record<string, LookalikeRisk[]> = {
  // ノビル
  p007: [
    risk('スイセン', '葉や鱗茎が似ており、取り違えによる食中毒が報告されています。', `${MHLW_PROFILE}0000075843.html`, 'p038'),
    risk('タマスダレ', '葉や鱗茎が似ており、取り違えて食べた食中毒が報告されています。', `${MHLW_PROFILE}0000082089.html`),
    risk('ヒガンバナ', '葉や鱗茎を取り違えるおそれがある有毒植物です。', MHLW_TABLE),
    risk('スズラン', `全草が有毒です。${EDITORIAL}`, undefined, 'p025'),
    risk('イヌサフラン', `全草が有毒です。${EDITORIAL}`, undefined, 'p039'),
  ],
  // セリ
  p008: [
    risk('ドクゼリ', '若葉がよく似て生育環境も重なり、取り違えによる食中毒が報告されています。', `${MHLW_PROFILE}0000082096.html`, 'p037'),
    risk('タガラシ', '取り違えによる食中毒が報告されています。', MHLW_TABLE),
    risk('ドクニンジン', `全草が有毒です。${EDITORIAL}`, undefined, 'p065'),
  ],
  // ヨモギ
  p002: [
    risk('トリカブト', '若葉を見間違うおそれがあります。', `${TOKYO}00.html`, 'p024'),
  ],
  // ウド
  p010: [
    risk('ハシリドコロ', `全草が有毒です。春の若芽では特に注意してください。${EDITORIAL}`, undefined, 'p036'),
  ],
  // フキ（フキノトウ）
  p011: [
    risk('ハシリドコロ', '新芽をフキノトウと取り違えるおそれがあります。', `${TOKYO}05.html`, 'p036'),
  ],
  // ミツバ
  p015: [
    risk('ドクニンジン', `全草が有毒です。${EDITORIAL}`, undefined, 'p065'),
  ],
  // パセリ — the ドクニンジン entry describes its leaves as parsley-like.
  h020: [
    risk('ドクニンジン', `全草が有毒です。${EDITORIAL}`, undefined, 'p065'),
  ],
  // ゲンノショウコ
  p031: [
    risk('トリカブト', '若芽や若葉が似ており、取り違えるおそれがあります。', `${TOKYO}03.html`, 'p024'),
  ],
  // ギョウジャニンニク
  p040: [veratrum(), colchicum(), whiteVeratrum()],
  // オオバギボウシ（ウルイ）
  p041: [
    veratrum(),
    colchicum(),
    whiteVeratrum(),
    risk('ハシリドコロ', '新芽や柔らかい葉を取り違えるおそれがあります。', `${MHLW_PROFILE}0000079840.html`, 'p036'),
    risk('ヒメザゼンソウ', '若い葉がよく似た有毒植物です。', `${MHLW_PROFILE}0000082146.html`),
  ],
  // スターアニス（ダイウイキョウ）
  h016: [
    risk('シキミ', '実がよく似ており、取り違えるおそれがあります。', `${TOKYO}11.html`),
  ],
  // カラシナ
  h036: [
    risk('キダチタバコ', '取り違えによる食中毒が報告されています。', MHLW_TABLE),
  ],
  // ミョウガ
  h037: [
    risk('イヌサフラン', '庭のイヌサフランの球根をミョウガと間違えた食中毒が報告されています。', `${MHLW_PROFILE}0000058791.html`, 'p039'),
  ],
  // ワサビ
  h038: [
    risk('ドクゼリ', '根茎を取り違えた中毒が報告されています。', `${MHLW_PROFILE}0000082096.html`, 'p037'),
  ],
  // アシタバ
  h039: [
    risk('チョウセンアサガオ', '葉を取り違えるおそれがあります。', `${MHLW_PROFILE}0000060246.html`, 'p043'),
  ],
  // ゴボウ
  h040: [
    risk('チョウセンアサガオ', '根がよく似ており、取り違えるおそれがあります。', `${MHLW_PROFILE}0000060246.html`, 'p043'),
    risk('ヨウシュヤマゴボウ', `名前が紛らわしい別種で、根を含め全草が有毒です。市販の「山ごぼう漬け」はモリアザミなどの別の植物です。${EDITORIAL}`, undefined, 'p050'),
  ],
  // モロヘイヤ
  h041: [
    risk('チョウセンアサガオ', '葉を取り違えるおそれがあります。', `${MHLW_PROFILE}0000060246.html`, 'p043'),
  ],
  // ゴマ
  h056: [
    risk('チョウセンアサガオ', '種子を取り違えるおそれがあります。', `${MHLW_PROFILE}0000060246.html`, 'p043'),
  ],
};

/** Return the dangerous look-alikes for a plant (empty if none catalogued). */
export function getSafetyWarnings(plantId: string): LookalikeRisk[] {
  return DANGEROUS_LOOKALIKES[plantId] ?? [];
}

/** True when a plant has at least one high-risk look-alike. */
export function hasDangerousLookalike(plantId: string): boolean {
  return getSafetyWarnings(plantId).some((r) => r.severity === 'high_risk');
}
