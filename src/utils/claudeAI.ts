import { PLANTS } from '../data/plants';
import { Plant } from '../types';
import { CapturedPhoto, ORGAN_LABEL } from '../types/capture';
import { IdentificationCandidate } from '../types/observation';
import { SubjectCategory, SUBJECT_CATEGORY_GUIDANCE } from '../types/subject';
import { getCurrentSeason, isPlantInSeason } from './season';

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const MAX_CANDIDATES = 3;
const MIN_MODEL_SCORE = 40;
const MAX_MODEL_SCORE = 99;

const SUBJECT_CATEGORIES: SubjectCategory[] = [
  'vascular_plant',
  'moss_or_lichen',
  'algae',
  'dead_or_processed_plant',
  'mushroom',
  'insect',
  'animal',
  'food_or_processed',
  'artificial_object',
  'multiple_subjects',
  'unclear',
];

/**
 * Result of a Claude Vision identification attempt.
 *
 * IMPORTANT (safety): we NEVER substitute a random plant when Claude cannot
 * identify the specimen. Misidentifying e.g. トリカブト (deadly) as an edible
 * plant is unacceptable, so an unconfident/unknown result must surface as
 * `unidentified` rather than a confident guess.
 *
 * `identified` returns a ranked candidate LIST (§7.5 "候補を理解して選ぶ"),
 * never a single unearned certainty — 1 candidate is the common case, up to
 * MAX_CANDIDATES when Claude reports more than one plausible match.
 */
export type ClaudeScanOutcome =
  | { status: 'identified'; candidates: IdentificationCandidate[] }
  | { status: 'unidentified'; reason?: string }
  | { status: 'invalid_photo'; photoIndex: number }
  | { status: 'out_of_scope'; category: SubjectCategory; guidance: string };

// Plant list for prompt context
const PLANT_NAMES_LIST = PLANTS.map(
  (p) => `${p.name}（${p.nameEn} / ${p.nameLatin}）`
).join('\n');

interface RawCandidate {
  plantName?: string;
  confidence: number;
  reason?: string;
}

interface ClaudeIdentifyResult {
  subjectCategory: SubjectCategory;
  identified: boolean;
  candidates: RawCandidate[];
  reason?: string; // top-level reason used only when identified=false
}

type ImageSource = { type: 'base64'; media_type: 'image/jpeg' | 'image/png'; data: string };

function getImageSource(capture: string): ImageSource | null {
  const input = capture.trim();
  const header = /^data:(image\/(?:jpeg|png));base64,/i.exec(input);
  const data = header ? input.slice(header[0].length) : input;
  // Expo Camera returns a data URL on web and plain base64 on native.
  const mediaType = data.startsWith('/9j/')
    ? 'image/jpeg'
    : data.startsWith('iVBORw0KGgo')
      ? 'image/png'
      : null;
  if (!mediaType || (header && header[1].toLowerCase() !== mediaType)) return null;
  if (data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return null;

  return { type: 'base64', media_type: mediaType, data };
}

async function callClaudeVision(
  photos: CapturedPhoto[],
  sources: ImageSource[],
  apiKey: string
): Promise<ClaudeIdentifyResult> {
  // Multiple photos (e.g. whole plant + leaf close-up) are sent in a single
  // message so Claude can cross-reference organs, per §9.2A "複数画像".
  const imageBlocks = sources.map((source) => ({ type: 'image' as const, source }));
  const organNote = photos.map((photo, index) =>
    `写真${index + 1}: ${photo.organ === 'auto' ? '部位の指定なし' : ORGAN_LABEL[photo.organ]}`
  ).join('、');

  const body = {
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 768,
    messages: [
      {
        role: 'user',
        content: [
          ...imageBlocks,
          {
            type: 'text',
            text: `この画像を解析してください。まず被写体の種類を分類し、種子植物・シダ植物（vascular_plant）である場合のみ、以下の図鑑から画像の特徴で支持できる候補を最大${MAX_CANDIDATES}件、確信度が高い順に挙げてください。
撮影者が指定した部位（撮影順）: ${organNote}

【被写体分類（subjectCategory）の選択肢】
- vascular_plant: 種子植物・シダ植物（識別対象）
- moss_or_lichen: コケ・地衣類
- algae: 藻類
- dead_or_processed_plant: 枯れた植物・加工された植物
- mushroom: キノコ
- insect: 昆虫
- animal: 動物
- food_or_processed: 食材・加工品
- artificial_object: 人工物
- multiple_subjects: 複数の被写体が混在
- unclear: 画質不足等で判定不能

【データベースの植物リスト】
${PLANT_NAMES_LIST}

以下のJSON形式のみで回答してください（前後に説明文は不要です）：
{
  "subjectCategory": "上記の選択肢のいずれか1つ",
  "identified": true または false,
  "candidates": [
    { "plantName": "リストに存在する日本語名", "confidence": ${MIN_MODEL_SCORE}から${MAX_MODEL_SCORE}の整数, "reason": "画像で確認できる特徴と、判断に足りない特徴を1〜2文で" }
  ]
}

注意：
- subjectCategory が vascular_plant 以外の場合、candidates は必ず空配列にし、identified は false にしてください
- リストにない植物や、植物として不明な場合は identified を false にし、candidates は空配列にしてください
- 画像が不鮮明な場合や、似た種を区別する特徴が見えない場合も identified を false にしてください
- reason に食用の可否、薬効、採取や摂取方法を書かないでください
- plantName はリストの日本語名と完全に一致させてください
- 確信が持てない候補は無理に含めなくてよい（1件だけでも構いません）
- 候補は confidence の高い順に並べてください`,
          },
        ],
      },
    ],
  };

  // Abort the request if the API takes too long (avoids a hung scan spinner).
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  let response: Response;
  try {
    response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Claude API ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text: string = data?.content?.[0]?.text ?? '';

  // Extract JSON block from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`No JSON found in Claude response: ${text}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error(`Malformed JSON in Claude response: ${jsonMatch[0]}`);
  }

  // Runtime validation — never trust the shape of an LLM response.
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Claude response is not an object');
  }
  const obj = parsed as Record<string, unknown>;
  // Never trust an unrecognised category string — fall back to 'unclear'
  // rather than silently treating it as a plant.
  const subjectCategory: SubjectCategory =
    typeof obj.subjectCategory === 'string' &&
    SUBJECT_CATEGORIES.includes(obj.subjectCategory as SubjectCategory)
      ? (obj.subjectCategory as SubjectCategory)
      : 'unclear';
  const identified = obj.identified === true;
  const rawCandidates = Array.isArray(obj.candidates) ? obj.candidates : [];
  const candidates: RawCandidate[] = rawCandidates
    .filter((c): c is Record<string, unknown> => typeof c === 'object' && c !== null)
    .map((c) => ({
      plantName: typeof c.plantName === 'string' ? c.plantName : undefined,
      confidence: typeof c.confidence === 'number' ? c.confidence : NaN,
      reason: typeof c.reason === 'string' ? c.reason : undefined,
    }));

  return {
    subjectCategory,
    identified,
    candidates,
    reason: typeof obj.reason === 'string' ? obj.reason : undefined,
  };
}

function findPlantByName(name: string): Plant | undefined {
  const normalized = name.trim().toLowerCase();
  const matches = PLANTS.filter(
    (plant) =>
      plant.name.toLowerCase() === normalized ||
      plant.nameEn.toLowerCase() === normalized ||
      plant.nameLatin.toLowerCase() === normalized
  );
  // Some records share a taxon but describe different parts or growth stages.
  return matches.length === 1 ? matches[0] : undefined;
}

/**
 * Identify a plant from one or more captured photos using Claude Vision API.
 *
 * A Subject Router stage (v3 §12) runs first inside the same request: only a
 * `vascular_plant` classification proceeds to species matching. Anything
 * else (fungus, insect, non-plant object, unclear image...) returns
 * `out_of_scope` with an honest, category-level guidance message instead of
 * being forced through plant identification.
 *
 * Returns `unidentified` (never a random guess) when Claude reports nothing
 * confident, or when every candidate fails validation (not in our database,
 * or missing/invalid model scores). The range validates the model's response
 * contract. Scores have not been calibrated as correctness probabilities.
 * Valid candidates are capped at
 * MAX_CANDIDATES and annotated with a locally-computed season fit — never a
 * fabricated score.
 */
export async function recognizePlantWithClaude(
  photos: CapturedPhoto[],
  apiKey: string
): Promise<ClaudeScanOutcome> {
  const sources: ImageSource[] = [];
  for (const [photoIndex, photo] of photos.entries()) {
    const source = getImageSource(photo.base64);
    if (!source) return { status: 'invalid_photo', photoIndex };
    sources.push(source);
  }
  const result = await callClaudeVision(photos, sources, apiKey);

  if (result.subjectCategory !== 'vascular_plant') {
    return {
      status: 'out_of_scope',
      category: result.subjectCategory,
      guidance: SUBJECT_CATEGORY_GUIDANCE[result.subjectCategory],
    };
  }

  if (!result.identified || result.candidates.length === 0) {
    return { status: 'unidentified', reason: result.reason };
  }

  const season = getCurrentSeason();
  const seen = new Set<string>();
  const candidates: IdentificationCandidate[] = [];

  const orderedCandidates = result.candidates
    .filter(({ confidence }) =>
      Number.isInteger(confidence) && confidence >= MIN_MODEL_SCORE && confidence <= MAX_MODEL_SCORE
    )
    .sort((a, b) => b.confidence - a.confidence);

  for (const raw of orderedCandidates) {
    if (candidates.length >= MAX_CANDIDATES) break;
    if (!raw.plantName) continue;

    const plant = findPlantByName(raw.plantName);
    // Claude named something not in our curated database — skip rather than
    // mapping it onto an arbitrary entry.
    if (!plant || seen.has(plant.id)) continue;

    seen.add(plant.id);
    candidates.push({
      plant,
      score: {
        visionScore: raw.confidence,
        seasonScore: isPlantInSeason(plant.season, season) ? 1 : 0,
        overallRank: candidates.length + 1,
      },
      reason: raw.reason,
    });
  }

  if (candidates.length === 0) {
    return { status: 'unidentified', reason: result.reason };
  }

  return { status: 'identified', candidates };
}
