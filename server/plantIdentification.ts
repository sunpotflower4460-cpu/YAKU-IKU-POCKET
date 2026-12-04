import { getPlantDefinitionById } from '../src/data/plantDefinitions';
import { PLANTS } from '../src/data/plants';
import { getSafetyWarnings } from '../src/data/safety';
import type { Plant } from '../src/types';
import {
  suggestNextPhoto,
  type PlantIdentificationOutcome, type PlantScanCandidate, type PlantTaxonRank,
  type ReferencedPlantTaxon, type VisionProvider,
} from '../src/types/plantIdentification';
import { SUBJECT_CATEGORY_GUIDANCE, type PlantSubject, type SubjectCategory } from '../src/types/subject';
import {
  getCatalogueJapaneseName, lookupPlantTaxon, normalizeScientificName, type VerifiedPlantTaxon,
} from '../src/utils/plantTaxonLookup';
import { getCurrentSeason, isPlantInSeason } from '../src/utils/season';
import type { PreparedPhoto } from './identificationPhotos';
import type { PlantProposal, VisionObservation } from './visionProviders';

const RANKS: readonly PlantTaxonRank[] = ['species', 'genus', 'family'];
const BROAD_RANKS = ['genus', 'family'] as const;
const LIMITS = {
  plantnet: { minimum: 0.20, species: 0.70, gap: 0.16 },
  claude: { minimum: 0.50, species: 0.78, gap: 0.12 },
} as const;

type NameLookup = typeof lookupPlantTaxon;
type NameLabel = typeof getCatalogueJapaneseName;
type Names = { lookup: NameLookup; japaneseName: NameLabel };

type Candidate = {
  plant?: Plant;
  taxon?: VerifiedPlantTaxon;
  normalizedName: string;
  proposal: PlantProposal;
};

type Evidence = {
  source: VisionObservation;
  leader: Candidate;
  contenders: Candidate[];
  clearSpecies: boolean;
  incomplete: boolean;
};

const catalogByName = new Map<string, Plant[]>();
for (const plant of PLANTS) {
  const key = normalizeScientificName(plant.nameLatin);
  const plants = catalogByName.get(key) ?? [];
  plants.push(plant);
  catalogByName.set(key, plants);
}

function exactCatalogPlant(name: string, stage?: string): Plant | undefined {
  const plants = catalogByName.get(normalizeScientificName(name));
  return plants?.length === 1 ? plants[0] : plants?.find((plant) => plant.name === stage);
}

function isPlantSubject(subject: SubjectCategory): subject is PlantSubject {
  return subject === 'vascular_plant' || subject === 'bryophyte' || subject === 'plant_alga';
}

function catalogParent(candidate: Candidate, rank: typeof BROAD_RANKS[number]): string | undefined {
  if (!candidate.plant) return undefined;
  const value = getPlantDefinitionById(candidate.plant.id)?.taxonomy[rank];
  return value?.match(/\(([a-z-]+)\)$/i)?.[1];
}

function scopedParent(candidate: Candidate, rank: typeof BROAD_RANKS[number]) {
  const taxon = candidate.taxon?.rank === rank
    ? candidate.taxon
    : candidate.taxon?.parents[rank];
  return {
    name: taxon?.scientificName ?? catalogParent(candidate, rank),
    taxon,
  };
}

function asDisplayCandidate(candidate: Candidate): PlantScanCandidate {
  if (candidate.plant) {
    return {
      plant: candidate.plant,
      reason: candidate.proposal.reason,
      score: { overallRank: 1, seasonScore: isPlantInSeason(candidate.plant.season, getCurrentSeason()) ? 1 : 0 },
    };
  }
  const taxon = candidate.taxon!;
  return {
    taxon: { id: taxon.id, scientificName: taxon.scientificName, rank: taxon.rank },
    score: { overallRank: 1 },
  };
}

/** The visual providers establish their own rankings. Taxonomy checks the names and resolves synonyms. */
export async function resolveIdentification(
  observations: readonly VisionObservation[],
  photos: readonly PreparedPhoto[],
  names: Names = { lookup: lookupPlantTaxon, japaneseName: getCatalogueJapaneseName },
): Promise<PlantIdentificationOutcome> {
  const vision = observations.find((entry) => entry.provider === 'claude');
  const subjectCategory = vision?.subjectCategory;
  const subject = subjectCategory && isPlantSubject(subjectCategory) ? subjectCategory : undefined;
  if (subjectCategory && !subject && subjectCategory !== 'unclear') {
    return { status: 'out_of_scope', category: subjectCategory, guidance: SUBJECT_CATEGORY_GUIDANCE[subjectCategory] };
  }

  const nextPhoto = vision?.nextPhoto ?? (subject && subject !== 'vascular_plant' ? 'close_up' : suggestNextPhoto(photos));
  const providers: VisionProvider[] = observations.map(({ provider }) => provider);
  const caution = new Set<string>();
  let lookupUnavailable = false;
  const nameRequests = new Map<string, Promise<VerifiedPlantTaxon | null>>();
  function lookup(name: string, rank: PlantTaxonRank): Promise<VerifiedPlantTaxon | null> {
    const key = rank + ':' + normalizeScientificName(name);
    let request = nameRequests.get(key);
    if (!request) {
      request = names.lookup(name, rank, subject).catch(() => {
        lookupUnavailable = true;
        return null;
      });
      nameRequests.set(key, request);
    }
    return request;
  }

  function noteRisk(plant?: Plant) {
    if (plant && (plant.danger === 'RED' || getSafetyWarnings(plant.id).length)) caution.add(plant.id);
  }

  async function validateProposal(proposal: PlantProposal): Promise<Candidate | null> {
    const canUseCatalog = proposal.rank === 'species' && (!subject || subject === 'vascular_plant');
    let plant = canUseCatalog ? exactCatalogPlant(proposal.scientificName, proposal.plantName) : undefined;
    const taxon = plant ? undefined : (await lookup(proposal.scientificName, proposal.rank)) ?? undefined;
    if (taxon && canUseCatalog) plant = exactCatalogPlant(taxon.scientificName, proposal.plantName);
    if (!plant && !taxon) return null;
    noteRisk(plant);
    const normalizedName = normalizeScientificName(taxon?.scientificName ?? plant!.nameLatin);
    return { plant, taxon, normalizedName, proposal };
  }

  async function evaluate(observation: VisionObservation): Promise<Evidence | null> {
    const limits = LIMITS[observation.provider];
    const proposals = [...observation.proposals].sort((a, b) => b.score - a.score);
    for (const entry of proposals) {
      if (entry.rank === 'species') noteRisk(exactCatalogPlant(entry.scientificName, entry.plantName));
    }
    for (const rank of RANKS) {
      const ordered = proposals.filter((proposal) => proposal.rank === rank && proposal.score >= limits.minimum);
      const [best] = ordered;
      if (!best) continue;
      const nearby = ordered.filter(({ score }) => best.score - score < limits.gap).slice(0, 3);
      const results = await Promise.all(nearby.map(validateProposal));
      const contenders = results.filter((result): result is Candidate => !!result);
      const [leader] = contenders;
      if (!leader) continue;

      // Synonyms of the same accepted name provide one possibility.
      const incomplete = contenders.length !== results.length;
      const clearSpecies = rank === 'species' && !!results[0] && !incomplete && !observation.nextPhoto &&
        best.score >= limits.species && contenders.every((item) => item.normalizedName === leader.normalizedName);
      return { source: observation, leader, contenders, clearSpecies, incomplete };
    }
    return null;
  }

  const eligible = observations.filter(({ provider, subjectCategory: category }) =>
    provider === 'plantnet' || (category && isPlantSubject(category))
  );
  const usable = (await Promise.all(eligible.map(evaluate))).filter((item): item is Evidence => !!item);
  const [first] = usable;
  const riskIds = [...caution].sort();
  if (!first) {
    if (subjectCategory === 'unclear') {
      return { status: 'out_of_scope', category: 'unclear', guidance: SUBJECT_CATEGORY_GUIDANCE.unclear };
    }
    return lookupUnavailable
      ? { status: 'catalogue_unavailable', nextPhoto }
      : { status: 'unidentified', nextPhoto, cautionPlantIds: riskIds };
  }

  async function identified(
    firstCandidate: PlantScanCandidate,
    mode: 'agreement' | 'single' | 'broader',
    alternatives: PlantScanCandidate[] = [],
  ): Promise<PlantIdentificationOutcome> {
    const candidates: [PlantScanCandidate, ...PlantScanCandidate[]] = [firstCandidate, ...alternatives];
    await Promise.all(candidates.map(async (candidate, index) => {
      candidate.score.overallRank = index + 1;
      if (!candidate.plant) candidate.taxon.japaneseName = await names.japaneseName(candidate.taxon.id).catch(() => undefined);
    }));
    return {
      status: 'identified',
      candidates,
      nextPhoto: mode === 'broader' ? nextPhoto : undefined,
      review: { providers, mode, cautionPlantIds: [...caution].sort() },
    };
  }

  const corroboratedSpecies = usable.every(({ clearSpecies, leader }) => clearSpecies &&
    leader.normalizedName === first.leader.normalizedName);
  if (corroboratedSpecies && subjectCategory !== 'unclear' && !vision?.nextPhoto) {
    // A specialist may recognize horsetail without deciding its growth stage.
    // Use a matching catalog card when the vision assessment distinguishes it.
    const representative = usable.find(({ leader }) => leader.plant)?.leader ?? first.leader;
    const readAlternatives = ({ source }: Evidence) => source.proposals.filter(({ rank, score }) =>
      rank === 'species' && score >= (source.provider === 'plantnet' ? 0.50 : 0.65)
    );
    const alternatives = readAlternatives(first)
      .filter(({ scientificName }) => {
        const key = normalizeScientificName(scientificName);
        return key !== normalizeScientificName(first.leader.proposal.scientificName) && usable.every((evidence) =>
          readAlternatives(evidence).some((item) => normalizeScientificName(item.scientificName) === key)
        );
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    const seen = new Set([representative.normalizedName]);
    const verified = (await Promise.all(alternatives.map(validateProposal))).flatMap((candidate) => {
      if (!candidate || seen.has(candidate.normalizedName)) return [];
      seen.add(candidate.normalizedName);
      return [asDisplayCandidate(candidate)];
    });
    return identified(asDisplayCandidate(representative), usable.length > 1 ? 'agreement' : 'single', verified);
  }

  if (usable.every(({ incomplete }) => !incomplete)) {
    const contenders = usable.flatMap(({ contenders }) => contenders);
    for (const rank of BROAD_RANKS) {
      const groups = contenders.map((candidate) => scopedParent(candidate, rank));
      const name = groups[0]?.name;
      if (!name || !groups.every((group) => group.name && normalizeScientificName(group.name) === normalizeScientificName(name))) continue;
      const verified = groups.find((group) => group.taxon)?.taxon ?? await lookup(name, rank);
      if (!verified) continue;
      return identified({
        taxon: { id: verified.id, rank, scientificName: verified.scientificName },
        score: { overallRank: 1 },
      }, 'broader');
    }
  }

  return {
    status: 'unidentified',
    reason: usable.length > 1 || usable.some(({ contenders }) => contenders.length > 1) ? 'different_candidates' : undefined,
    nextPhoto,
    cautionPlantIds: riskIds,
  };
}
