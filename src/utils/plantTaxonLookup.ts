import { COL_XR_SOURCE_VERSION, resolveCatalogueOfLifeName } from '../services/globalPlantBrain/taxonomy/catalogueOfLifeResolver';
import type { PlantTaxonRank, ReferencedPlantTaxon } from '../types/plantIdentification';
import type { PlantSubject } from '../types/subject';

const CHECKLIST_API = 'https://api.checklistbank.org';
const REQUEST_TIMEOUT = 3_500;
const ALLOWED_PHYLA: Record<PlantSubject, readonly string[]> = {
  vascular_plant: ['Tracheophyta'],
  bryophyte: ['Bryophyta', 'Marchantiophyta', 'Anthocerotophyta'],
  plant_alga: ['Chlorophyta', 'Charophyta', 'Rhodophyta'],
};

export type VerifiedPlantTaxon = ReferencedPlantTaxon & {
  parents: Partial<Record<'genus' | 'family', ReferencedPlantTaxon>>;
};

export function normalizeScientificName(name: string): string {
  return name.normalize('NFKC').replace(/\s*×\s*/g, ' × ').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function catalogueTaxonUrl(id: string): `https://${string}` {
  return `https://www.checklistbank.org/dataset/${COL_XR_SOURCE_VERSION.datasetKey}/taxon/${id}`;
}

function scientificNameForRank(value: unknown, rank: PlantTaxonRank): value is string {
  if (typeof value !== 'string' || value.length > 90) return false;
  return rank === 'species'
    ? /^(?:× ?)?[a-z-]+ (?:× ?)?[a-z-]+$/i.test(value)
    : /^[a-z-]+$/i.test(value);
}

async function requestCatalogue(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
    if (!response.ok) throw new Error(`Plant catalogue HTTP ${response.status}`);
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
  const name = normalizeScientificName(proposedName);
  if (!scientificNameForRank(name, rank)) return null;

  const expectedRank = rank.toUpperCase();
  const result = await resolveCatalogueOfLifeName({
    scientificName: name.replace(/[a-z]/, (letter) => letter.toUpperCase()),
    expectedRank: rank,
    kingdom: 'Plantae',
    strict: true,
  }, requestCatalogue);
  const phyla = subject ? ALLOWED_PHYLA[subject] : Object.values(ALLOWED_PHYLA).flat();
  if (result?.matchType !== 'exact' || result.rank !== expectedRank ||
      !result.canonicalName || normalizeScientificName(result.canonicalName) !== name ||
      !result.classification.some((node) => node.rank === 'KINGDOM' && node.name === 'Plantae') ||
      !result.classification.some((node) => node.rank === 'PHYLUM' && phyla.includes(node.name))) {
    return null;
  }

  const accepted = result.status === 'accepted' ? result : result.status === 'synonym' ? result.acceptedTaxon : undefined;
  if (accepted?.rank !== expectedRank || !/^[A-Z0-9]{1,16}$/.test(accepted.providerRecordId) ||
      !scientificNameForRank(accepted.canonicalName, rank)) return null;

  const parents: VerifiedPlantTaxon['parents'] = {};
  for (const parentRank of ['genus', 'family'] as const) {
    const node = result.classification.find((entry) => entry.rank === parentRank.toUpperCase());
    if (node && scientificNameForRank(node.name, parentRank) && /^[A-Z0-9]{1,16}$/.test(node.providerRecordId)) {
      parents[parentRank] = { id: node.providerRecordId, rank: parentRank, scientificName: node.name };
    }
  }
  return { id: accepted.providerRecordId, rank, scientificName: accepted.canonicalName, parents };
}

/** Japanese labels are optional. Keep the scientific name if the catalogue has none. */
export async function getCatalogueJapaneseName(id: string): Promise<string | undefined> {
  const url = `${CHECKLIST_API}/dataset/${COL_XR_SOURCE_VERSION.datasetKey}/taxon/${id}/vernacular`;
  const names = await requestCatalogue(url).catch(() => null);
  if (!Array.isArray(names)) return undefined;
  const match = names.find((entry) => entry?.language === 'jpn' && typeof entry.name === 'string' &&
    /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー・ 　]{1,40}$/u.test(entry.name));
  return match?.name;
}
