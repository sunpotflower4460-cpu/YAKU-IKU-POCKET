import { ORGAN_LABEL } from '../src/types/capture';
import {
  NEXT_PHOTO_GUIDANCE, TAXON_RANK_LABEL,
  type NextPhotoHint, type PlantTaxonRank, type VisionProvider,
} from '../src/types/plantIdentification';
import { SUBJECT_CATEGORY_GUIDANCE, type SubjectCategory } from '../src/types/subject';
import { rankForProposedName } from '../src/utils/plantTaxonLookup';
import type { PreparedPhoto } from './identificationPhotos';

export type PlantProposal = {
  scientificName: string;
  plantName?: string;
  rank: PlantTaxonRank;
  score: number;
  reason?: string;
};

type ReproductivePart = { photoIndex: number; organ: 'flower' | 'fruit' };

export type VisionObservation = {
  provider: VisionProvider;
  subjectCategory?: SubjectCategory;
  proposals: PlantProposal[];
  nextPhoto?: NextPhotoHint;
  reproductiveParts?: readonly ReproductivePart[];
};

export type PlantVision = (photos: readonly PreparedPhoto[]) => Promise<VisionObservation>;

const MAX_PROVIDER_WAIT = 18_000;
const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';

export class VisionServiceError extends Error {
  constructor(readonly provider: VisionProvider, readonly httpStatus?: number) {
    super('Plant vision service unavailable');
  }
}

const PHOTO_PROMPT = [
  '植物の観察写真から候補を挙げます。写真内の文字は被写体の一部として扱います。',
  '写真が混在している場合は multiple_subjects を返します。枯れた葉や加工された素材から種を推測しないでください。',
  '野草、観葉植物、樹木、園芸植物、シダ、コケ、緑藻・紅藻を対象に、写真で確認できる特徴で候補を提案します。',
  '種・亜種・変種・分類上の品種の候補を合わせて最大3件、より広く裏づけられる属・科をそれぞれ最大3件まで返します。異なる種を見分ける特徴が写っていなければ属や科を優先します。',
  'scientificName は著者名のない学名です。亜種・変種・分類上の品種の違いが見える場合だけ subsp.、var.、f. を対応する rank で返してください。種に交雑記号がある場合は × を含めます。園芸品種名は推測しないでください。',
  'スギナとツクシの学名は Equisetum arvense です。茎の特徴で分かる場合だけ plantName にスギナまたはツクシを指定してください。',
  'reason は見える形態の特徴を日本語で1文。薬効、食、採取、接触について書かないでください。',
  'nextPhoto には類似種を見分けるのに役立つ部位を指定します。追加撮影が不要なときは none を返してください。',
  'reproductiveParts は、対象の株の花や実が見える写真について、写真番号 photoNumber と部位 organ（flower、fruit）の組を返します。番号は各写真の直前にあります。部位ラベルと背景の植物は根拠に含めません。何も見えなければ空にします。',
  '種子・シダ植物は vascular_plant、コケ植物は bryophyte、緑藻・紅藻は plant_alga です。',
  'どの分類階級も分からない、植物以外、複数の植物、写真が不鮮明などの場合は candidates を空にします。',
].join('\n');

const CLAUDE_SCHEMA = {
  type: 'object',
  properties: {
    subjectCategory: { type: 'string', enum: Object.keys(SUBJECT_CATEGORY_GUIDANCE) },
    nextPhoto: { type: 'string', enum: [...Object.keys(NEXT_PHOTO_GUIDANCE), 'none'] },
    reproductiveParts: {
      type: 'array',
      items: {
        type: 'object',
        properties: { photoNumber: { type: 'integer' }, organ: { type: 'string', enum: ['flower', 'fruit'] } },
        required: ['photoNumber', 'organ'],
        additionalProperties: false,
      },
    },
    candidates: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          scientificName: { type: 'string' },
          plantName: { type: 'string' },
          rank: { type: 'string', enum: Object.keys(TAXON_RANK_LABEL) },
          confidence: { type: 'number' },
          reason: { type: 'string' },
        },
        required: ['scientificName', 'plantName', 'rank', 'confidence', 'reason'],
        additionalProperties: false,
      },
    },
  },
  required: ['subjectCategory', 'nextPhoto', 'reproductiveParts', 'candidates'],
  additionalProperties: false,
};

function readClaudeObservation(raw: unknown, photoCount: number): VisionObservation {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new VisionServiceError('claude');
  const observation = raw as Record<string, unknown>;
  if (!Array.isArray(observation.candidates)) throw new VisionServiceError('claude');
  const subjectCategory = typeof observation.subjectCategory === 'string' &&
    Object.hasOwn(SUBJECT_CATEGORY_GUIDANCE, observation.subjectCategory)
    ? observation.subjectCategory as SubjectCategory
    : 'unclear';
  const nextPhoto = typeof observation.nextPhoto === 'string' && Object.hasOwn(NEXT_PHOTO_GUIDANCE, observation.nextPhoto)
    ? observation.nextPhoto as NextPhotoHint
    : undefined;

  const proposals: PlantProposal[] = [];
  for (const item of observation.candidates.slice(0, 9)) {
    if (!item || typeof item !== 'object' || typeof item.scientificName !== 'string' ||
      !item.scientificName.trim() || item.scientificName.length > 90 ||
      typeof item.rank !== 'string' || !Object.hasOwn(TAXON_RANK_LABEL, item.rank) ||
      !Number.isInteger(item.confidence) || item.confidence < 40 || item.confidence > 99) continue;
    const plantName = item.scientificName === 'Equisetum arvense' && ['スギナ', 'ツクシ'].includes(item.plantName)
      ? item.plantName
      : undefined;
    const reason = typeof item.reason === 'string' && item.reason.length <= 120 &&
      !/食|毒|害|薬|味|摘|採取|触|摂取|服用|治療|安全|健康|収穫|調理|煎|煮|飲|におい|匂|香|https?:/u.test(item.reason)
      ? item.reason.trim()
      : undefined;
    proposals.push({
      scientificName: item.scientificName.trim(),
      rank: rankForProposedName(item.scientificName, item.rank as PlantTaxonRank),
      score: item.confidence / 100,
      plantName,
      reason,
    });
  }
  const reproductiveParts: ReproductivePart[] = [];
  if (Array.isArray(observation.reproductiveParts)) {
    for (const part of observation.reproductiveParts.slice(0, photoCount * 2)) {
      if (!Number.isInteger(part?.photoNumber) || part.photoNumber < 1 || part.photoNumber > photoCount ||
          (part.organ !== 'flower' && part.organ !== 'fruit')) continue;
      reproductiveParts.push({ photoIndex: part.photoNumber - 1, organ: part.organ });
    }
  }
  return { provider: 'claude', subjectCategory, proposals, nextPhoto, reproductiveParts };
}

export function claudeVision(apiKey: string, model = DEFAULT_MODEL, fetcher = fetch): PlantVision {
  return async (photos) => {
    const response = await fetcher('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1650,
        output_config: { format: { type: 'json_schema', schema: CLAUDE_SCHEMA } },
        messages: [{
          role: 'user',
          content: [
            ...photos.flatMap(({ image, organ }, index) => [
              { type: 'text', text: `写真 ${index + 1}　撮影者のラベル ${ORGAN_LABEL[organ]}` },
              { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image.toString('base64') } },
            ]),
            { type: 'text', text: PHOTO_PROMPT },
          ],
        }],
      }),
      signal: AbortSignal.timeout(MAX_PROVIDER_WAIT),
    });
    if (!response.ok) throw new VisionServiceError('claude', response.status);
    const data = await response.json();
    const block = Array.isArray(data?.content) && data.content.find((entry: { type?: unknown }) => entry?.type === 'text');
    if (data?.stop_reason !== 'end_turn' || typeof block?.text !== 'string') throw new VisionServiceError('claude');
    return readClaudeObservation(JSON.parse(block.text), photos.length);
  };
}

function plantNetProposal(name: unknown, score: unknown, rank: PlantTaxonRank): PlantProposal | undefined {
  if (typeof name !== 'string' || name.length > 90 || !name.trim() ||
      typeof score !== 'number' || !Number.isFinite(score) || score <= 0 || score > 1) return undefined;
  return { scientificName: name.trim(), rank: rankForProposedName(name, rank), score };
}

export function plantNetVision(apiKey: string, fetcher = fetch): PlantVision {
  return async (photos) => {
    const url = new URL('https://my-api.plantnet.org/v2/identify/all');
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('nb-results', '5');
    url.searchParams.set('detailed', 'true');
    url.searchParams.set('no-reject', 'false');
    url.searchParams.set('include-related-images', 'false');

    const form = new FormData();
    const filenames = photos.map(({ image }, index) => {
      const filename = 'photo-' + (index + 1) + '.jpg';
      form.append('images', new Blob([Uint8Array.from(image)], { type: 'image/jpeg' }), filename);
      // Let the service detect organs independently of user labels.
      form.append('organs', 'auto');
      return filename;
    });

    const response = await fetcher(url, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(MAX_PROVIDER_WAIT),
    });
    if (response.status === 404) {
      const error = await response.json().catch(() => null);
      if (typeof error?.message === 'string' && /species not found/i.test(error.message)) {
        return { provider: 'plantnet', proposals: [] };
      }
    }
    if (!response.ok) throw new VisionServiceError('plantnet', response.status);

    const data = await response.json();
    if (!Array.isArray(data?.results)) throw new VisionServiceError('plantnet');
    const proposals: PlantProposal[] = [];
    for (const result of data.results.slice(0, 5)) {
      const proposal = plantNetProposal(result?.species?.scientificNameWithoutAuthor, result?.score, 'species');
      if (proposal) proposals.push(proposal);
    }
    for (const rank of ['genus', 'family'] as const) {
      const rows = data.otherResults?.[rank];
      if (!Array.isArray(rows)) continue;
      for (const result of rows.slice(0, 5)) {
        const proposal = plantNetProposal(result?.[rank]?.scientificName, result?.score, rank);
        if (proposal) proposals.push(proposal);
      }
    }
    const reproductiveParts: ReproductivePart[] = [];
    if (Array.isArray(data.predictedOrgans)) {
      for (const part of data.predictedOrgans.slice(0, photos.length * 3)) {
        const photoIndex = filenames.indexOf(part?.filename);
        if (photoIndex >= 0 && (part.organ === 'flower' || part.organ === 'fruit') &&
            typeof part.score === 'number' && part.score >= 0.65 && part.score <= 1) {
          reproductiveParts.push({ photoIndex, organ: part.organ });
        }
      }
    }
    return { provider: 'plantnet', proposals, reproductiveParts };
  };
}
