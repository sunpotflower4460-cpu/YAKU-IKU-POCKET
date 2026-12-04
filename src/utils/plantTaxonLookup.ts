import {
  buildCatalogueOfLifeMatchUrl, COL_XR_SOURCE_VERSION, parseCatalogueOfLifeMatchResponse,
} from '../services/globalPlantBrain/taxonomy/catalogueOfLifeResolver';
import { TAXON_RANK_LABEL, type PlantTaxonRank, type PlantTaxonScope, type ReferencedPlantTaxon } from '../types/plantIdentification';
import type { PlantSubject } from '../types/subject';
import type { TaxonomyMatchCandidate } from '../types/taxonomyResolution';

const CHECKLIST_API = 'https://api.checklistbank.org';
const CHECKLIST_DATASET = `${CHECKLIST_API}/dataset/${COL_XR_SOURCE_VERSION.datasetKey}`;
const REQUEST_TIMEOUT = 3_500;
const EXACT_MATCH_LIMIT = 12;
const ALLOWED_PHYLA: Record<PlantSubject, readonly string[]> = {
  vascular_plant: ['Tracheophyta'],
  bryophyte: ['Bryophyta', 'Marchantiophyta', 'Anthocerotophyta'],
  plant_alga: ['Chlorophyta', 'Charophyta', 'Rhodophyta'],
};

export type VerifiedPlantTaxon = ReferencedPlantTaxon & {
  parents: Partial<Record<PlantTaxonScope, ReferencedPlantTaxon>>;
  ambiguousTaxa?: ReferencedPlantTaxon[];
};

export function normalizeScientificName(name: string): string {
  return name.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
    .replace(/(^| )x(?= [a-z])/g, '$1×').replace(/\s*×\s*/g, ' × ').trim()
    .replace(/ (?:ssp|subsp)\.? (?=[a-z])/g, ' subsp. ')
    .replace(/ var\.? (?=[a-z])/g, ' var. ')
    .replace(/ (?:f\.?|forma) (?=[a-z])/g, ' f. ');
}

export function catalogueTaxonUrl(id: string): `https://${string}` {
  return `https://www.checklistbank.org/dataset/${COL_XR_SOURCE_VERSION.datasetKey}/taxon/${id}`;
}

const BINOMIAL = '(?:× ?)?[a-z-]+ (?:× ?)?[a-z-]+';
const SPECIES_NAME = new RegExp('^' + BINOMIAL + '$', 'i');
const INFRASPECIFIC_NAME = new RegExp('^(' + BINOMIAL + ') (?:(subsp\\.|var\\.|f\\.) )?([a-z-]+)$', 'i');
const INFRA_MARKER = { subspecies: 'subsp.', variety: 'var.', form: 'f.' } as const;

export function rankForProposedName(name: string, statedRank: PlantTaxonRank): PlantTaxonRank {
  const normalized = normalizeScientificName(name);
  if (statedRank === 'species') {
    if (normalized.includes(' subsp. ')) return 'subspecies';
    if (normalized.includes(' var. ')) return 'variety';
    if (normalized.includes(' f. ')) return 'form';
  }
  return statedRank;
}

/** ChecklistBank omits the rank marker from canonical infraspecific names. */
function normalizedNameAtRank(value: unknown, rank: PlantTaxonRank): string | undefined {
  if (typeof value !== 'string' || value.length > 90) return undefined;
  const name = normalizeScientificName(value);
  if (rank === 'species') return SPECIES_NAME.test(name) ? name : undefined;
  if (rank === 'genus') return /^(?:× )?[a-z-]+$/.test(name) ? name : undefined;
  if (rank === 'family') return /^[a-z-]+$/.test(name) ? name : undefined;
  const match = INFRASPECIFIC_NAME.exec(name);
  const marker = INFRA_MARKER[rank];
  if (!match || (match[2] && match[2] !== marker)) return undefined;
  return [match[1], marker, match[3]].join(' ');
}

function botanicalCapitalization(name: string): string {
  return name.replace(/[a-z]/, (letter) => letter.toUpperCase());
}

function bareName(name: string): string {
  return name.replace(/× /g, '');
}

/** The GBIF canonical field can omit × even when the full name records the hybrid. */
function authorityName(usage: { canonicalName?: string; scientificName: string }, rank: PlantTaxonRank) {
  const canonical = normalizedNameAtRank(usage.canonicalName, rank);
  if (!canonical || canonical.includes('×') || rank === 'family') return canonical;
  const full = normalizeScientificName(usage.scientificName);
  const atGenus = '× ' + canonical;
  if (full === atGenus || full.startsWith(atGenus + ' ')) return atGenus;
  if (rank === 'genus') return canonical;
  const atSpecies = canonical.replace(' ', ' × ');
  return full === atSpecies || full.startsWith(atSpecies + ' ') ? atSpecies : canonical;
}

async function requestCatalogue(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
    if (!response.ok) throw new Error('Plant catalogue HTTP ' + response.status);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

type MatchQuery = Parameters<typeof buildCatalogueOfLifeMatchUrl>[0];
type ChecklistUsage = {
  id?: string;
  status?: string;
  name?: { scientificName?: string; rank?: string };
  accepted?: ChecklistUsage;
};

function checklistUsage(usage?: ChecklistUsage) {
  return usage && {
    key: usage.id,
    rank: usage.name?.rank?.toUpperCase(),
    name: usage.name?.scientificName,
    canonicalName: usage.name?.scientificName,
    status: usage.status,
  };
}

async function findExactUsages(query: MatchQuery): Promise<TaxonomyMatchCandidate[]> {
  const url = new URL(CHECKLIST_DATASET + '/nameusage/search');
  url.searchParams.set('q', query.scientificName);
  url.searchParams.set('type', 'EXACT');
  url.searchParams.set('limit', String(EXACT_MATCH_LIMIT));
  type SearchPage = { total?: number; result?: { usage?: ChecklistUsage; classification?: { id?: string; rank?: string; name?: string }[] }[] };
  let rawMatches: unknown[];
  try {
    const page = await requestCatalogue(url.toString()) as SearchPage | null;
    if (!page || typeof page.total !== 'number' || !Array.isArray(page.result)) throw new Error('Invalid catalogue search result');
    if (page.total !== page.result.length) return []; // Unseen matches might point to another concept.
    rawMatches = page.result.map(({ usage, classification }) => ({
      usage: checklistUsage(usage),
      acceptedUsage: checklistUsage(usage?.accepted),
      classification: classification?.map(({ id, rank, name }) => ({ key: id, rank: rank?.toUpperCase(), name })),
      diagnostics: { matchType: 'EXACT' },
    }));
  } catch {
    // Both endpoints use the same release. Read competing usages on the backup route as well.
    const matchUrl = new URL(buildCatalogueOfLifeMatchUrl(query));
    matchUrl.searchParams.set('verbose', 'true');
    const match = await requestCatalogue(matchUrl.toString()) as { diagnostics?: { alternatives?: unknown[] } } | null;
    if (!match?.diagnostics) throw new Error('Invalid catalogue match result');
    const alternatives = match.diagnostics.alternatives;
    rawMatches = [match, ...(Array.isArray(alternatives) ? alternatives : [])];
  }
  return rawMatches.flatMap((value) => {
    const match = parseCatalogueOfLifeMatchResponse(query, value);
    return match ? [match] : [];
  });
}

function readAcceptedTaxon(result: TaxonomyMatchCandidate): VerifiedPlantTaxon | null {
  const accepted = result.status === 'accepted' ? result : result.acceptedTaxon;
  const acceptedRank = accepted?.rank?.toLowerCase() as PlantTaxonRank | undefined;
  if (!accepted || !acceptedRank || !Object.hasOwn(TAXON_RANK_LABEL, acceptedRank) ||
      !/^[A-Z0-9]{1,16}$/.test(accepted.providerRecordId) ||
      (accepted.status && accepted.status !== 'accepted' && accepted.status !== 'unknown')) return null;
  const acceptedName = authorityName(accepted, acceptedRank);
  if (!acceptedName) return null;
  if (result.status !== 'accepted' && !result.classification.some((node) =>
    node.rank === accepted.rank && node.providerRecordId === accepted.providerRecordId &&
    bareName(normalizedNameAtRank(node.name, acceptedRank) ?? '') === bareName(acceptedName))) return null;

  const parents: VerifiedPlantTaxon['parents'] = {};
  for (const parentRank of ['species', 'genus', 'family'] as const) {
    if (parentRank === 'species' && !(acceptedRank in INFRA_MARKER)) continue;
    const node = result.classification.find((entry) => entry.rank === parentRank.toUpperCase());
    const parentName = normalizedNameAtRank(node?.name, parentRank);
    if (node && parentName && /^[A-Z0-9]{1,16}$/.test(node.providerRecordId)) {
      parents[parentRank] = { id: node.providerRecordId, rank: parentRank, scientificName: botanicalCapitalization(parentName) };
    }
  }
  return { id: accepted.providerRecordId, rank: acceptedRank, scientificName: botanicalCapitalization(acceptedName), parents };
}

/** Confirm names against the pinned taxonomy release. More than one usage can share a name without its author. */
export async function lookupPlantTaxon(
  proposedName: string,
  rank: PlantTaxonRank,
  subject?: PlantSubject,
): Promise<VerifiedPlantTaxon | null> {
  const name = normalizedNameAtRank(proposedName, rank);
  if (!name) return null;

  const phyla = subject ? ALLOWED_PHYLA[subject] : Object.values(ALLOWED_PHYLA).flat();
  const usages = (await findExactUsages({
    scientificName: botanicalCapitalization(name), expectedRank: rank, kingdom: 'Plantae', strict: true,
  })).filter((match) => {
    if (match.matchType !== 'exact' || match.rank !== rank.toUpperCase()) return false;
    const matchedName = authorityName(match, rank);
    return !!matchedName && (matchedName === name || (!name.includes('×') && bareName(matchedName) === name)) &&
      match.classification.some((node) => node.rank === 'KINGDOM' && node.name === 'Plantae') &&
      match.classification.some((node) => node.rank === 'PHYLUM' && phyla.includes(node.name));
  });
  const concepts = usages.map(readAcceptedTaxon);
  const accepted = concepts.filter((concept): concept is VerifiedPlantTaxon => !!concept);
  if (!accepted.length || accepted.length !== concepts.length) return null;

  const precise = accepted[usages.findIndex(({ status }) => status === 'accepted' || status === 'synonym')];
  if (precise && accepted.every(({ id, rank: acceptedRank }) => id === precise.id && acceptedRank === precise.rank)) return precise;

  const shared: VerifiedPlantTaxon['parents'] = {};
  for (const parentRank of ['genus', 'family'] as const) {
    if (parentRank === rank) continue;
    const groups = accepted.map((concept) => concept.rank === parentRank ? concept : concept.parents[parentRank]);
    const [group] = groups;
    if (group && groups.every((entry) => entry?.id === group.id)) shared[parentRank] = group;
  }
  const group = shared.genus ?? shared.family;
  if (!group) return null;
  const ambiguousTaxa = [...new Map(accepted.map(({ id, scientificName, rank: acceptedRank }) =>
    [id, { id, scientificName, rank: acceptedRank }])).values()];
  return { ...group, parents: shared.genus && shared.family ? { family: shared.family } : {}, ambiguousTaxa };
}

/** Japanese labels are optional. Keep the scientific name if the catalogue has none. */
export async function getCatalogueJapaneseName(id: string): Promise<string | undefined> {
  const url = CHECKLIST_DATASET + '/taxon/' + id + '/vernacular';
  const names = await requestCatalogue(url).catch(() => null);
  if (!Array.isArray(names)) return undefined;
  const match = names.find((entry) => entry?.language === 'jpn' && typeof entry.name === 'string' &&
    /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー・ 　]{1,40}$/u.test(entry.name));
  return match?.name;
}
