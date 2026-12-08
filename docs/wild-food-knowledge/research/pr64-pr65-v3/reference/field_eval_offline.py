#!/usr/bin/env python3
"""Offline design checks and source-label aggregation. No network or image API.

Input: {"artifactKind": "synthetic_fixture" | "imported_records", "records": [...]}.
Each record is one independent observation, with variants nested as baseline/after.
This code cannot validate botanical identity, media rights or live-response provenance.
"""
import argparse
import copy
import json
from collections import defaultdict
from pathlib import Path


def rate(a, b):
    return a / b if b else None


def eligible(row):
    return (row.get('label_tier') in ('A', 'B')
            and row.get('reference_rank') == 'species'
            and isinstance(row.get('reference_taxon'), str)
            and bool(row['reference_taxon']))


def correct(row, state):
    return bool(state and state.get('primary_taxon') == row['reference_taxon'])


def validate_records(rows):
    seen_observations, seen_units, splits = set(), set(), {}
    for row in rows:
        oid, unit = row['observation_id'], row['cluster_id']
        if oid in seen_observations or unit in seen_units:
            raise ValueError('Duplicate observation/individual; nest image variants, do not count again')
        seen_observations.add(oid)
        seen_units.add(unit)
        for group in row.get('hard_split_groups', []):
            if group in splits and splits[group] != row['split']:
                raise ValueError('Hard cluster crosses split: ' + group)
            splits[group] = row['split']
        if any(row.get('oracle_flags', {}).values()):
            raise ValueError('Reference/future-photo oracle access invalidates this comparison')
        if row.get('baseline') is None:
            raise ValueError('Baseline state missing; API failure must be a recorded state')
        for key in ('baseline', 'after'):
            state = row.get(key)
            if state is not None and len(state.get('top3', [])) > 3:
                raise ValueError('Top-3 cannot contain more than 3 taxa')


def summarize(rows, key='baseline', ordinary_only=True, cutoff=None):
    rows = [r for r in rows if eligible(r) and (not ordinary_only or r['stratum'] == 'ordinary')]
    n = len(rows)
    presented = good = missing = failed = unranked = 0
    taxon_counts = defaultdict(lambda: [0, 0, 0])
    for row in rows:
        counts = taxon_counts[row['reference_taxon']]
        counts[0] += 1
        state = row.get(key)
        if state is None:
            missing += 1
            counts[2] += 1
            continue
        failed += bool(state.get('api_failure'))
        primary = state.get('primary_taxon')
        score = state.get('ranking_score')
        if cutoff is not None and primary:
            if score is None:
                unranked += 1
                primary = None
            elif score < cutoff:
                primary = None
        if primary:
            presented += 1
            if primary == row['reference_taxon']:
                good += 1
                counts[1] += 1
    errors = presented - good
    macro = None if not taxon_counts or missing else sum(k/n_s for n_s, k, m in taxon_counts.values()) / len(taxon_counts)
    return {
        'eligible_n': n, 'observed_state_n': n-missing, 'missing_state_n': missing,
        'presented_observed': presented, 'correct_observed': good, 'incorrect_observed': errors,
        'api_failure_n': failed, 'unranked_primary_n': unranked,
        'coverage': None if missing else rate(presented, n),
        'selective_mismatch': None if missing else rate(errors, presented),
        'correct_primary_yield': None if missing else rate(good, n),
        'yield_missing_bounds': None if not n else [good/n, (good+missing)/n],
        'macro_correct_yield': macro,
        'per_taxon': {taxon: {'n': x[0], 'correct': x[1], 'missing': x[2]} for taxon, x in taxon_counts.items()},
        'cutoff': cutoff,
    }


def comparable_versions(before, after):
    a, b = before.get('provider_versions'), after.get('provider_versions')
    return (isinstance(a, dict) and isinstance(b, dict) and bool(a)
            and a.keys() == b.keys() and all(a[k] and b[k] and a[k] == b[k] for k in a)
            and bool(before.get('pipeline_hash'))
            and before['pipeline_hash'] == after.get('pipeline_hash'))


def paired(rows):
    rows = [r for r in rows if r.get('followup_invited') and eligible(r)]
    n = len(rows)
    gains = losses = missing = missing_before_correct = 0
    version_confounded = missing_version = 0
    mode_pairs = defaultdict(lambda: {'n': 0, 'gains': 0, 'losses': 0})
    for row in rows:
        before, after = row['baseline'], row.get('after')
        bc = correct(row, before)
        if after is None:
            missing += 1
            missing_before_correct += int(bc)
            continue
        ac = correct(row, after)
        g, l = int(not bc and ac), int(bc and not ac)
        gains += g
        losses += l
        if row.get('followup_captured'):
            if comparable_versions(before, after):
                mode = row.get('capture_mode', 'unspecified')
                mode_pairs[mode]['n'] += 1
                mode_pairs[mode]['gains'] += g
                mode_pairs[mode]['losses'] += l
            else:
                if (not before.get('provider_versions') or not after.get('provider_versions')
                        or not all(before.get('provider_versions', {}).values())
                        or not all(after.get('provider_versions', {}).values())):
                    missing_version += 1
                else:
                    version_confounded += 1
    delta = gains - losses
    lower = delta - missing_before_correct
    upper = delta + missing - missing_before_correct
    for result in mode_pairs.values():
        result['conditional_net_gain'] = rate(result['gains']-result['losses'], result['n'])
    return {
        'eligible_invited_n': n, 'gains': gains, 'losses': losses, 'missing_after_n': missing,
        'end_to_end_net_gain': None if missing else rate(delta, n),
        'missing_outcome_bounds': None if not n else [lower/n, upper/n],
        'version_or_pipeline_confounded_n': version_confounded,
        'unknown_version_n': missing_version,
        'photo_only_completed_pairs_by_capture_mode': dict(mode_pairs),
        'warning': 'End-to-end includes provider/operational changes; only comparable completed pairs may describe photo-only change.',
    }


def report(payload):
    if payload.get('artifactKind') not in ('synthetic_fixture', 'imported_records'):
        raise ValueError('Declare synthetic_fixture or imported_records; no implicit live claim')
    rows = payload['records']
    validate_records(rows)
    thresholds = payload.get('preregistered_ranking_cutoffs', [])
    if any(not isinstance(t, (int, float)) for t in thresholds):
        raise ValueError('Ranking cutoffs must be explicitly supplied numbers')
    strata = sorted(set(r['stratum'] for r in rows))
    return {
        'artifactKind': payload['artifactKind'] + '_offline_aggregate',
        'measurementStatus': 'synthetic_calculation_only' if payload['artifactKind'] == 'synthetic_fixture' else 'imported_records_not_provenance_verified',
        'newLiveCallsExecutedByThisCode': 0,
        'ordinary_baseline': summarize(rows),
        'ordinary_after': summarize(rows, 'after'),
        'risk_coverage_diagnostic': [summarize(rows, cutoff=t) for t in thresholds],
        'paired_by_stratum': {s: paired([r for r in rows if r['stratum'] == s]) for s in strata},
        'notes': ['Does not prove reference identity or licensing.', 'Do not choose thresholds from a consumed locked test.'],
    }


def fixture():
    # Entirely invented values; no photographs or provider responses exist.
    def state(taxon, score=.9, fail=False, plantnet='p1'):
        return {'primary_taxon': taxon, 'top3': [taxon] if taxon else [], 'ranking_score': score,
                'api_failure': fail, 'provider_versions': {'plantnet': plantnet, 'claude': 'c1'},
                'pipeline_hash': 'synthetic-policy-v1'}
    before = [state('wrong'), state('A'), state('A'), state(None, fail=True), state('A')]
    after = [state('A'), state('A', plantnet='p2'), state('wrong'), state('A'), None]
    rows = []
    for i in range(5):
        rows.append({'observation_id': f'synthetic:o{i}', 'cluster_id': f'synthetic:individual{i}',
                     'split': 'calibration', 'hard_split_groups': [f'synthetic:session{i}'],
                     'stratum': 'ordinary', 'label_tier': 'A', 'reference_rank': 'species',
                     'reference_taxon': 'A', 'baseline': before[i], 'after': after[i],
                     'followup_invited': True, 'followup_captured': after[i] is not None,
                     'capture_mode': 'prospective_same_individual_capture', 'oracle_flags': {}})
    return {'artifactKind': 'synthetic_fixture', 'records': rows, 'preregistered_ranking_cutoffs': [.5, 1.]}


def self_check(plan_path):
    plan = json.loads(Path(plan_path).read_text())
    allocation = plan['budgetAllocation']['perProvider']
    assert allocation['base'] == 270
    assert allocation['retryReserve'] + allocation['sequentialPhotoReserve'] + allocation['adaptiveReserve'] == 54
    assert allocation['base'] + allocation['retryReserve'] + allocation['sequentialPhotoReserve'] + allocation['adaptiveReserve'] == allocation['total'] == 324
    locked = plan['sampling']['locked']
    assert sum(sum(x.values()) for x in locked.values()) == 160
    assert sum(locked['toxic'].values()) == 24
    assert sum(locked['comparison'].values()) == 24
    payload = fixture()
    result = report(payload)
    base = result['ordinary_baseline']
    assert base['eligible_n'] == 5 and base['api_failure_n'] == 1
    assert base['correct_primary_yield'] == .6 and base['coverage'] == .8
    assert result['risk_coverage_diagnostic'][1]['selective_mismatch'] is None
    pair = result['paired_by_stratum']['ordinary']
    assert pair['gains'] == 2 and pair['losses'] == 1 and pair['missing_after_n'] == 1
    assert pair['end_to_end_net_gain'] is None and pair['missing_outcome_bounds'] == [0., .2]
    assert pair['version_or_pipeline_confounded_n'] == 1
    rejected = []
    bad = copy.deepcopy(payload['records'])
    bad.append(copy.deepcopy(bad[0]))
    try:
        validate_records(bad)
    except ValueError:
        rejected.append('duplicate_unit')
    bad = copy.deepcopy(payload['records'])
    bad[0]['oracle_flags']['future_image_seen'] = True
    try:
        validate_records(bad)
    except ValueError:
        rejected.append('future_image_oracle')
    bad = copy.deepcopy(payload['records'])
    bad[1]['hard_split_groups'] = bad[0]['hard_split_groups']
    bad[1]['split'] = 'locked'
    try:
        validate_records(bad)
    except ValueError:
        rejected.append('split_leakage')
    assert len(rejected) == 3
    estimates = plan['budgetAllocation']['dollarEstimates']
    subtotal = sum(estimates[k] for k in ['baseOneImage270','secondViews12','thirdViews8','adaptive20OneImage','retry14WorstFiveImages'])
    assert abs(subtotal - 3.960744) < 1e-10
    assert abs(estimates['all324AtFiveImagesCeilingEstimate'] - 5.86116) < 1e-10
    result['designChecks'] = {'passed': True, 'callAllocation': allocation, 'rejectedInvalidFixtures': rejected,
                              'plannedUSDScenario': round(subtotal, 6), 'all324FiveImageUSDScenario': round(estimates['all324AtFiveImagesCeilingEstimate'], 6),
                              'zeroFailures24UpperOneSided95': 1-.05**(1/24)}
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--self-check', action='store_true')
    parser.add_argument('--plan', default=str(Path(__file__).with_name('field-evaluation-extension.json')))
    parser.add_argument('--input')
    parser.add_argument('--output')
    args = parser.parse_args()
    if args.self_check == bool(args.input):
        parser.error('Choose exactly one of --self-check or --input')
    result = self_check(args.plan) if args.self_check else report(json.loads(Path(args.input).read_text()))
    text = json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + '\n'
    if args.output:
        Path(args.output).write_text(text)
    else:
        print(text, end='')


if __name__ == '__main__':
    main()
