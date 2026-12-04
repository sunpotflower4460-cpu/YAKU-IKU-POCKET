import { COL_XR_SOURCE_VERSION, resolveCatalogueOfLifeName } from '../services/globalPlantBrain/taxonomy/catalogueOfLifeResolver';
import { TAXON_RANK_LABEL, type PlantTaxonRank, type PlantTaxonScope, type ReferencedPlantTaxon } from '../types/plantIdentification';
import type { PlantSubject } from '../types/subject';

const CHECKLIST_API = 'https://api.checklistbank.org';
const REQUEST_TIMEOUT = 3_500;
const ALLOWED_PHYLA: Record<PlantSubject, readonly string[]> = {
  vascular_plant: ['Tracheophyta'],
  bryophyte: ['Bryophyta', 'Marchantiophyta', 'Anthocerotophyta'],
  plant_alga: ['Chlorophyta', 'Charophyta', 'Rhodophyta'],
};

export type VerifiedPlantTaxon = ReferencedPlantTaxon & {
  parents: Partial<Record<PlantTaxonScope, ReferencedPlantTaxon>>;
};

export function normalizeScientificName(name: string): string {
  return name.normalize('NFKC').replace(/\s*×\s*/g, ' × ').trim().replace(/\s+/g, ' ').toLowerCase()
    .replace(/ (?:ssp|subsp)\.? (?=[a-z])/g, ' subsp. ')
    .replace(/ var\.? (?=[a-z])/g, ' var. ');
}

export function catalogueTaxonUrl(id: string): `https://${string}` {
  return `https://www.checklistbank.org/dataset/${COL_XR_SOURCE_VERSION.datasetKey}/taxon/${id}`;
}

const BINOMIAL = '(?:× ?)?[a-z-]+ (?:× ?)?[a-z-]+';
const SPECIES_NAME = new RegExp('^' + BINOMIAL + '$', 'i');
const INFRASPECIFIC_NAME = new RegExp('^(' + BINOMIAL + ') (?:(subsp\\.|var\\.) )?([a-z-]+)$', 'i');

export function rankForProposedName(name: string, statedRank: PlantTaxonRank): PlantTaxonRank {
  const normalized = normalizeScientificName(name);
  if (statedRank === 'species') {
    if (normalized.includes(' subsp. ')) return 'subspecies';
    if (normalized.includes(' var. ')) return 'variety';
  }
  return statedRank;
}

/** ChecklistBank omits the rank marker from canonical infraspecific names. */
function normalizedNameAtRank(value: unknown, rank: PlantTaxonRank): string | undefined {
  if (typeof value !== 'string' || value.length > 90) return undefined;
  const name = normalizeScientificName(value);
  if (rank === 'species') return SPECIES_NAME.test(name) ? name : undefined;
  if (rank === 'genus' || rank === 'family') return /^[a-z-]+$/.test(name) ? name : undefined;
  const match = INFRASPECIFIC_NAME.exec(name);
  const marker = rank === 'subspecies' ? 'subsp.' : 'var.';
  if (!match || (match[2] && match[2] !== marker)) return undefined;
  return [match[1], marker, match[3]].join(' ');
}

function botanicalCapitalization(name: string): string {
  return name.replace(/[a-z]/, (letter) => letter.toUpperCase());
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

/** Match a name against the pinned Catalogue of Life release, without sending the photo. */
export async function lookupPlantTaxon(
  proposedName: string,
  rank: PlantTaxonRank,
  subject?: PlantSubject,
): Promise<VerifiedPlantTaxon | null> {
  const name = normalizedNameAtRank(proposedName, rank);
  if (!name) return null;

  const result = await resolveCatalogueOfLifeName({
    scientificName: botanicalCapitalization(name),
    expectedRank: rank,
    kingdom: 'Plantae',
    strict: true,
  }, requestCatalogue);
  const phyla = subject ? ALLOWED_PHYLA[subject] : Object.values(ALLOWED_PHYLA).flat();
  if (result?.matchType !== 'exact' || result.rank !== rank.toUpperCase() ||
      normalizedNameAtRank(result.canonicalName, rank) !== name ||
      !result.classification.some((node) => node.rank === 'KINGDOM' && node.name === 'Plantae') ||
      !result.classification.some((node) => node.rank === 'PHYLUM' && phyla.includes(node.name))) {
    return null;
  }

  const accepted = result.status === 'accepted' ? result : result.status === 'synonym' ? result.acceptedTaxon : undefined;
  const acceptedRank = accepted?.rank?.toLowerCase() as PlantTaxonRank | undefined;
  if (!accepted || !acceptedRank || !Object.hasOwn(TAXON_RANK_LABEL, acceptedRank) ||
      !/^[A-Z0-9]{1,16}$/.test(accepted.providerRecordId) ||
      (accepted.status && accepted.status !== 'accepted' && accepted.status !== 'unknown')) return null;
  const acceptedName = normalizedNameAtRank(accepted.canonicalName, acceptedRank);
  if (!acceptedName) return null;
  if (acceptedRank !== rank && !result.classification.some((node) =>
    node.rank === accepted.rank && node.providerRecordId === accepted.providerRecordId &&
    normalizedNameAtRank(node.name, acceptedRank) === acceptedName)) return null;

  const parents: VerifiedPlantTaxon['parents'] = {};
  for (const parentRank of ['species', 'genus', 'family'] as const) {
    if (parentRank === 'species' && acceptedRank !== 'subspecies' && acceptedRank !== 'variety') continue;
    const node = result.classification.find((entry) => entry.rank === parentRank.toUpperCase());
    const parentName = normalizedNameAtRank(node?.name, parentRank);
    if (node && parentName && /^[A-Z0-9]{1,16}$/.test(node.providerRecordId)) {
      parents[parentRank] = { id: node.providerRecordId, rank: parentRank, scientificName: botanicalCapitalization(parentName) };
    }
  }
  return { id: accepted.providerRecordId, rank: acceptedRank, scientificName: botanicalCapitalization(acceptedName), parents };
}

/** Japanese labels are optional. Keep the scientific name if the catalogue has none. */
export async function getCatalogueJapaneseName(id: string): Promise<string | undefined> {
  const url = CHECKLIST_API + '/dataset/' + COL_XR_SOURCE_VERSION.datasetKey + '/taxon/' + id + '/vernacular';
  const names = await requestCatalogue(url).catch(() => null);
  if (!Array.isArray(names)) return undefined;
  const match = names.find((entry) => entry?.language === 'jpn' && typeof entry.name === 'string' &&
    /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー・ 　]{1,40}$/u.test(entry.name));
  return match?.name;
}
