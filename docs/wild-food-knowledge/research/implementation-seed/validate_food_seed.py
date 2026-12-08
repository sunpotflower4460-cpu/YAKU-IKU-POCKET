"""Validate identity, scope and trace links of the B1 seed; no network/mutations.

Use --repo for a checkout containing the pinned cde9325 commit. The report is
written next to this script, not into that checkout. This is data validation,
not a claim that the application or botanical identification was tested.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from datetime import datetime, timezone

ap = argparse.ArgumentParser()
ap.add_argument('--repo', type=Path, required=True)
args = ap.parse_args()
here = Path(__file__).resolve().parent
m = json.loads((here/'food-seed.manifest.json').read_text())
corr = json.loads((here/'research-corrections.json').read_text())
checks = []

def check(name, condition, detail=None):
    checks.append({'id': name, 'passed': bool(condition), 'detail': detail})

def by_id(items, key='id'):
    ids = [x[key] for x in items]
    check('unique_' + key + '_' + str(len(checks)), len(ids) == len(set(ids)))
    return {x[key]: x for x in items}

sources = by_id(m['sourceRefs'])
metas = by_id(m['sourceMetadata'], 'sourceRefId')
rights = by_id(m['rightsPolicies'])
provs = by_id(m['provenance'])
materials = by_id(m['materials'])
preps = by_id(m['preparations'])
claims = by_id([x['record'] for x in m['claimRecords']])
binds = by_id(m['evidenceBindings'], 'claimId')
taxa = by_id(m['taxonBindings'])
commit = m['baseline']['commit']
read_cache = {}

def git_bytes(path):
    if path not in read_cache:
        read_cache[path] = subprocess.check_output(['git', 'show', f'{commit}:{path}'], cwd=args.repo)
    return read_cache[path]

def pointer(d, p):
    for token in p.strip('/').split('/'):
        token = token.replace('~1','/').replace('~0','~')
        d = d[int(token)] if isinstance(d, list) else d[token]
    return d

tree = subprocess.check_output(['git', 'rev-parse', f'{commit}^{{tree}}'], cwd=args.repo, text=True).strip()
check('pinned_tree', tree == m['baseline']['tree'])
check('four_existing_topics_no_new_plants', len(materials) == 4 and m['baseline']['selectedTopicIds'] == ['F02','F10','F12','X02']
      and m['counts']['newCatalogPlants'] == 0 and m['counts']['newResearchTopics'] == 0)
check('declared_counts', len(claims) == m['counts']['knowledgeClaims'] == 18
      and len(sources) == m['counts']['sourceRefs'] == 16
      and len(preps) == m['counts']['preparationRecords'] == 7)
check('staging_not_deployed', all(x['stage'] == 'staging' and 'promotedAt' not in x for x in m['claimRecords'])
      and m['counts']['productionPublishedClaims'] == 0 and not m['executed']['uiImplementation'])
check('sources_are_resolvable', set(sources) == set(metas)
      and all(s['rightsPolicyId'] in rights and s['scope'] and s['url'].startswith('https://') for s in sources.values()))
check('source_and_output_rights_separate', all(s['rightsPolicyId'] != 'yaku:rights-policy:b1-r002' for s in sources.values())
      and all(p['rightsPolicyId'] == 'yaku:rights-policy:b1-r002' for p in provs.values()))
check('no_photos_or_expert_reviews', m['counts']['photosIncluded'] == 0
      and m['counts']['newExpertReviews'] == 0 and not m['executed']['externalIdentificationApi'])

for c in claims.values():
    check('claim_refs_' + c['id'], c['subjectId'] in materials and c['subjectId'] == c['context']['materialId']
          and c['sourceRefIds'] and all(s in sources for s in c['sourceRefIds'])
          and c['provenanceId'] in provs and c['id'] in binds
          and c['status'] == 'source_validated'
          and ('preparationId' not in c['context'] or c['context']['preparationId'] in preps))
    check('direct_evidence_' + c['id'], set(provs[c['provenanceId']]['sourceRefIds']) == set(c['sourceRefIds'])
          and set(p['sourceRefId'] for p in binds[c['id']]['sourcePassages']) == set(c['sourceRefIds'])
          and all(p['bodyLocator'] for p in binds[c['id']]['sourcePassages']))
    for ref in binds[c['id']]['researchRefs']:
        got = pointer(json.loads(git_bytes(ref['path'])), ref['jsonPointer'])
        check('research_pointer_' + c['id'] + '_' + ref['id'], got['id'] == ref['id'] and ref['commit'] == commit)

for snap in m['sourceSnapshots']:
    b = git_bytes(snap['path'])
    check('snapshot_' + snap['path'], len(b) == snap['bytes'] and hashlib.sha256(b).hexdigest() == snap['sha256'])

catalog = json.loads(git_bytes(m['baseline']['catalogSnapshotPath']))
def nested_catalog_records(d):
    if isinstance(d, dict):
        if 'yakuTaxonConceptId' in d: yield d
        for v in d.values(): yield from nested_catalog_records(v)
    elif isinstance(d, list):
        for v in d: yield from nested_catalog_records(v)
catalog_by_taxon = {x['yakuTaxonConceptId']: x for x in nested_catalog_records(catalog)}
check('catalog_taxa_match', all(t['taxonId'] in catalog_by_taxon
      and catalog_by_taxon[t['taxonId']]['scientificName'] == t['catalogScientificName'] for t in taxa.values()))
check('p009_alias_p005', catalog_by_taxon['yaku:taxon:p005']['productPlantIds'] == ['p005','p009']
      and materials['food-material:b1-m001']['taxonId'] == 'yaku:taxon:p005'
      and materials['food-material:b1-m001']['primaryPlantId'] == 'p009'
      and materials['food-material:b1-m001']['part'] == 'fertile_stem')
check('hakobe_alternative_scope', materials['food-material:b1-m002']['taxonId'] is None
      and materials['food-material:b1-m002']['part'] is None
      and taxa['b1-taxon-binding-002']['sourceMaterialAlternatives'][1]['taxonId'] is None
      and claims['yaku:claim:b1-c008']['object']['exactCookedState'] is None)
check('kuzu_dish_not_root_taste', materials['food-material:b1-m003']['processingState'] == 'refined_food_starch'
      and claims['yaku:claim:b1-c011']['object']['sensoryTarget'] == 'prepared_kuzu_mochi'
      and 'preparationId' not in claims['yaku:claim:b1-c011']['context']
      and claims['yaku:claim:b1-c013']['object']['wildHarvestSeason'] is None)
check('tsuyukusa_taste_part_and_date', claims['yaku:claim:b1-c015']['object']['taste'] is None
      and claims['yaku:claim:b1-c017']['context']['plantPart'] == 'tender_upper_stem'
      and claims['yaku:claim:b1-c017']['realityTime'] == '1976-12-01'
      and claims['yaku:claim:b1-c017']['object']['exactCookedState'] is None
      and sources['yaku:source:b1-s008']['sourcePublishedAt'] == '1976-12-01')
check('old_date_kept_only_as_correction_alias', all('1988' not in json.dumps(c, ensure_ascii=False) for c in claims.values())
      and corr['corrections'][0]['oldValue'] == '1988-07' and corr['corrections'][0]['correctedValue'] == '1976-12-01')
display_ids = [c for card in m['screenCards'] for sec in card['sections'] for c in sec['claimIds']]
check('every_claim_displayed_once', set(display_ids) == set(claims) and len(display_ids) == len(set(display_ids)))
check('all_material_cards_bound', all(x['materialId'] in materials for x in m['screenCards'])
      and all(x['taxonBindingId'] in taxa for x in materials.values()))
check('no_edibility_guarantee_fields', all('edible' not in c['object'] and 'safe_to_eat' not in c['object'] for c in claims.values()))
check('no_fulltext_or_photo_payload', all(not x['originalFullTextEmbedded'] and not x['sourcePhotosIncluded'] for x in metas.values()))
result = {'checkedAt': datetime.now(timezone.utc).isoformat(), 'status': 'passed' if all(x['passed'] for x in checks) else 'failed',
          'checks': len(checks), 'passed': sum(x['passed'] for x in checks),
          'kind': 'offline_manifest_reference_and_scope_validation',
          'uiOrIdentificationAccuracyTest': False,
          'baselineCommit': commit, 'baselineTree': tree, 'counts': m['counts'],
          'manifestSha256': hashlib.sha256((here/'food-seed.manifest.json').read_bytes()).hexdigest(),
          'correctionsSha256': hashlib.sha256((here/'research-corrections.json').read_bytes()).hexdigest(),
          'validatorSha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
          'details': checks}
(here/'food-seed-validation.json').write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k != 'details'}, ensure_ascii=False))
raise SystemExit(0 if result['status']=='passed' else 1)
