import { CURRENT_CATALOG_TAXA } from '../src/data/globalPlantBrain/taxonSeedRegistry';
import { getPlantDefinitionById } from '../src/data/plantDefinitions';
import { getPlantById } from '../src/data/plants';
import { getSafetyWarnings, hasDangerousLookalike } from '../src/data/safety';
import type { Plant } from '../src/types';
import {
  suggestNextPhoto,
  type IdentificationLimit, type PlantIdentificationOutcome, type PlantScanCandidate, type PlantTaxonRank,
  type PlantTaxonScope, type ReferencedPlantTaxon,
} from '../src/types/plantIdentification';
import { SUBJECT_CATEGORY_GUIDANCE, type PlantSubject, type SubjectCategory } from '../src/types/subject';
import type { TaxonConceptSeed } from '../src/types/taxonConcept';
import {
  getCatalogueJapaneseName, lookupPlantTaxon, normalizeScientificName, type VerifiedPlantTaxon,
} from '../src/utils/plantTaxonLookup';
import { getCurrentSeason, isPlantInSeason } from '../src/utils/season';
import type { PreparedPhoto } from './identificationPhotos';
import type { PlantProposal, VisionObservation } from './visionProviders';

const SCOPES: readonly PlantTaxonScope[] = ['species', 'genus', 'family'];
const LIMITS = {
  plantnet: { minimum: 0.20, precise: 0.70, gap: 0.16, comparison: 0.50 },
  claude: { minimum: 0.50, precise: 0.78, gap: 0.12, comparison: 0.65 },
} as const;

type Names = { lookup: typeof lookupPlantTaxon; japaneseName: typeof getCatalogueJapaneseName };
type FineRank = Exclude<PlantTaxonRank, 'genus' | 'family'>;

type Candidate = {
  name: string;
  rank: PlantTaxonRank;
  proposal: PlantProposal;
  plant?: Plant;
  catalogueId?: string;
  taxon?: VerifiedPlantTaxon;
  requiresLookalikeEvidence: boolean;
};

type Frontier = {
  candidates: Candidate[];
  complete: boolean;
  strongLeader: boolean;
};

type Scope = { name: string; taxon?: ReferencedPlantTaxon };

function isFineRank(rank: string): rank is FineRank {
  return rank === 'species' || rank === 'subspecies' || rank === 'variety' || rank === 'form';
}

function isPlantSubject(subject: SubjectCategory): subject is PlantSubject {
  return subject === 'vascular_plant' || subject === 'bryophyte' || subject === 'plant_alga';
}

const catalogByName = new Map<string, TaxonConceptSeed[]>();
const catalogByCol = new Map<string, TaxonConceptSeed[]>();

function addCatalogMatch(index: Map<string, TaxonConceptSeed[]>, key: string, entry: TaxonConceptSeed) {
  const current = index.get(key) ?? [];
  if (!current.includes(entry)) index.set(key, [...current, entry]);
}

for (const entry of CURRENT_CATALOG_TAXA) {
  addCatalogMatch(catalogByName, normalizeScientificName(entry.scientificName), entry);
  if (entry.preferredScientificName) {
    addCatalogMatch(catalogByName, normalizeScientificName(entry.preferredScientificName), entry);
  }
  if (entry.externalIds.col && entry.resolutionStatus !== 'conflicted') {
    addCatalogMatch(catalogByCol, entry.externalIds.col, entry);
  }
}

function catalogMatch(entries?: TaxonConceptSeed[]) {
  return entries?.length === 1 ? entries[0] : undefined;
}

function catalogEntryFor(taxon: ReferencedPlantTaxon) {
  return catalogMatch(catalogByCol.get(taxon.id)) ?? catalogMatch(catalogByName.get(normalizeScientificName(taxon.scientificName)));
}

function choosePlant(entry?: TaxonConceptSeed, stage?: string): Plant | undefined {
  if (!entry) return undefined;
  if (entry.productPlantIds.length === 1) return getPlantById(entry.productPlantIds[0]);
  return entry.productPlantIds.map(getPlantById).find((plant) => plant && plant.name === stage);
}

function sameCandidate(a: Candidate, b: Candidate) {
  return a.rank === b.rank && (a.catalogueId && b.catalogueId
    ? a.catalogueId === b.catalogueId
    : normalizeScientificName(a.name) === normalizeScientificName(b.name));
}

function scopeFor(candidate: Candidate, rank: PlantTaxonScope): Scope | undefined {
  if (candidate.rank === rank) return { name: candidate.name, taxon: candidate.taxon };
  const parent = candidate.taxon?.parents[rank];
  if (parent) return { name: parent.scientificName, taxon: parent };
  if (!candidate.plant || !isFineRank(candidate.rank)) return undefined;
  if (rank === 'species') {
    return { name: candidate.name.split(/ (?:subsp\.|var\.|f\.) /)[0] };
  }

  const taxonomy = getPlantDefinitionById(candidate.plant.id)?.taxonomy;
  const name = rank === 'genus'
    ? candidate.name.match(/^(?:×\s*)?[A-Za-z-]+/)?.[0]
    : taxonomy?.family?.match(/\(([a-z-]+)\)$/i)?.[1];
  return name ? { name } : undefined;
}

function sameScope(a: Scope, b: Scope) {
  return a.taxon && b.taxon
    ? a.taxon.id === b.taxon.id
    : normalizeScientificName(a.name) === normalizeScientificName(b.name);
}

function commonScope(scopes: readonly (Scope | undefined)[]): Scope | undefined {
  const anchor = scopes.find((scope) => scope?.taxon) ?? scopes[0];
  return anchor && scopes.every((scope) => scope && sameScope(anchor, scope)) ? anchor : undefined;
}

function asDisplayCandidate(candidate: Candidate): PlantScanCandidate {
  if (candidate.plant) {
    return {
      plant: candidate.plant,
      reason: candidate.proposal.reason,
      ...(normalizeScientificName(candidate.plant.nameLatin) !== normalizeScientificName(candidate.name)
        ? { acceptedScientificName: candidate.name } : {}),
      score: { overallRank: 1, seasonScore: isPlantInSeason(candidate.plant.season, getCurrentSeason()) ? 1 : 0 },
    };
  }
  const { id, scientificName, rank } = candidate.taxon!;
  return { taxon: { id, scientificName, rank }, score: { overallRank: 1 } };
}

function needsLookalikeEvidence(entry?: TaxonConceptSeed): boolean {
  return (entry?.productPlantIds ?? []).some((id) => getPlantById(id)?.danger === 'RED' || hasDangerousLookalike(id));
}

/** Check the same photo independently of the labels applied in the camera. */
function sharedReproductivePart(sources: readonly VisionObservation[]) {
  if (new Set(sources.map(({ provider }) => provider)).size < 2) return undefined;
  return sources[0].reproductiveParts?.find(({ photoIndex, organ }) => sources.every((source) =>
    source.reproductiveParts?.some((part) => part.photoIndex === photoIndex && part.organ === organ)));
}

/** Taxonomy confirms the names proposed by the image services. It does not read or validate photographs. */
export async function resolveIdentification(
  observations: readonly VisionObservation[],
  photos: readonly PreparedPhoto[],
  names: Names = { lookup: lookupPlantTaxon, japaneseName: getCatalogueJapaneseName },
): Promise<PlantIdentificationOutcome> {
  const vision = observations.find((source) => source.provider === 'claude');
  const subjectCategory = vision?.subjectCategory;
  const subject = subjectCategory && isPlantSubject(subjectCategory) ? subjectCategory : undefined;
  if (subjectCategory && !subject && subjectCategory !== 'unclear') {
    return { status: 'out_of_scope', category: subjectCategory, guidance: SUBJECT_CATEGORY_GUIDANCE[subjectCategory] };
  }

  const suggestedPhoto = vision?.nextPhoto ?? (subject && subject !== 'vascular_plant' ? 'close_up' : suggestNextPhoto(photos));
  const caution = new Set<string>();
  let lookupUnavailable = false;
  const requests = new Map<string, Promise<VerifiedPlantTaxon | null>>();
  function lookup(name: string, rank: PlantTaxonRank) {
    const key = rank + ':' + normalizeScientificName(name);
    const prior = requests.get(key);
    if (prior) return prior;
    const request = names.lookup(name, rank, subject).catch(() => {
      lookupUnavailable = true;
      return null;
    });
    requests.set(key, request);
    return request;
  }

  function noteRisk(entry?: TaxonConceptSeed) {
    for (const id of entry?.productPlantIds ?? []) {
      if (getPlantById(id)?.danger === 'RED' || getSafetyWarnings(id).length) caution.add(id);
    }
  }

  // Warning context is independent of which candidates survive ranking. A
  // known dangerous runner-up from either service must not disappear merely
  // because the leaders agree. Inspect all plausible local matches, including
  // ambiguous catalog names, without adding taxonomy calls or changing rank.
  if (!subject || subject === 'vascular_plant') {
    for (const source of observations) {
      for (const proposal of source.proposals) {
        if (!isFineRank(proposal.rank) || proposal.score < LIMITS[source.provider].minimum) continue;
        for (const entry of catalogByName.get(normalizeScientificName(proposal.scientificName)) ?? []) {
          noteRisk(entry);
        }
      }
    }
  }

  async function validate(proposal: PlantProposal): Promise<Candidate | null> {
    const canUseCatalog = isFineRank(proposal.rank) && (!subject || subject === 'vascular_plant');
    const local = canUseCatalog ? catalogMatch(catalogByName.get(normalizeScientificName(proposal.scientificName))) : undefined;
    noteRisk(local);
    const localPlant = choosePlant(local, proposal.plantName);
    if (local && localPlant) {
      const preferredRank = local.preferredRank ?? local.rank;
      return {
        name: local.preferredScientificName ?? local.scientificName,
        rank: isFineRank(preferredRank) ? preferredRank : proposal.rank,
        catalogueId: local.resolutionStatus === 'conflicted' ? undefined : local.externalIds.col,
        plant: localPlant,
        proposal,
        requiresLookalikeEvidence: needsLookalikeEvidence(local),
      };
    }

    const taxon = await lookup(proposal.scientificName, proposal.rank);
    if (!taxon) return null;
    const linked = canUseCatalog && isFineRank(taxon.rank) ? catalogEntryFor(taxon) : undefined;
    const parent = taxon.parents.species;
    const related = [linked, parent && catalogEntryFor(parent), ...(taxon.ambiguousTaxa ?? []).map(catalogEntryFor)];
    related.forEach(noteRisk);
    return {
      name: taxon.scientificName, rank: taxon.rank, plant: choosePlant(linked, proposal.plantName), catalogueId: taxon.id, taxon, proposal,
      requiresLookalikeEvidence: related.some(needsLookalikeEvidence),
    };
  }

  async function frontier(source: VisionObservation, accepts: (rank: PlantTaxonRank) => boolean): Promise<Frontier> {
    const limits = LIMITS[source.provider];
    const unique = new Map<string, PlantProposal>();
    for (const proposal of [...source.proposals].sort((a, b) => b.score - a.score)) {
      if (!accepts(proposal.rank) || proposal.score < limits.minimum) continue;
      const key = proposal.rank + ':' + normalizeScientificName(proposal.scientificName);
      if (!unique.has(key)) unique.set(key, proposal);
    }
    const ordered = [...unique.values()];
    const [best] = ordered;
    if (!best) return { candidates: [], complete: true, strongLeader: false };

    const near = ordered.filter(({ score }) => best.score - score < limits.gap);
    const resolved = await Promise.all(near.slice(0, 3).map(validate));
    const candidates = resolved.filter((candidate): candidate is Candidate => !!candidate);
    const complete = candidates.length === near.length;
    const leader = candidates[0];
    return {
      candidates,
      complete,
      strongLeader: !!leader && complete && best.score >= limits.precise &&
        candidates.every((candidate) => sameCandidate(candidate, leader)),
    };
  }

  const sources = observations.filter((source) => {
    const supportedSubject = source.provider === 'plantnet' || (source.subjectCategory && isPlantSubject(source.subjectCategory));
    return supportedSubject && source.proposals.some(({ score }) => score >= LIMITS[source.provider].minimum);
  });
  const fine = await Promise.all(sources.map(async (source) => ({ source, ...(await frontier(source, isFineRank)) })));
  const first = fine[0]?.candidates[0];
  const candidates = fine.flatMap((part) => part.candidates);
  const incomplete = fine.some((part) => !part.complete);
  const preciseAgreement = !!first && isFineRank(first.rank) && fine.every((part) => part.strongLeader && sameCandidate(first, part.candidates[0]));
  const requiresEvidence = candidates.some((candidate) => candidate.requiresLookalikeEvidence);
  const sharedPart = sharedReproductivePart(sources);
  const holdForLookalike = requiresEvidence && (!preciseAgreement || !sharedPart);
  const nextPhoto = holdForLookalike
    ? (sharedPart?.organ === 'flower' ? 'fruit' : 'flower')
    : suggestedPhoto;
  const reason: IdentificationLimit | undefined = holdForLookalike
    ? 'lookalike'
    : candidates.some(({ taxon }) => taxon?.ambiguousTaxa) ? 'ambiguous_name'
      : incomplete ? 'name_unverified' : candidates.some((candidate) => first && !sameCandidate(first, candidate))
      ? 'different_candidates'
      : undefined;
  const cautionPlantIds = () => [...caution].sort();

  async function identified(
    firstCandidate: PlantScanCandidate,
    mode: 'agreement' | 'single' | 'broader',
    alternatives: PlantScanCandidate[] = [],
  ): Promise<PlantIdentificationOutcome> {
    const display: [PlantScanCandidate, ...PlantScanCandidate[]] = [firstCandidate, ...alternatives];
    await Promise.all(display.map(async (candidate, index) => {
      candidate.score.overallRank = index + 1;
      if (!candidate.plant) candidate.taxon.japaneseName = await names.japaneseName(candidate.taxon.id).catch(() => undefined);
    }));
    return {
      status: 'identified',
      candidates: display,
      nextPhoto: mode === 'broader' ? nextPhoto : undefined,
      review: {
        providers: [...new Set(sources.map(({ provider }) => provider))],
        mode,
        limitedBy: mode === 'broader' ? reason : undefined,
        cautionPlantIds: cautionPlantIds(),
      },
    };
  }

  const bothSources = new Set(sources.map(({ provider }) => provider)).size > 1;
  if (first && preciseAgreement && !holdForLookalike && subjectCategory !== 'unclear' && !vision?.nextPhoto &&
      (first.rank === 'species' || bothSources)) {
    // A specialist may recognize horsetail without deciding its growth stage.
    const representative = candidates.find(({ plant }) => !!plant) ?? first;
    const alternatives = [...sources[0].proposals]
      .filter((item) => isFineRank(item.rank) && normalizeScientificName(item.scientificName) !== normalizeScientificName(first.proposal.scientificName) &&
        sources.every((source) => source.proposals.some((match) => isFineRank(match.rank) &&
          match.score >= LIMITS[source.provider].comparison &&
          normalizeScientificName(match.scientificName) === normalizeScientificName(item.scientificName))))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    const seen = [representative];
    const verified = (await Promise.all(alternatives.map(validate))).flatMap((candidate) => {
      if (!candidate || candidate.rank !== first.rank || seen.some((previous) => sameCandidate(previous, candidate)) ||
          (candidate.requiresLookalikeEvidence && !sharedPart)) return [];
      seen.push(candidate);
      return [asDisplayCandidate(candidate)];
    });
    return identified(asDisplayCandidate(representative), bothSources ? 'agreement' : 'single', verified);
  }

  // Use direct genus/family predictions if a species name was not recognized.
  // A direct prediction cannot override a conflicting, verified contender.
  const genusFrontiers = new Map<VisionObservation, Promise<Frontier>>();
  function genusFrontier(source: VisionObservation) {
    const existing = genusFrontiers.get(source);
    if (existing) return existing;
    const result = frontier(source, (rank) => rank === 'genus');
    genusFrontiers.set(source, result);
    return result;
  }
  for (const rank of SCOPES) {
    if (rank === 'species' && (holdForLookalike || subjectCategory === 'unclear' ||
        !candidates.some((candidate) => candidate.rank !== 'species') ||
        !fine.every((part) => part.strongLeader || (part.complete && part.candidates.some(({ proposal }) =>
          proposal.score >= LIMITS[part.source.provider].precise))))) continue;
    const scoped = await Promise.all(fine.map(async (part) => {
      const fromFine = part.complete ? commonScope(part.candidates.map((candidate) => scopeFor(candidate, rank))) : undefined;
      if (fromFine || rank === 'species') return fromFine;
      let direct = rank === 'genus'
        ? await genusFrontier(part.source)
        : await frontier(part.source, (proposalRank) => proposalRank === rank);
      if (rank === 'family' && direct.complete && !direct.candidates.length) direct = await genusFrontier(part.source);
      if (!direct.complete) return undefined;
      const group = commonScope(direct.candidates.map((candidate) => scopeFor(candidate, rank)));
      if (!group || part.candidates.some((candidate) => {
        const parent = scopeFor(candidate, rank);
        return parent && !sameScope(parent, group);
      })) return undefined;
      return group;
    }));
    const shared = commonScope(scoped);
    if (!shared) continue;
    const verified = shared.taxon ?? await lookup(shared.name, rank);
    if (!verified || verified.rank !== rank) continue;
    return identified({
      taxon: { id: verified.id, rank, scientificName: verified.scientificName },
      score: { overallRank: 1 },
    }, 'broader');
  }

  if (!candidates.length && subjectCategory === 'unclear') {
    return { status: 'out_of_scope', category: 'unclear', guidance: SUBJECT_CATEGORY_GUIDANCE.unclear };
  }
  if (lookupUnavailable && !holdForLookalike) return { status: 'catalogue_unavailable', nextPhoto, cautionPlantIds: cautionPlantIds() };
  return { status: 'unidentified', reason, nextPhoto, cautionPlantIds: cautionPlantIds() };
}
