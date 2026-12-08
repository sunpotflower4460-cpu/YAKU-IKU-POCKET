"""Small offline evaluator of normalized observation records, not an image model.

The cohort is fixed separately from results. Missing responses cannot shrink it.
No network, botanical verification, threshold fitting, or paid provider calls.
"""
import argparse
from collections import Counter
from copy import deepcopy
import hashlib
import json
from pathlib import Path

SCHEMA = "observation-evaluation/1"
STATES = {"species", "higher_rank", "held", "quality", "api_error", "out_of_scope", "not_captured"}
LABEL_RANKS = {"species", "genus", "family", "unknown", "not_applicable"}


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                     separators=(",", ":")).encode()).hexdigest()


def ratio(a, b):
    return a / b if b else None


def validate(payload):
    if payload.get("schema") != SCHEMA:
        raise ValueError("unsupported schema")
    if payload.get("origin") not in {"synthetic_fixture", "imported_records"}:
        raise ValueError("declare input origin; imported data are not automatically verified")
    cohort = payload["cohort"]
    if payload["cohort_sha256"] != digest(cohort):
        raise ValueError("fixed cohort digest mismatch")
    variants = payload["variants"]
    if not variants or len(variants) != len(set(variants)):
        raise ValueError("variant IDs must be nonempty and unique")
    top_k = payload["top_k"]
    if type(top_k) is not int or not 1 <= top_k <= 10:
        raise ValueError("top_k must be fixed before scoring")
    seen, units, groups = {}, set(), {}
    for row in cohort:
        oid, unit = row["observation_id"], row["independent_unit_id"]
        if not oid or not unit or oid in seen or unit in units:
            raise ValueError("duplicate observation/individual: nest photo variants in one unit")
        seen[oid] = row
        units.add(unit)
        if row["split"] not in {"development", "calibration", "locked"}:
            raise ValueError("unknown split")
        if row["label_rank"] not in LABEL_RANKS:
            raise ValueError("unknown label rank; do not silently remove it from the denominator")
        reference = row.get("reference_species_id")
        if reference is not None and (type(reference) is not str or not reference.strip()):
            raise ValueError("reference species ID must be a nonempty string or null")
        if row["label_rank"] == "species" and not reference:
            raise ValueError("species scoring requires a frozen reference ID")
        if type(row["entered_run"]) is not bool or type(row["followup_invited"]) is not bool:
            raise ValueError("run/followup membership must be explicit")
        for group in row.get("hard_split_groups", []):
            if group in groups and groups[group] != row["split"]:
                raise ValueError("hard group crosses split")
            groups[group] = row["split"]
        if any(row.get("oracle_flags", {}).values()):
            raise ValueError("answer labels or future-photo oracle entered model input")
    indexed = {}
    for result in payload["results"]:
        key = (result["observation_id"], result["variant"])
        if key in indexed:
            raise ValueError("duplicate result; repeated attempts need an explicit selection policy")
        if key[0] not in seen or key[1] not in variants:
            raise ValueError("result outside frozen cohort or variant plan")
        row = seen[key[0]]
        if not row["entered_run"]:
            raise ValueError("result for unit declared not entered")
        if key[1] == "after" and not row["followup_invited"]:
            raise ValueError("followup result for non-invited observation")
        state = result["decision"]
        if state not in STATES:
            raise ValueError("unknown decision")
        primary = result.get("primary_species_id")
        if primary is not None and (type(primary) is not str or not primary.strip()):
            raise ValueError("primary species ID must be a nonempty string or null")
        if (state == "species") != bool(primary):
            raise ValueError("only an adopted species decision has a primary species ID")
        if state == "not_captured" and key[1] != "after":
            raise ValueError("not_captured is an explicit followup outcome")
        if result.get("taxonomy_version") != payload["taxonomy_version"]:
            raise ValueError("normalize taxonomy against the declared version before scoring")
        candidates = result.get("candidate_species_ids", [])
        if type(candidates) is not list or any(type(c) is not str or not c.strip() for c in candidates):
            raise ValueError("candidate species IDs must be a list of nonempty strings")
        if len(candidates) > top_k or len(candidates) != len(set(candidates)):
            raise ValueError("candidate list must be unique and within declared top_k")
        if state == "not_captured" and candidates:
            raise ValueError("uncaptured followup has no new candidates; do not carry baseline hits forward")
        indexed[key] = result
    return indexed


def outcome(row, result):
    if result is None:
        return "missing_record"
    if result["decision"] == "species":
        return "correct" if result["primary_species_id"] == row["reference_species_id"] else "wrong"
    return result["decision"]


def summarize(rows, indexed, variant):
    rows = [r for r in rows if r["entered_run"] and r["label_rank"] == "species"
            and (variant != "after" or r["followup_invited"])]
    counts = Counter()
    top_hits = 0
    by_taxon = {}
    for row in rows:
        result = indexed.get((row["observation_id"], variant))
        state = outcome(row, result)
        counts[state] += 1
        top_hits += bool(result and row["reference_species_id"] in result.get("candidate_species_ids", []))
        taxon = by_taxon.setdefault(row["reference_species_id"], Counter())
        taxon["N"] += 1
        taxon[state] += 1
    n = len(rows)
    c, w, missing = counts["correct"], counts["wrong"], counts["missing_record"]
    d = c + w
    complete = missing == 0
    return {
        "N": n, "D_observed": d, "C_observed": c, "W_observed": w,
        "missing_record_n": missing, "outcomes": dict(sorted(counts.items())),
        "coverage": ratio(d, n) if complete else None,
        "correct_yield": ratio(c, n) if complete else None,
        "selective_error": ratio(w, d) if complete else None,
        "observed_answer_error": ratio(w, d),
        "coverage_missing_bounds": [d / n, (d + missing) / n] if n else None,
        "correct_yield_missing_bounds": [c / n, (c + missing) / n] if n else None,
        "top_k_hits_observed": top_hits,
        "top_k_recall": ratio(top_hits, n) if complete else None,
        "macro_correct_yield": (sum(t["correct"] / t["N"] for t in by_taxon.values()) / len(by_taxon)
                                if complete and by_taxon else None),
        "per_reference_taxon": {key: dict(value) for key, value in sorted(by_taxon.items())},
    }


def paired(rows, indexed):
    rows = [r for r in rows if r["entered_run"] and r["label_rank"] == "species" and r["followup_invited"]]
    transitions, comparability = Counter(), Counter()
    for row in rows:
        before = indexed.get((row["observation_id"], "baseline"))
        after = indexed.get((row["observation_id"], "after"))
        transitions[(outcome(row, before), outcome(row, after))] += 1
        if before is None or after is None:
            comparability["missing_record"] += 1
        elif after["decision"] == "not_captured":
            comparability["followup_not_captured"] += 1
        elif not before.get("pipeline_hash") or not after.get("pipeline_hash"):
            comparability["unknown_pipeline"] += 1
        elif before["pipeline_hash"] != after["pipeline_hash"]:
            comparability["changed_pipeline"] += 1
        else:
            a, b = before.get("reported_provider_versions"), after.get("reported_provider_versions")
            if not a or not b or not all(a.values()) or not all(b.values()):
                comparability["unknown_provider_version"] += 1
            elif a != b:
                comparability["changed_provider_version"] += 1
            else:
                comparability["same_recorded_pipeline_and_provider_versions"] += 1
    return {
        "invited_species_n": len(rows),
        "transitions": [{"before": a, "after": b, "n": n} for (a, b), n in sorted(transitions.items())],
        "correct_to_wrong": transitions[("correct", "wrong")],
        "nonwrong_to_wrong": sum(n for (a, b), n in transitions.items()
                                 if b == "wrong" and a not in {"wrong", "missing_record"}),
        "wrong_after_missing_baseline": transitions[("missing_record", "wrong")],
        "comparability": dict(sorted(comparability.items())),
        "causal_photo_effect_estimated": False,
    }


def evaluate(payload):
    indexed = validate(payload)
    cohort = payload["cohort"]
    partitions = sorted({(r["split"], r["stratum"]) for r in cohort})
    reports = []
    for split, stratum in partitions:
        rows = [r for r in cohort if r["split"] == split and r["stratum"] == stratum]
        reports.append({"split": split, "stratum": stratum,
                        "species_metrics": {v: summarize(rows, indexed, v) for v in payload["variants"]},
                        "paired": paired(rows, indexed) if {"baseline", "after"} <= set(payload["variants"]) else None})
    return {
        "schema": "observation-evaluation-report/1", "origin": payload["origin"],
        "measurement_status": ("synthetic_calculation_only" if payload["origin"] == "synthetic_fixture"
                               else "imported_records_not_independently_verified"),
        "cohort_sha256": payload["cohort_sha256"], "input_sha256": digest(payload),
        "prepared_but_not_entered_n": sum(not r["entered_run"] for r in cohort),
        "entered_non_species_scorable_n": sum(r["entered_run"] and r["label_rank"] != "species" for r in cohort),
        "partitions": reports, "new_image_api_calls": 0,
        "application_accuracy_established": False,
        "limitations": ["Does not verify reference labels, licences or provider provenance.",
                        "Partitions are not weighted into population accuracy.",
                        "Version equality does not establish independence or a causal photo effect.",
                        "Higher-rank correctness, food-claim joins and warning relevance require separate scorers."],
    }


def self_check(payload):
    checks = []

    def run(name, action):
        try:
            action()
            checks.append({"id": name, "passed": True})
        except (AssertionError, KeyError, ValueError) as error:
            checks.append({"id": name, "passed": False, "error": str(error)})

    def expect(name, mutate, inspect):
        def action():
            p = deepcopy(payload)
            mutate(p)
            p["cohort_sha256"] = digest(p["cohort"])
            inspect(evaluate(p))
        run(name, action)

    def must(condition, message):
        if not condition:
            raise AssertionError(message)

    def metrics(report, variant="baseline"):
        return report["partitions"][0]["species_metrics"][variant]

    def initial(report):
        b, a = metrics(report), metrics(report, "after")
        must((b["N"], b["D_observed"], b["C_observed"], b["W_observed"]) == (10, 6, 4, 2), "baseline tally")
        must((a["N"], a["D_observed"], a["C_observed"], a["W_observed"]) == (10, 7, 5, 2), "after tally")
        pair = report["partitions"][0]["paired"]
        must(pair["correct_to_wrong"] == 1 and pair["nonwrong_to_wrong"] == 2, "hidden regressions")
    expect("ten_observation_counts_and_regressions", lambda p: None, initial)

    def hold_all(p):
        for r in p["results"]:
            r.update(decision="held", primary_species_id=None, candidate_species_ids=["species:A"])
    expect("all_held_is_zero_coverage_despite_candidate_hits", hold_all,
           lambda r: must(metrics(r)["coverage"] == 0 and metrics(r)["selective_error"] is None
                          and metrics(r)["top_k_recall"] == 1, "hold versus answer conflated"))

    def higher_all(p):
        hold_all(p)
        for r in p["results"]:
            r["decision"] = "higher_rank"
    expect("higher_rank_is_not_species_answer", higher_all,
           lambda r: must(metrics(r)["D_observed"] == 0, "rank conflated"))
    expect("quality_and_service_failures_stay_in_denominator",
           lambda p: p["results"][0].update(decision="quality", primary_species_id=None),
           lambda r: must(metrics(r)["N"] == 10 and metrics(r)["outcomes"]["quality"] == 1
                          and metrics(r)["outcomes"]["api_error"] == 1, "failure dropped"))
    expect("missing_record_is_not_implicit_success_or_hold", lambda p: p["results"].pop(1),
           lambda r: must(metrics(r, "after")["N"] == 10 and metrics(r, "after")["coverage"] is None
                          and metrics(r, "after")["missing_record_n"] == 1, "missing result hidden"))
    expect("followup_not_captured_is_explicit_outcome",
           lambda p: p["results"][1].update(decision="not_captured", primary_species_id=None, candidate_species_ids=[]),
           lambda r: must(metrics(r, "after")["N"] == 10 and metrics(r, "after")["missing_record_n"] == 0
                          and metrics(r, "after")["outcomes"]["not_captured"] == 1, "dropout lost"))
    expect("changed_pipeline_not_photo_only_comparison",
           lambda p: p["results"][1].update(pipeline_hash="different-pipeline"),
           lambda r: must(r["partitions"][0]["paired"]["comparability"]["changed_pipeline"] == 1, "pipeline change hidden"))
    expect("unknown_provider_version_stays_unknown",
           lambda p: p["results"][1].update(reported_provider_versions={"provider": None}),
           lambda r: must(r["partitions"][0]["paired"]["comparability"]["unknown_provider_version"] == 1, "unknown imputed"))
    expect("genus_reference_not_used_as_species_ground_truth",
           lambda p: p["cohort"][0].update(label_rank="genus", reference_species_id=None),
           lambda r: must(metrics(r)["N"] == 9 and r["entered_non_species_scorable_n"] == 1, "reference promoted"))
    expect("missing_baseline_does_not_prove_new_error", lambda p: p["results"].pop(6),
           lambda r: must(r["partitions"][0]["paired"]["wrong_after_missing_baseline"] == 1
                          and r["partitions"][0]["paired"]["nonwrong_to_wrong"] == 1, "unknown baseline counted as nonwrong"))

    def reject(name, mutate, refresh=True):
        def action():
            p = deepcopy(payload)
            mutate(p)
            if refresh:
                p["cohort_sha256"] = digest(p["cohort"])
            try:
                evaluate(p)
            except ValueError:
                return
            raise AssertionError("invalid input was accepted")
        run(name, action)
    reject("reject_duplicate_observation", lambda p: p["cohort"].append(deepcopy(p["cohort"][0])))
    reject("reject_duplicate_independent_unit", lambda p: p["cohort"][1].update(independent_unit_id=p["cohort"][0]["independent_unit_id"]))
    reject("reject_group_split_leakage", lambda p: p["cohort"][1].update(split="locked", hard_split_groups=p["cohort"][0]["hard_split_groups"]))
    reject("reject_oracle_input", lambda p: p["cohort"][0].update(oracle_flags={"answer_label_in_prompt": True}))
    reject("reject_held_primary_contradiction", lambda p: p["results"][0].update(decision="held"))
    reject("reject_unplanned_result", lambda p: p["results"][0].update(observation_id="outside-cohort"))
    reject("reject_duplicate_result", lambda p: p["results"].append(deepcopy(p["results"][0])))
    reject("reject_changed_cohort_digest", lambda p: p["cohort"].pop(), refresh=False)
    reject("reject_unmapped_taxonomy_version", lambda p: p["results"][0].update(taxonomy_version="another-version"))
    reject("reject_unknown_label_rank", lambda p: p["cohort"][0].update(label_rank="speices"))
    reject("reject_nonstring_primary_id", lambda p: p["results"][0].update(primary_species_id=["species:A"]))
    reject("reject_nonstring_candidate_id", lambda p: p["results"][0].update(candidate_species_ids=[42]))
    reject("reject_stale_candidates_in_uncaptured_followup",
           lambda p: p["results"][1].update(decision="not_captured", primary_species_id=None))
    return {"purpose": "synthetic_evaluation_contract_checks_not_real_image_accuracy",
            "checks": checks, "passed": sum(x["passed"] for x in checks),
            "failed": sum(not x["passed"] for x in checks), "image_api_calls": 0,
            "real_images_evaluated": 0, "application_accuracy": None}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--self-check", action="store_true")
    args = parser.parse_args()
    payload = json.loads(args.input.read_text())
    output = self_check(payload) if args.self_check else evaluate(payload)
    output["code_sha256"] = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
    output["input_file_sha256"] = hashlib.sha256(args.input.read_bytes()).hexdigest()
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({k: output[k] for k in ("passed", "failed", "measurement_status") if k in output}, ensure_ascii=False))
    raise SystemExit(1 if output.get("failed") else 0)


if __name__ == "__main__":
    main()
