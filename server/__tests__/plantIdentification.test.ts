/** @jest-environment node */
import { PLANTS } from '../../src/data/plants';
import type { PlantTaxonRank, ReferencedPlantTaxon } from '../../src/types/plantIdentification';
import { lookupPlantTaxon, type VerifiedPlantTaxon } from '../../src/utils/plantTaxonLookup';
import { resolveIdentification } from '../plantIdentification';
import type { PreparedPhoto } from '../identificationPhotos';
import type { PlantProposal, VisionObservation } from '../visionProviders';

const photos: PreparedPhoto[] = [{ organ: 'leaf', image: Buffer.from('jpeg') }];
const genus: ReferencedPlantTaxon = { id: 'GEN1', rank: 'genus', scientificName: 'Fatsia' };
const family: ReferencedPlantTaxon = { id: 'FAM1', rank: 'family', scientificName: 'Araliaceae' };
const maple: ReferencedPlantTaxon = { id: '94G9', rank: 'species', scientificName: 'Acer palmatum' };
const mapleVariety: VerifiedPlantTaxon = {
  id: '5LXZX', rank: 'variety', scientificName: 'Acer palmatum var. amoenum', parents: { species: maple },
};
const records: Record<string, VerifiedPlantTaxon> = {
  'Fatsia japonica': { id: '3DVXK', rank: 'species', scientificName: 'Fatsia japonica', parents: { genus, family } },
  'Dimorphanthus japonicus': { id: '3DVXK', rank: 'species', scientificName: 'Fatsia japonica', parents: { genus, family } },
  'Aralia japonica': { ...family, parents: {}, ambiguousTaxa: [
    { id: '3DVXK', rank: 'species', scientificName: 'Fatsia japonica' },
    { id: 'G4SD', rank: 'species', scientificName: 'Aralia elata' },
  ] },
  'Fatsia polycarpa': { id: 'SPEC2', rank: 'species', scientificName: 'Fatsia polycarpa', parents: { genus, family } },
  Fatsia: { ...genus, parents: { family } },
  Aralia: { id: '4KJX', rank: 'genus', scientificName: 'Aralia', parents: { family } },
  Araliaceae: { ...family, parents: {} },
  'Acer palmatum': { ...maple, parents: {} },
  'Acer palmatum var. amoenum': mapleVariety,
  'Acer palmatum var. matsumurae': mapleVariety,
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
      observation('claude', [proposition('Dimorphanthus japonicus', 0.92)]),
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

  it('links independently reported old and current names of a reviewed catalog taxon', async () => {
    const sources = names();
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Pueraria lobata', 0.91)]),
      observation('claude', [proposition('Pueraria montana var. lobata', 0.93, 'variety')]),
    ], photos, sources);
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'agreement' }, candidates: [{
      plant: { id: 'p006' }, acceptedScientificName: 'Pueraria montana var. lobata',
    }] });
    expect(sources.lookup).not.toHaveBeenCalled();
  });

  it('shows a broad candidate even when both image providers choose the same ambiguous name', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Aralia japonica', 0.91)]),
      observation('claude', [proposition('Aralia japonica', 0.92)]),
    ], photos, names());
    expect(result).toMatchObject({
      status: 'identified', candidates: [{ taxon: family }], review: { mode: 'broader', limitedBy: 'ambiguous_name' },
    });
  });

  it('uses a verified variety when both providers report the same accepted variety, including synonyms', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Acer palmatum var. matsumurae', 0.89, 'variety')]),
      observation('claude', [proposition('Acer palmatum var. amoenum', 0.90, 'variety')]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'agreement' }, candidates: [{
      taxon: { id: mapleVariety.id, scientificName: mapleVariety.scientificName, rank: 'variety' },
    }] });
  });

  it('uses only the common species when one service can see the species but cannot support the variety', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Acer palmatum', 0.92)]),
      observation('claude', [proposition('Acer palmatum var. amoenum', 0.94, 'variety')]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'broader' }, candidates: [{ taxon: maple }] });
  });

  it('does not use an infraspecific label from just one image service', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Acer palmatum var. amoenum', 0.98, 'variety')]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'broader' }, candidates: [{ taxon: maple }] });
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
      status: 'unidentified', reason: 'lookalike', nextPhoto: 'flower', cautionPlantIds: ['p024'],
    });
  });

  it('keeps a known dangerous runner-up even when the two leading species agree', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.94), proposition('Aconitum japonicum', 0.50)]),
      observation('claude', [proposition('Fatsia japonica', 0.95)]),
    ], photos, names());
    expect(result).toMatchObject({
      status: 'identified', candidates: [{ taxon: { id: '3DVXK' } }],
      review: { mode: 'agreement', cautionPlantIds: ['p024'] },
    });
  });

  it('keeps risk context from an unranked plausible local candidate during a taxonomy outage', async () => {
    const sources = names();
    sources.lookup.mockRejectedValue(new Error('unavailable'));
    const result = await resolveIdentification([
      observation('claude', [proposition('Fatsia japonica', 0.98), proposition('Aconitum japonicum', 0.51)]),
    ], photos, sources);
    expect(result).toMatchObject({ status: 'catalogue_unavailable', cautionPlantIds: ['p024'] });
  });

  it('does not promote a below-threshold suggestion into warning context', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.94), proposition('Aconitum japonicum', 0.19)]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { cautionPlantIds: [] } });
  });

  it('keeps a high-risk pair provisional when both names agree but the photos are only tagged as flower', async () => {
    const proposals = [proposition('Oenanthe javanica', 0.98)];
    const result = await resolveIdentification([
      observation('plantnet', proposals, { reproductiveParts: [{ photoIndex: 0, organ: 'flower' }] }),
      observation('claude', proposals, { reproductiveParts: [] }),
    ], [{ ...photos[0], organ: 'flower' }], names());
    expect(result).toMatchObject({ status: 'unidentified', reason: 'lookalike', cautionPlantIds: ['p008'] });
  });

  it('withholds a high-risk species when the services report flowers on different photos', async () => {
    const proposals = [proposition('Oenanthe javanica', 0.98)];
    const result = await resolveIdentification([
      observation('plantnet', proposals, { reproductiveParts: [{ photoIndex: 0, organ: 'flower' }] }),
      observation('claude', proposals, { reproductiveParts: [{ photoIndex: 1, organ: 'flower' }] }),
    ], [...photos, { organ: 'flower', image: Buffer.from('another view') }], names());
    expect(result).toMatchObject({ status: 'unidentified', reason: 'lookalike', nextPhoto: 'flower', cautionPlantIds: ['p008'] });
  });

  it('shows the caution alongside a high-risk candidate when both services see the part in the same photo', async () => {
    const proposals = [proposition('Oenanthe javanica', 0.98)];
    const result = await resolveIdentification([
      observation('plantnet', proposals, { reproductiveParts: [{ photoIndex: 0, organ: 'fruit' }] }),
      observation('claude', proposals, { reproductiveParts: [{ photoIndex: 0, organ: 'fruit' }] }),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', candidates: [{ plant: { id: 'p008' } }], review: { cautionPlantIds: ['p008'] } });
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
    expect(result).toMatchObject({ status: 'unidentified', reason: 'name_unverified' });
  });

  it('uses shared direct genus evidence across services when only some species names resolve', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia fictionalensis', 0.96), proposition('Fatsia', 0.91, 'genus')]),
      observation('claude', [proposition('Fatsia japonica', 0.94)]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'broader', limitedBy: 'name_unverified' }, candidates: [{ taxon: genus }] });
  });

  it('can use a shared family of two verified direct genus proposals', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia', 0.91, 'genus')]),
      observation('claude', [proposition('Aralia', 0.90, 'genus')]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'broader' }, candidates: [{ taxon: family }] });
  });

  it('does not let a contradictory high-ranked prediction disappear when its name is unverified', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia fictionalensis', 0.98)]),
      observation('claude', [proposition('Aralia elata', 0.96)]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'unidentified', reason: 'name_unverified' });
  });

  it('does not let a detailed rank overwrite a different verified genus', async () => {
    const result = await resolveIdentification([
      observation('plantnet', [proposition('Fatsia fictionalensis', 0.9), proposition('Fatsia', 0.9, 'genus')]),
      observation('claude', [proposition('Aralia elata', 0.9), proposition('Fatsia', 0.91, 'genus')]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'broader' }, candidates: [{ taxon: family }] });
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

  it('treats unavailable taxonomy as a service issue, including when a conflicting local candidate is available', async () => {
    const sources = names();
    sources.lookup.mockRejectedValue(new Error('temporarily unavailable'));
    expect(await resolveIdentification([observation('plantnet', [proposition('Fatsia japonica', 0.91)])], photos, sources))
      .toMatchObject({ status: 'catalogue_unavailable' });
    expect(await resolveIdentification([
      observation('plantnet', [proposition('Fatsia japonica', 0.91)]),
      observation('claude', [proposition(PLANTS[0].nameLatin, 0.90)]),
    ], photos, sources)).toMatchObject({ status: 'catalogue_unavailable' });
  });

  it('still supports the healthy service when the other provider has no credible candidate', async () => {
    const result = await resolveIdentification([
      observation('plantnet', []),
      observation('claude', [proposition('Fatsia japonica', 0.91)]),
    ], photos, names());
    expect(result).toMatchObject({ status: 'identified', review: { mode: 'single' }, candidates: [{ taxon: { id: '3DVXK' } }] });
  });
});

describe('strict scientific name resolution', () => {
  const plantLineage = [
    { id: 'P', rank: 'kingdom', name: 'Plantae' },
    { id: 'TP', rank: 'phylum', name: 'Tracheophyta' },
  ];
  const fatsia = { id: '3DVXK', rank: 'species', name: 'Fatsia japonica', status: 'accepted' };
  const acer = { id: maple.id, rank: 'species', name: maple.scientificName, status: 'accepted' };
  const variety = { id: '5LXZX', rank: 'variety', name: 'Acer palmatum var. amoenum', status: 'accepted' };
  type Usage = { id: string; name: string; rank: string; status?: string };

  function row(usage: Usage, parents: Usage[], accepted?: Usage) {
    const toReference = ({ id, rank, name, status }: Usage) => ({ id, status, name: { rank, scientificName: name } });
    return {
      usage: { ...toReference(usage), ...(accepted ? { accepted: toReference(accepted) } : {}) },
      classification: [...parents, ...(accepted ? [accepted] : []), usage],
    };
  }

  function page(...usages: ReturnType<typeof row>[]) {
    return Response.json({ total: usages.length, result: usages });
  }

  afterEach(() => jest.restoreAllMocks());

  it('uses the pinned exact-name search and checks the verified parent', async () => {
    const fetcher = jest.spyOn(globalThis, 'fetch').mockResolvedValue(page(row(fatsia, [
      ...plantLineage, { id: 'GEN1', rank: 'genus', name: 'Fatsia' },
    ])));
    await expect(lookupPlantTaxon('Fatsia japonica', 'species', 'vascular_plant')).resolves.toMatchObject({
      id: '3DVXK', parents: { genus: { id: 'GEN1', scientificName: 'Fatsia' } },
    });
    const request = new URL(String(fetcher.mock.calls[0][0]));
    expect(request.pathname).toBe('/dataset/316441/nameusage/search');
    expect(request.searchParams.get('q')).toBe('Fatsia japonica');
    expect(request.searchParams.get('type')).toBe('EXACT');
  });

  it('rejects near matches, other plant groups, mismatched ranks and partial search pages', async () => {
    const good = row(fatsia, plantLineage);
    const fetcher = jest.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(page(good))
      .mockResolvedValueOnce(page(good))
      .mockResolvedValueOnce(page(good))
      .mockResolvedValueOnce(Response.json({ total: 13, result: [good] }));
    await expect(lookupPlantTaxon('Fatsia japonicum', 'species')).resolves.toBeNull();
    await expect(lookupPlantTaxon('Fatsia japonica', 'species', 'bryophyte')).resolves.toBeNull();
    await expect(lookupPlantTaxon('Fatsia', 'genus')).resolves.toBeNull();
    await expect(lookupPlantTaxon('Fatsia japonica', 'species')).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it('restores ranked forms and keeps their species ancestor', async () => {
    const daucus = { id: '6CFRZ', rank: 'species', name: 'Daucus carota' };
    const fetcher = jest.spyOn(globalThis, 'fetch').mockResolvedValue(page(row(
      { id: 'CW9MY', rank: 'form', name: 'Daucus carota f. carota', status: 'accepted' },
      [...plantLineage, daucus],
    )));
    await expect(lookupPlantTaxon('Daucus carota forma carota', 'form')).resolves.toMatchObject({
      id: 'CW9MY', rank: 'form', scientificName: 'Daucus carota f. carota',
      parents: { species: { id: daucus.id, scientificName: daucus.name } },
    });
    expect(new URL(String(fetcher.mock.calls[0][0])).searchParams.get('q')).toBe('Daucus carota f. carota');
  });

  it('combines duplicate exact synonyms of one accepted plant without treating them as ambiguity', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(page(
      row({ id: '5LY23', rank: 'variety', name: 'Acer palmatum var. matsumurae', status: 'synonym' }, [...plantLineage, acer], variety),
      row({ id: '5LY24', rank: 'variety', name: 'Acer palmatum var. matsumurae', status: 'synonym' }, [...plantLineage, acer], variety),
    ));
    await expect(lookupPlantTaxon('Acer palmatum var. matsumurae', 'variety')).resolves.toMatchObject({
      id: variety.id, rank: 'variety', scientificName: variety.name, parents: { species: maple },
    });
  });

  it('requires a cross-rank synonym to appear with the accepted record in the classification', async () => {
    const usage = { id: '5LQPG', rank: 'subspecies', name: 'Veratrum album subsp. oxysepalum', status: 'synonym' };
    const accepted = { id: '7FNJV', rank: 'species', name: 'Veratrum oxysepalum', status: 'accepted' };
    const correctlyLinked = row(usage, plantLineage, accepted);
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(page(correctlyLinked))
      .mockResolvedValueOnce(page({ ...correctlyLinked, classification: [...plantLineage, usage] }));
    await expect(lookupPlantTaxon('Veratrum album ssp. oxysepalum', 'subspecies')).resolves.toMatchObject({
      id: accepted.id, rank: 'species', scientificName: accepted.name,
    });
    await expect(lookupPlantTaxon('Veratrum album ssp. oxysepalum', 'subspecies')).resolves.toBeNull();
  });

  it('uses the hybrid marker from the authority and does not invent it for an ordinary species', async () => {
    const lemon = { id: '9XK4K', rank: 'species', name: 'Citrus × limon', status: 'accepted' };
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (input) => new URL(String(input)).searchParams.get('q')?.startsWith('Citrus')
      ? page(row(lemon, plantLineage)) : page(row(fatsia, plantLineage)));
    for (const name of ['Citrus x limon', 'Citrus × limon', 'Citrus limon']) {
      await expect(lookupPlantTaxon(name, 'species')).resolves.toMatchObject({ id: lemon.id, scientificName: lemon.name });
    }
    await expect(lookupPlantTaxon('Fatsia × japonica', 'species')).resolves.toBeNull();
  });

  it('keeps only the common genus when the same authorless name refers to distinct concepts', async () => {
    const asplenium = { id: '346X', rank: 'genus', name: 'Asplenium' };
    const name = 'Asplenium trichomanes';
    const incisum = { id: '686W3', rank: 'species', name: 'Asplenium incisum', status: 'accepted' };
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(page(
      row({ id: 'HLPN', rank: 'species', name, status: 'accepted' }, [...plantLineage, asplenium]),
      row({ id: 'HLPP', rank: 'species', name, status: 'ambiguous synonym' }, [...plantLineage, asplenium], incisum),
    ));
    await expect(lookupPlantTaxon(name, 'species')).resolves.toMatchObject({
      id: asplenium.id, rank: 'genus', scientificName: asplenium.name,
      ambiguousTaxa: [{ id: 'HLPN' }, { id: incisum.id }],
    });
  });

  it('uses the same pinned release via GBIF when the catalogue search is temporarily unavailable', async () => {
    const usage = { key: '9XK4K', name: 'Citrus × limon (L.) Osbeck', canonicalName: 'Citrus limon', rank: 'SPECIES', status: 'ACCEPTED' };
    const fetcher = jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('search unavailable'))
      .mockResolvedValueOnce(Response.json({
        usage, diagnostics: { matchType: 'EXACT' },
        classification: plantLineage.map(({ id, rank, name }) => ({ key: id, rank: rank.toUpperCase(), name })),
      }));
    await expect(lookupPlantTaxon('Citrus × limon', 'species')).resolves.toMatchObject({
      id: '9XK4K', scientificName: 'Citrus × limon',
    });
    const backup = new URL(String(fetcher.mock.calls[1][0]));
    expect(backup.hostname).toBe('api.gbif.org');
    expect(backup.searchParams.get('strict')).toBe('true');
    expect(backup.searchParams.get('verbose')).toBe('true');
  });

  it('keeps moss and plant algae lookups within their verified groups', async () => {
    const fetcher = jest.spyOn(globalThis, 'fetch');
    for (const [name, phylum, subject] of [
      ['Marchantia polymorpha', 'Marchantiophyta', 'bryophyte'],
      ['Ulva lactuca', 'Chlorophyta', 'plant_alga'],
    ] as const) {
      fetcher.mockResolvedValueOnce(page(row(
        { ...fatsia, name }, [plantLineage[0], { id: 'PHY1', rank: 'phylum', name: phylum }],
      )));
      await expect(lookupPlantTaxon(name, 'species', subject)).resolves.toMatchObject({ scientificName: name });
    }
  });
});
