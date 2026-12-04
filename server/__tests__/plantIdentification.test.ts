import { PLANTS } from '../../src/data/plants';
import type { PlantTaxonRank, ReferencedPlantTaxon } from '../../src/types/plantIdentification';
import { lookupPlantTaxon, type VerifiedPlantTaxon } from '../../src/utils/plantTaxonLookup';
import { resolveIdentification } from '../plantIdentification';
import type { PreparedPhoto } from '../identificationPhotos';
import type { PlantProposal, VisionObservation } from '../visionProviders';

const photos: PreparedPhoto[] = [{ organ: 'leaf', image: Buffer.from('jpeg') }];
const genus: ReferencedPlantTaxon = { id: 'GEN1', rank: 'genus', scientificName: 'Fatsia' };
const family: ReferencedPlantTaxon = { id: 'FAM1', rank: 'family', scientificName: 'Araliaceae' };
const records: Record<string, VerifiedPlantTaxon> = {
  'Fatsia japonica': { id: '3DVXK', rank: 'species', scientificName: 'Fatsia japonica', parents: { genus, family } },
  'Aralia japonica': { id: '3DVXK', rank: 'species', scientificName: 'Fatsia japonica', parents: { genus, family } },
  'Fatsia polycarpa': { id: 'SPEC2', rank: 'species', scientificName: 'Fatsia polycarpa', parents: { genus, family } },
  Fatsia: { ...genus, parents: { family } },
  Araliaceae: { ...family, parents: {} },
};

function proposition(scientificName: string, score: number, rank: PlantTaxonRank = 'species'): PlantProposal {
  return { scientificName, score, rank };
}

function observation(provider: 'plantnet' | 'claude', proposals: PlantProposal[], rest: Partial<VisionObservation> = {}): VisionObservation {
  return { provider, proposals, ...(provider === 'claude' ? { subjectCategory: 'vascular_plant' } : {}), ...rest };
}

function names() {
  return {
    lookup: jest.fn(async (proposed: string): Promise<VerifiedPlantTaxon | null> => records[proposed] ?? null),
    japaneseName: jest.fn(async (id: string) => id === '3DVXK' ? 'ヤツデ' : undefined),
  };
}

describe('candidate reliability across image providers', () => {
  it('shows provider coverage beyond the local catalog with a sourced name', async () => {
    const sources = names();
    const result = await resolveIdentification([observation('plantnet', [proposition('Fatsia japonica', 0.94)])], photos, sources);
    expect(result).toMatchObject({
      status: 'identified', candidates: [{ taxon: { id: '3DVXK', rank: 'species', japaneseName: 'ヤツデ' } }],
      review: { mode: 'single', providers: ['plantnet'] },
    });
    expect(sources.lookup).toHaveBeenCalledWith('Fatsia japonica', 'species', undefined);
  });

  it('uses accepted names to find agreement across providers and returns each named taxon once', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.91)]),
      observation('claude', [proposition('Aralia japonica', 0.92)]),
    ], photos, names());
    expect(result).toMatchObject({
      status: 'identified', candidates: [{ taxon: { id: '3DVXK', scientificName: 'Fatsia japonica' } }],
      review: { mode: 'agreement', providers: ['plantnet', 'claude'] },
    });
    if (result.status === 'identified') expect(result.candidates).toHaveLength(1);
  });

  it('uses curated catalog observations when a name is already known', async () => {
    const sources = names();
    const result = await resolveIdentification([
      observation('claude', [proposition(PLANTS[0].nameLatin, 0.90)]),
    ], photos, sources);
    expect(result).toMatchObject({ status: 'identified', candidates: [{ plant: { id: PLANTS[0].id } }] });
    expect(sources.lookup).not.toHaveBeenCalled();
  });

  it('keeps a second possibility when both services list it behind a clear leader', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.96), proposition('Fatsia polycarpa', 0.55)]),
      observation('claude', [proposition('Fatsia japonica', 0.96), proposition('Fatsia polycarpa', 0.69)]),
    ], photos, names());
    expect(result).toMatchObject({
      status: 'identified',
      candidates: [
        { taxon: { id: '3DVXK' }, score: { overallRank: 1 } },
        { taxon: { id: 'SPEC2' }, score: { overallRank: 2 } },
      ],
    });
  });

  it('returns the verified genus when two image services disagree among congeners', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.89)]),
      observation('claude', [proposition('Fatsia polycarpa', 0.91)]),
    ], photos, names());
    expect(result).toMatchObject({
      status: 'identified', nextPhoto: 'whole', candidates: [{ taxon: { rank: 'genus', id: 'GEN1' } }],
      review: { mode: 'broader' },
    });
  });

  it('uses the family when there is a family-level match across different genera', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.91)]),
      observation('claude', [proposition('Aralia elata', 0.91)], { nextPhoto: 'flower' }),
    ], photos, names());
    expect(result).toMatchObject({
      status: 'identified', nextPhoto: 'flower', candidates: [{ taxon: { rank: 'family', id: 'FAM1' } }],
      review: { mode: 'broader' },
    });
  });

  it('keeps a toxic contender in the warning context when the providers cannot agree on a family', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.93)]),
      observation('claude', [proposition('Aconitum japonicum', 0.94)]),
    ], photos, names());
    expect(result).toMatchObject({
      status: 'unidentified', reason: 'different_candidates', cautionPlantIds: ['p024'],
    });
  });

  it('does not confirm a species across nearly tied predictions from the same provider', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia polycarpa', 0.83), proposition('Fatsia japonica', 0.87)]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', candidates: [{ taxon: { rank: 'genus' } }] });
  });

  it('keeps a broader match when the vision service requests a diagnostic photo', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.98)]),
      observation('claude', [proposition('Fatsia japonica', 0.85)], { nextPhoto: 'fruit' }),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', nextPhoto: 'fruit', candidates: [{ taxon: { rank: 'genus' } }] });
  });

  it('uses an explicitly supported genus if the species name cannot be verified', async () => {
    const result = await resolveIdentification([
      observation('claude', [proposition('Fatsia fictionalensis', 0.92), proposition('Fatsia', 0.84, 'genus')]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', candidates: [{ taxon: { rank: 'genus' } }] });
  });

  it('does not promote a runner-up name when the higher-scoring possibility failed name verification', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia fictionalensis', 0.95), proposition('Fatsia japonica', 0.90)]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'unidentified' });
  });

  it.each(['mushroom', 'multiple_subjects', 'dead_or_processed_plant'] as const)(
    'holds identification when the photos are reported as %s',
    async (subjectCategory) => {
      const sources = names();
      const result = await resolveIdentification([
        observation('plantnet', [proposition('Fatsia japonica', 0.98)]),
        observation('claude', [], { subjectCategory }),
      ], photos, sources);
      expect(result).toMatchObject({ status: 'out_of_scope', category: subjectCategory });
      expect(sources.lookup).not.toHaveBeenCalled();
    }
  );

  it('holds species level when the second model cannot see the subject clearly', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.98)]),
      observation('claude', [], { subjectCategory: 'unclear' }),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', candidates: [{ taxon: { rank: 'genus' } }] });
  });

  it('does not use a proposed name from an unclear vision classification', async () => {
    const result = await resolveIdentification([
      observation('claude', [proposition('Fatsia japonica', 0.95)], { subjectCategory: 'unclear' }),
    ], photos, names());
    expect(result).toMatchObject({ status: 'out_of_scope', category: 'unclear' });
  });

  it('does not choose a catalog growth stage from a shared species name alone', async () => {
    const sources = names();
    sources.lookup.mockImplementation(async (name) => name === 'Equisetum arvense'
      ? { id: '6FYFR', rank: 'species', scientificName: name, parents: {} }
      : null);
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Equisetum arvense', 0.91)]),
    ], photos, sources);
    expect(result).toMatchObject({ status: 'identified', candidates: [{ taxon: { id: '6FYFR' } }] });

    const visibleStage = await resolveIdentification([
      observation('claude', [{ ...proposition('Equisetum arvense', 0.91), plantName: 'ツクシ' }]),
    ], photos, sources);
    expect(visibleStage).toMatchObject({ status: 'identified', candidates: [{ plant: { id: 'p009' } }] });
  });

  it('treats unavailable taxonomy as a service issue, and retains other local candidates', async () => {
    const sources = names();
    sources.lookup.mockRejectedValue(new Error('temporarily unavailable'));
    expect(await resolveIdentification([observation('plantnet', [proposition('Fatsia japonica', 0.91)])], photos, sources))
      .toMatchObject({ status: 'catalogue_unavailable' });
    expect(await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.91)]),
      observation('claude', [proposition(PLANTS[0].nameLatin, 0.90)]),
    ], photos, sources)).toMatchObject({ status: 'identified', candidates: [{ plant: { id: PLANTS[0].id } }] });
  });
});

describe('strict scientific name resolution', () => {
  const good = {
    usage: { key: '3DVXK', name: 'Fatsia japonica (Thunb.) Decne. & Planch.', canonicalName: 'Fatsia japonica', rank: 'SPECIES', status: 'ACCEPTED' },
    diagnostics: { matchType: 'EXACT' },
    classification: [
      { key: 'P', rank: 'KINGDOM', name: 'Plantae' },
      { key: 'TP', rank: 'PHYLUM', name: 'Tracheophyta' },
      { key: 'GEN1', rank: 'GENUS', name: 'Fatsia' },
    ],
  };
  afterEach(() => jest.restoreAllMocks());

  it('uses strict catalogue queries and keeps the verified parent for coarser matching', async () => {
    const fetcher = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(good));
    await expect(lookupPlantTaxon('Fatsia japonica', 'species', 'vascular_plant')).resolves.toMatchObject({
      id: '3DVXK', parents: { genus: { id: 'GEN1', scientificName: 'Fatsia' } },
    });
    expect(fetcher).toHaveBeenCalledWith(expect.stringContaining('strict=true'), {
      headers: { Accept: 'application/json' }, signal: expect.anything(),
    });
  });

  it('rejects fuzzy results, different plant groups and incorrect ranks', async () => {
    const fetcher = jest.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json({ ...good, diagnostics: { matchType: 'FUZZY' } }))
      .mockImplementation(async () => Response.json(good));
    await expect(lookupPlantTaxon('Fatsia japonica', 'species')).resolves.toBeNull();
    await expect(lookupPlantTaxon('Fatsia japonica', 'species', 'bryophyte')).resolves.toBeNull();
    await expect(lookupPlantTaxon('Fatsia', 'genus')).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('keeps moss and plant algae lookups under their verified taxonomic groups', async () => {
    const fetcher = jest.spyOn(globalThis, 'fetch');
    for (const [name, phylum, subject] of [
      ['Marchantia polymorpha', 'Marchantiophyta', 'bryophyte'],
      ['Ulva lactuca', 'Chlorophyta', 'plant_alga'],
    ] as const) {
      fetcher.mockResolvedValueOnce(Response.json({
        ...good, usage: { ...good.usage, name, canonicalName: name },
        classification: [...good.classification.slice(0, 1), { key: 'PHY1', rank: 'PHYLUM', name: phylum }],
      }));
      await expect(lookupPlantTaxon(name, 'species', subject)).resolves.toMatchObject({ scientificName: name });
    }
  });
});
