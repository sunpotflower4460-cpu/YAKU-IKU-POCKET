"""Offline integrity checks for this design handoff; no model or network calls.

Run the UI-policy suite first. This script checks its report and binds that
report to the local code/fixtures, but does not claim to test the mobile app.
"""
from pathlib import Path
import argparse
import csv
import hashlib
import json
import re
import subprocess
from urllib.parse import unquote, urlsplit

DOC = Path(__file__).resolve().parents[1]
REPO = DOC.parents[1]
RESEARCH = DOC / 'research'
BASE_COMMIT = 'c6339a2496f196d86cce3896ad0004ba767039be'


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report', type=Path, default=RESEARCH / 'integration-check.json')
    args = parser.parse_args()
    report_path = args.report.resolve()
    checks = []

    def check(name, action):
        try:
            details = action()
            checks.append({'id': name, 'passed': True, 'details': details})
        except (AssertionError, KeyError, ValueError, OSError) as error:
            checks.append({'id': name, 'passed': False, 'error': str(error)})

    def archive_integrity():
        archive = RESEARCH / 'pr64-pr65-v3'
        lines = (archive / 'SHA256SUMS.txt').read_text().splitlines()
        for line in lines:
            expected, relative = line.split('  ', 1)
            assert sha256(archive / relative) == expected, relative
        provenance = read_json(RESEARCH / 'integration-provenance.json')['v3Archive']
        for item in provenance['files']:
            assert sha256(DOC / item['path']) == item['sha256'], item['path']
        assert len(lines) == 34 and len(provenance['files']) == 35
        return {'originalDigestEntries': len(lines), 'copiedFiles': len(provenance['files'])}
    check('v3_archive_byte_identity', archive_integrity)

    def parse_json():
        paths = [p for p in DOC.rglob('*.json') if p != report_path and '__pycache__' not in p.parts]
        for p in paths:
            read_json(p)
        return {'parsedFiles': len(paths)}
    check('json_parse', parse_json)

    def crosswalk():
        index = read_json(RESEARCH / 'evidence-corpus-index.json')
        entries = index['entries']
        with (RESEARCH / 'food-evidence-51.csv').open(encoding='utf-8-sig', newline='') as f:
            rows = list(csv.DictReader(f))
        assert len(entries) == len({x['indexId'] for x in entries}) == 53
        baseline = {r['ID']: r['対象植物・食材'] for r in rows}
        v3 = read_json(RESEARCH / 'pr64-pr65-v3/food_evidence.json')
        v4 = read_json(RESEARCH / '2026-12-08-food-expansion.json')
        sets = {
            'pr64_pr65_v3_food': {r['id'] for r in v3['plants']},
            'food_expansion_v4': {r['id'] for r in v4['records']},
        }
        counts = {key: 0 for key in sets}
        overlap = 0
        upstream_links = 0
        upstream_selected_records = 0
        for entry in entries:
            if entry['baseline']:
                assert baseline[entry['indexId']] == entry['displayName']
                assert (RESEARCH / entry['baseline']['path']).is_file()
            for item in entry['supplements']:
                assert item['recordId'] in sets[item['namespace']], item
                assert (RESEARCH / item['path']).is_file(), item
                counts[item['namespace']] += 1
                overlap += bool(entry['baseline'] and item['namespace'] == 'pr64_pr65_v3_food')
            for item in entry.get('upstreamResearchReferences', []):
                data = read_json(RESEARCH / item['path'])
                selector = item['selector']
                assert selector['value'] == entry['indexId']
                selected = [r for r in data[selector['collection']]
                            if r[selector['field']] == selector['value']]
                assert selected
                assert [r[item['selectedIdField']] for r in selected] == item['selectedIds']
                upstream_links += 1
                upstream_selected_records += len(selected)
        assert counts == {'pr64_pr65_v3_food': 13, 'food_expansion_v4': 4}
        assert overlap == 12 and len(baseline) == 51
        assert sum(e['kind'] == 'toxic_comparison' for e in entries) == 8
        assert upstream_links == 15 and upstream_selected_records == 36
        return {'topics': 53, 'baselineRows': 51, 'foodCultureTopics': 45,
                'toxicComparisonTopics': 8, 'v3Overlaps': overlap, 'resolvedRecordReferences': 17,
                'resolvedUpstreamTopicLinks': upstream_links,
                'selectedUpstreamClaimsOrRecords': upstream_selected_records}
    check('research_crosswalk', crosswalk)

    def food_claims():
        data = read_json(RESEARCH / '2026-12-08-food-expansion.json')
        sources = {s['id'] for s in data['sources']}
        assert len(sources) == len(data['sources']) == 9
        claims = [c for r in data['records'] for c in r['claims']]
        assert len(claims) == len({c['id'] for c in claims}) == 24
        links = 0
        for claim in claims:
            assert claim['source_ids'] and set(claim['source_ids']) <= sources, claim['id']
            links += len(claim['source_ids'])
        assert len(data['records']) == 4
        assert sum(r['baseline_relation']['existing_51_record_id'] is None for r in data['records']) == 1
        assert data['execution']['external_identification_api_calls'] == 0
        return {'topics': 4, 'sourceEntries': 9, 'claims': 24, 'resolvedSourceReferences': links,
                'automatedExtractionTrials': 0}
    check('supplement_claim_references', food_claims)

    def update_contract():
        data = read_json(RESEARCH / '2026-12-08-knowledge-update-contract.json')
        for name, columns, expected in [('decisionTable', 'decisionTableColumns', 14),
                                        ('fixtures', 'fixtureColumns', 22)]:
            values = data[name]
            assert len(values) == len({r[0] for r in values}) == expected
            assert all(len(r) == len(data[columns]) for r in values)
        assert data['execution']['fixtureExecutionStatus'] == 'specifications_only_not_run'
        assert data['execution']['updateJobsExecuted'] == 0
        return {'decisionRows': 14, 'fixtureSpecifications': 22,
                'executedUpdateFixturesInOriginalV4Specification': 0,
                'currentReferenceExecutionReportedSeparately': True}
    check('knowledge_update_specification_structure', update_contract)

    def photographs():
        directory = RESEARCH / 'photo-trace'
        data = read_json(directory / 'manifest.json')
        entries = data['entries']
        assert len(entries) == 2
        assert len({e['observation']['id'] for e in entries}) == 2
        assert len({e['observation']['taxonId'] for e in entries}) == 1
        for entry in entries:
            raw = (directory / entry['file']).read_bytes()
            assert len(raw) == entry['fileBytes']
            assert hashlib.sha256(raw).hexdigest() == entry['sha256']
            assert hashlib.sha1(raw).hexdigest() == entry['sourceSha1']
            assert entry['credit']['creator'] and entry['credit']['sourceUrl']
            assert entry['credit']['licenseUrl'] == 'https://creativecommons.org/licenses/by/4.0/'
            assert entry['imageEdits'] == []
            observation = entry['observation']
            assert observation['exactPhotoMemberConfirmed'] is True
            assert observation['rankFromSource'] == 'species'
            assert observation['taxonId'] == observation['communityTaxonId']
            assert len(observation['currentIdentificationRecords']) == 2
            assert sum(x['observerRecord'] for x in observation['currentIdentificationRecords']) == 1
            admission = entry['evaluationAdmission']
            assert not admission['lockedBenchmark']
            assert admission['prediction'] is None and admission['correctness'] is None
            assert admission['imageIdentificationApiCalls'] == 0
        assert sum(e['fileBytes'] for e in entries) == 1849096
        assert entries[1]['observation']['currentIdentificationRecords'][1]['visionFlagFromSource'] is True
        return {'downloadedFiles': 2, 'distinctObservations': 2, 'sourceTaxa': 1,
                'bytes': 1849096, 'lockedBenchmarkObservations': 0,
                'note': 'Checks local recorded metadata and bytes; does not independently establish species identity.'}
    check('photo_bytes_credit_and_recorded_label_trace', photographs)

    def ui_report():
        report = read_json(RESEARCH / '2026-12-08-ui-policy-check.json')
        code = (DOC / 'reference/ui-policy/decision_reference.py').read_text()
        revision = re.search(r'^REVISION = \"([^\"]+)\"$', code, re.M).group(1)
        fixtures = read_json(DOC / 'reference/ui-policy/decision-fixtures.json')
        expected_cases = [case['id'] for case in fixtures['cases']]
        expected_total = len(expected_cases) + 9 + 3
        assert report['reference_revision'] == revision
        assert (report['fixture_count'], report['metamorphic_count'], report['negative_control_count']) == (len(expected_cases), 9, 3)
        assert [case['id'] for case in report['acceptance']] == expected_cases
        assert (report['passed'], report['failed']) == (expected_total, 0)
        assert report['api_calls'] == 0 and report['real_image_observations'] == 0
        assert report['image_identification_accuracy'] is None
        assert len(report['acceptance']) + len(report['metamorphic']) + len(report['negative_controls']) == expected_total
        assert all(item['passed'] for group in ['acceptance', 'metamorphic', 'negative_controls'] for item in report[group])
        return {'passed': expected_total, 'failed': 0, 'referenceRevision': revision,
                'codeSha256': sha256(DOC / 'reference/ui-policy/decision_reference.py'),
                'fixturesSha256': sha256(DOC / 'reference/ui-policy/decision-fixtures.json'),
                'reportSha256': sha256(RESEARCH / '2026-12-08-ui-policy-check.json'),
                'scope': 'previously_executed_synthetic_UI_policy_suite_not_real_image_accuracy'}
    check('ui_policy_execution_report', ui_report)

    def implementation_plan():
        plan = read_json(DOC / 'implementation-plan.json')
        assert plan['design_revision'] == '2026-12-08.6'
        assert not plan['runtime_changes_in_this_design_revision']
        packages = {item['id']: item for item in plan['packages']}
        assert set(packages) == {'B1', 'B2', 'C1', 'U1', 'C2', 'N1'}
        assert len(plan['packages']) == 6
        for item in packages.values():
            assert item['status_at_design'] == 'upstream_implementation_present_followup_contracts_pending'
            assert item['already_implemented_in_pr73']
            assert set(item['depends_on']) <= packages.keys()
            assert item['evidence']
            for path in item['references']:
                assert (DOC / path).is_file(), path
        visited, active = set(), set()

        def visit(key):
            assert key not in active, ('dependency_cycle', key)
            if key in visited:
                return
            active.add(key)
            for dependency in packages[key]['depends_on']:
                visit(dependency)
            active.remove(key)
            visited.add(key)
        for key in packages:
            visit(key)
        assert plan['completion_contract']['required_units'] == ['B1', 'B2', 'C1', 'U1', 'C2']
        assert plan['receipt']['not_selected_allowed_only'] == ['N1']
        return {'packages': 6, 'dependencyCycles': 0,
                'runtimeCompletedByThisDesign': False}
    check('implementation_plan_references_and_dependencies', implementation_plan)

    def update_report():
        report = read_json(RESEARCH / 'knowledge-update-check.json')
        assert report['status'] == 'passed'
        assert report['tests_executed'] == report['tests_passed'] == 34
        assert report['failures'] == report['errors'] == 0
        assert len(report['tests']) == 34
        assert report['existing_specifications_with_reference_checks'] == 22
        assert all(c['semantic_source_assessment'] == 'not_implemented_or_validated'
                   for c in report['coverage'])
        for name, expected in report['code_sha256'].items():
            assert sha256(DOC / 'reference/knowledge-update' / name) == expected, name
        assert report['input_sha256']['09_KNOWLEDGE_UPDATES.md'] == sha256(DOC / '09_KNOWLEDGE_UPDATES.md')
        assert report['input_sha256']['2026-12-08-knowledge-update-contract.json'] == sha256(RESEARCH / '2026-12-08-knowledge-update-contract.json')
        assert report['image_identification_api_calls'] == 0
        assert report['actual_source_documents_automatically_validated'] == 0
        return {'executedSyntheticChecks': 34, 'v4SpecificationsWithStructuralChecks': 22,
                'realSourceExtractionTrials': 0, 'scope': report['scope']}
    check('knowledge_update_execution_and_hash_binding', update_report)

    def evaluation_report():
        report = read_json(RESEARCH / 'evaluation-reference-check.json')
        summary = read_json(RESEARCH / 'synthetic-evaluation-report.json')
        code = DOC / 'reference/evaluation/evaluate.py'
        inputs = DOC / 'reference/evaluation/synthetic-observations.json'
        assert report['passed'] == len(report['checks']) == 23 and report['failed'] == 0
        assert report['real_images_evaluated'] == report['image_api_calls'] == 0
        for item in (report, summary):
            assert item['code_sha256'] == sha256(code)
            assert item['input_file_sha256'] == sha256(inputs)
        assert summary['measurement_status'] == 'synthetic_calculation_only'
        assert not summary['application_accuracy_established']
        metrics = summary['partitions'][0]['species_metrics']
        assert [metrics['baseline'][k] for k in ('N', 'D_observed', 'C_observed', 'W_observed')] == [10, 6, 4, 2]
        assert [metrics['after'][k] for k in ('N', 'D_observed', 'C_observed', 'W_observed')] == [10, 7, 5, 2]
        assert summary['partitions'][0]['paired']['correct_to_wrong'] == 1
        assert summary['partitions'][0]['paired']['nonwrong_to_wrong'] == 2
        original = read_json(RESEARCH / '2026-12-08-evaluation-measures.json')['synthetic_fixture']['records']
        payload = read_json(inputs)
        assert payload['provenance']['source_sha256'] == sha256(RESEARCH / '2026-12-08-evaluation-measures.json')
        assert len(payload['cohort']) == len(original) == 10 and len(payload['results']) == 20
        return {'executedSyntheticChecks': 23, 'syntheticObservations': 10,
                'variantResults': 20, 'liveAccuracyEstablished': False}
    check('evaluation_execution_and_fixed_cohort', evaluation_report)

    def publication_correction():
        data = read_json(RESEARCH / '2026-12-08-food-expansion.json')
        source = next(s for s in data['sources'] if s['id'] == 'FX4-S03')
        assert source['publication_date'] == '1976-12-01'
        correction = source['metadata_corrections'][0]
        assert correction['previous_value'] == '1988-07'
        assert correction['kind'] == 'our_previous_metadata_reading_error_not_publisher_retraction'
        assert correction['raw_document_sha256'] == 'a89987677bd8a263fde57c382128a441c9e0a1d74131ba9747f5336ab60ac234'
        assert correction['raw_document_bytes'] == 3770643
        return {'sourceId': 'FX4-S03', 'publicationDate': '1976-12-01',
                'scope': 'Recorded correction consistency; original cover was inspected separately.'}
    check('historical_source_date_correction_record', publication_correction)

    def implementation_seed():
        directory = RESEARCH / 'implementation-seed'
        report = read_json(directory / 'food-seed-validation.json')
        seed = read_json(directory / 'food-seed.manifest.json')
        corrections = read_json(directory / 'research-corrections.json')
        assert report['status'] == 'passed'
        assert report['passed'] == report['checks'] == len(report['details']) == 91
        assert all(item['passed'] for item in report['details'])
        assert report['manifestSha256'] == sha256(directory / 'food-seed.manifest.json')
        assert report['correctionsSha256'] == sha256(directory / 'research-corrections.json')
        assert report['validatorSha256'] == sha256(directory / 'validate_food_seed.py')
        assert not report['uiOrIdentificationAccuracyTest']
        assert len(seed['materials']) == 4 and len(seed['claimRecords']) == 18
        assert all(item['stage'] == 'staging' for item in seed['claimRecords'])
        assert seed['counts']['productionPublishedClaims'] == 0
        source = next(x for x in seed['sourceMetadata'] if x['sourceRefId'] == 'yaku:source:b1-s008')
        current = next(x for x in read_json(RESEARCH / '2026-12-08-food-expansion.json')['sources'] if x['id'] == 'FX4-S03')
        assert source['sourceLineage']['familyId'] == current['source_lineage']['family_id']
        assert corrections['currentResearchCorrectionsApplied']
        taste = read_json(RESEARCH / '2026-12-08-taste-and-stage-followup.json')
        assert 'B1-CORR-002' in {item['id'] for item in taste['corrections']}
        assert seed['counts']['externalIdentificationApiCalls'] == 0
        return {'offlineReferenceChecks': 91, 'materials': 4, 'stagingClaims': 18,
                'sourceReferences': 16, 'productionClaims': 0,
                'scope': 'recorded_reference_and_scope_checks_not_semantic_or_app_accuracy'}
    check('implementation_seed_references_scope_and_corrections', implementation_seed)

    def links():
        count = 0
        broken = []
        for path in DOC.rglob('*.md'):
            text = re.sub(r'```.*?```', '', path.read_text(), flags=re.S)
            for target in re.findall(r'!?\[[^\]\n]*\]\(([^\s)]+)(?:\s+[^)]*)?\)', text):
                parsed = urlsplit(target.strip('<>'))
                if parsed.scheme or target.startswith('#') or not parsed.path:
                    continue
                resolved = (path.parent / unquote(parsed.path)).resolve()
                count += 1
                if not resolved.exists() and resolved != report_path:
                    broken.append({'file': str(path.relative_to(DOC)), 'target': target})
        assert not broken, broken
        return {'localLinksChecked': count, 'broken': 0, 'externalLinksFetched': False,
                'anchorFragmentsChecked': False}
    check('local_markdown_file_links', links)

    def manifest_integrity():
        manifest = read_json(RESEARCH / 'manifest.json')
        listed = set()
        for item in manifest['files']:
            path = RESEARCH / item['path']
            assert path.stat().st_size == item['bytes'], item['path']
            assert sha256(path) == item['sha256'], item['path']
            listed.add(item['path'])
        excluded = set(manifest['inventoryExclusions'])
        actual = {str(p.relative_to(RESEARCH)) for p in RESEARCH.rglob('*')
                  if p.is_file() and '__pycache__' not in p.parts
                  and str(p.relative_to(RESEARCH)) not in excluded}
        assert listed == actual, {'unlisted': sorted(actual - listed), 'missing': sorted(listed - actual)}
        return {'inventoryFiles': len(listed), 'hashMismatches': 0,
                'excludedSelfAndGeneratedReport': sorted(excluded)}
    check('research_manifest_hashes', manifest_integrity)

    def runtime_unchanged():
        command = ['git', 'diff', '--name-only', BASE_COMMIT, '--',
                   'app', 'src', 'server', 'api', '.github', 'package.json', 'package-lock.json']
        result = subprocess.run(command, cwd=REPO, text=True, capture_output=True, check=False)
        assert result.returncode == 0, result.stderr
        changed = result.stdout.splitlines()
        assert not changed, changed
        return {'baseCommit': BASE_COMMIT, 'trackedRuntimeOrWorkflowFilesChanged': changed,
                'localAppJestRerun': False, 'liveImageEvaluations': 0}
    check('runtime_scope', runtime_unchanged)

    report = {
        'designRevision': '2026-12-08.6', 'checkedOn': '2026-12-08',
        'purpose': 'design_handoff_integrity_not_botanical_or_app_accuracy',
        'checks': checks, 'passedGroups': sum(c['passed'] for c in checks),
        'failedGroups': sum(not c['passed'] for c in checks),
        'realImageEvaluations': 0, 'imageIdentificationApiCalls': 0,
        'imageIdentificationAccuracy': None,
        'appRuntimeImplementationCompletedByThisDesign': False,
        'upstreamRuntimeImplementation': {'pullRequest': 73, 'commit': BASE_COMMIT},
        'humanOrExpertApprovalRequiredByThisCheck': False,
    }
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k: report[k] for k in ['passedGroups', 'failedGroups', 'realImageEvaluations',
                                          'imageIdentificationApiCalls']}, ensure_ascii=False))
    for check_result in checks:
        if not check_result['passed']:
            print(json.dumps(check_result, ensure_ascii=False))
    raise SystemExit(1 if report['failedGroups'] else 0)


if __name__ == '__main__':
    main()
