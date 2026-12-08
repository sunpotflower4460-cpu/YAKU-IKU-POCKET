"""Synthetic state/contract tests. They do not read or validate botanical prose."""
from __future__ import annotations

import argparse
from copy import deepcopy
from dataclasses import asdict, replace
from hashlib import sha256
import json
from pathlib import Path
import sys
import unittest

from knowledge_update_reference import (
    Claim, ContractError, Receipt, Requirement, Source, State, SURFACES,
    add_source, affected_claims, assessment_versions, canonical_url,
    current_claims, evidence_lineages, next_work, publish, render_subset,
    source_event, source_family, stage,
)


def add_ready_source(state=None, sid="original", root="work-1", scope="body"):
    state = state or State()
    state = add_source(state, Source(sid, "Original Publisher", "Host", root))
    state, _ = source_event(state, sid, sequence=1, kind="body", checked_at="fixture-t1",
                            content_revision="content-1", raw_hash="raw-1",
                            spans={"fact": "fact-1", "method": "method-1", "exception": "exception-1"},
                            read_scope=scope)
    return state


def assessed(state, cid="culture", version=1, sources=("original",), notices=(), **kwargs):
    defaults = dict(text="地域に料理の記録がある", predicate="food_culture",
                    subject_taxon="taxon:example", source_taxon="taxon:example",
                    material_id="young-shoot", attribution="記録者A",
                    read_scope="body")
    defaults.update(kwargs)
    claim = Claim(cid, version, **defaults)
    receipts = []
    for sid in sources:
        source = state.sources[sid]
        receipts.append(Receipt(sid, source.content_revision or "unavailable",
                                source.spans, claim.read_scope, "SYNTHETIC_ASSESSMENT",
                                claim.semantic_digest(), state.parser_version,
                                state.policy_version, state.taxonomy_version, tuple(notices)))
    return replace(claim, receipts=tuple(receipts))


def published(state, *claims):
    return publish(state, stage(state, tuple(claims)))


def notice(state, *, sid="original", seq=2, kind="correction", ids=("prep",), nid="notice-1"):
    return source_event(state, sid, sequence=seq, kind=kind, checked_at="fixture-t2",
                        notice_id=nid, assessment_activity_id="SYNTHETIC_NOTICE_ASSESSMENT",
                        claim_ids=ids)


def bundle_fixture():
    state = add_ready_source()
    prep = assessed(state, "prep", text="下処理済みの材料を用いる", predicate="prerequisite")
    dish = assessed(state, "dish", text="料理の工程を紹介する",
                    required=(Requirement("prep", 1, "young-shoot"),), tags=("dish",))
    culture = assessed(state, "culture")
    return published(state, prep, dish, culture)


class ContractCases(unittest.TestCase):
    def test_KUR_01_snippet_does_not_unpublish_siblings(self):
        state = published(add_ready_source(), assessed(add_ready_source()))
        state = add_ready_source(state, "snippet", "work-2", "snippet")
        candidate = assessed(state, "new-flavor", sources=("snippet",), status="auto_extracted")
        before = deepcopy(state)
        with self.assertRaises(ContractError):
            stage(state, (candidate,))
        self.assertEqual(state, before)
        self.assertIn("culture", state.views["card"])

    def test_KUR_02_one_source_is_enough(self):
        state = add_ready_source()
        candidate = assessed(state)
        draft = stage(state, (candidate,))
        result = publish(state, draft)
        self.assertEqual(result.current, {"culture": 1})
        self.assertEqual(candidate.status, "source_validated")
        self.assertEqual(result.events[-1]["stage_path"], ["raw", "staging", "production"])

    def test_KUR_03_original_and_translation_one_lineage(self):
        state = add_ready_source(sid="CFS", root="cfs-original")
        state = add_ready_source(state, "FSC", "cfs-original")
        state.sources["CFS"] = replace(state.sources["CFS"], original_publisher="CFS", hosting_publisher="CFS")
        state.sources["FSC"] = replace(state.sources["FSC"], original_publisher="CFS", hosting_publisher="FSC")
        claim = assessed(state, sources=("CFS", "FSC"), attribution="CFS")
        result = published(state, claim)
        self.assertEqual(evidence_lineages(result, claim)["verified_roots"], ["cfs-original"])
        self.assertEqual(result.sources["FSC"].original_publisher, "CFS")
        self.assertEqual(result.sources["FSC"].hosting_publisher, "FSC")
        self.assertEqual(len(result.current), 1)

    def test_KUR_04_narrow_taxon_related_reading(self):
        state = add_ready_source()
        claim = assessed(state, subject_taxon="Vicia sativa",
                         source_taxon="Vicia sativa subsp. nigra", scope_relation="related_scope")
        result = published(state, claim)
        row = result.views["card"]["culture"]
        self.assertFalse(row["direct_taxon_binding"])
        self.assertEqual(row["source_taxon"], "Vicia sativa subsp. nigra")
        self.assertTrue(row["text"])

    def test_KUR_05_short_render_cannot_drop_prerequisite(self):
        state = bundle_fixture()
        with self.assertRaises(ContractError):
            render_subset(state, "dish", ("dish",))
        row = render_subset(state, "dish", ("dish", "prep"))
        self.assertIn("下処理済み", row["text"])
        self.assertIn("culture", state.current)

    def test_KUR_06_summary_scope_and_method_chain_preserved(self):
        state = add_ready_source(scope="project_summary")
        method = assessed(state, "method", text="重曹処理 → 塩蔵 → 塩抜き",
                          predicate="study_method", read_scope="project_summary")
        result = assessed(state, "result", text="当該研究群での結果",
                          predicate="study_result", read_scope="project_summary",
                          required=(Requirement("method", 1, "young-shoot"),))
        state = published(state, method, result)
        for surface in SURFACES:
            row = state.views[surface]["result"]
            self.assertIn("重曹処理 → 塩蔵 → 塩抜き", row["text"])
            self.assertFalse(row["full_report_reviewed"])
        with self.assertRaises(ContractError):
            render_subset(state, "result", ("result",))

    def test_KUR_07_unavailable_keeps_last_valid_publication(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        result, effect = source_event(state, "original", sequence=2, kind="unavailable", checked_at="fixture-t2")
        self.assertEqual(result.views, state.views)
        self.assertEqual(result.current, state.current)
        self.assertEqual(result.publication_revision, state.publication_revision)
        self.assertEqual(result.sources["original"].availability, "unavailable")
        self.assertEqual(result.sources["original"].last_body_retrieved_at, "fixture-t1")
        self.assertEqual(effect["recheck"], [])

    def test_KUR_08_304_does_not_mean_new_assessment(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        result, _ = source_event(state, "original", sequence=2, kind="not_modified", checked_at="fixture-t2")
        self.assertEqual(result.sources["original"].last_checked_at, "fixture-t2")
        self.assertEqual(result.sources["original"].last_body_retrieved_at, "fixture-t1")
        self.assertEqual(result.claim_history, state.claim_history)
        self.assertEqual(result.views, state.views)

    def test_KUR_09_footer_only_change_keeps_semantic_revision(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        result, effect = source_event(state, "original", sequence=2, kind="body", checked_at="fixture-t2",
                                      content_revision="content-1", raw_hash="raw-footer-changed",
                                      spans=dict(state.sources["original"].spans), read_scope="body")
        self.assertEqual(result.sources["original"].raw_hash, "raw-footer-changed")
        self.assertEqual(effect["recheck"], [])
        self.assertEqual(result.views, state.views)

    def test_KUR_10_same_quote_changed_context_rechecks(self):
        state = bundle_fixture()
        spans = dict(state.sources["original"].spans)
        spans["method"] = "changed-method"
        result, effect = source_event(state, "original", sequence=2, kind="body", checked_at="fixture-t2",
                                      content_revision="content-2", raw_hash="raw-2", spans=spans, read_scope="body")
        self.assertEqual(dict(result.sources["original"].spans)["fact"], "fact-1")
        self.assertIn("dish", effect["recheck"])
        self.assertEqual(result.views, state.views)  # a changed body is not a confirmed correction

    def test_KUR_11_correction_is_local_and_replacement_is_new_version(self):
        state = bundle_fixture()
        result, effect = notice(state)
        self.assertEqual(set(result.current), {"culture"})
        self.assertIn("dish", effect["recheck"])
        prep2 = assessed(result, "prep", 2, text="訂正された前処理条件", predicate="prerequisite", notices=("notice-1",))
        dish2 = assessed(result, "dish", 2, text="条件付きの料理記録",
                         required=(Requirement("prep", 2, "young-shoot"),))
        result = published(result, prep2, dish2)
        self.assertEqual(result.current["culture"], 1)
        self.assertIn("訂正された前処理", result.views["new_share"]["dish"]["text"])
        self.assertIn(("prep", 1), result.claim_history)

    def test_KUR_12_attributed_tastes_coexist(self):
        state = add_ready_source()
        a = assessed(state, "taste-a", text="筆者Aは苦味を感じた", predicate="taste", attribution="筆者A")
        b = assessed(state, "taste-b", text="筆者Bは別料理を穏やかと評した", predicate="taste",
                     attribution="筆者B", material_id="prepared-dish")
        result = published(state, a, b)
        self.assertEqual(len(result.current), 2)
        self.assertEqual({c.predicate for c in current_claims(result).values()}, {"taste"})
        self.assertIn("筆者B", result.views["detail"]["taste-b"]["text"])

    def test_KUR_13_culture_and_hazard_coexist(self):
        state = add_ready_source()
        culture = assessed(state)
        hazard = assessed(state, "hazard", text="研究条件で成分が残存", predicate="hazard")
        result = published(state, culture, hazard)
        self.assertEqual(set(result.current), {"culture", "hazard"})
        self.assertEqual(result.views["detail"].keys(), result.views["new_share"].keys())

    def test_KUR_14_source_changes_during_staging_rejected_atomically(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        draft = stage(state, (assessed(state, "culture", 2, text="変更候補"),))
        changed, _ = source_event(state, "original", sequence=2, kind="body", checked_at="fixture-t2",
                                  content_revision="content-2", raw_hash="raw-2",
                                  spans={"fact": "fact-2"}, read_scope="body")
        before = deepcopy(changed)
        with self.assertRaises(ContractError):
            publish(changed, draft)
        self.assertEqual(changed, before)
        self.assertEqual(changed.current["culture"], 1)

    def test_KUR_15_old_export_stays_historical_new_share_changes(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        old_export = deepcopy(state.views["new_share"])
        observation = {"id": "o1", "image": "immutable-photo", "identification": "unresolved"}
        old_observation = deepcopy(observation)
        result = published(state, assessed(state, "culture", 2, text="更新後の文化記録"))
        self.assertNotEqual(old_export, result.views["new_share"])
        self.assertEqual(old_export, state.views["new_share"])
        self.assertEqual(observation, old_observation)  # update API has no observation-write input

    def test_KUR_16_taxonomy_change_only_relevant_dependencies(self):
        state = add_ready_source()
        a = assessed(state, "a", subject_taxon="taxon:a", source_taxon="taxon:a")
        b = assessed(state, "b", subject_taxon="taxon:b", source_taxon="taxon:b")
        state = published(state, a, b)
        result, effect = assessment_versions(state, taxonomy="taxonomy-2", taxonomy_subjects=("taxon:a",))
        self.assertEqual(effect["recheck"], ["a"])
        self.assertEqual(result.views, state.views)
        self.assertEqual(result.claim_history[("a", 1)].source_taxon, "taxon:a")
        self.assertEqual(effect["image_api_calls"], 0)

    def test_KUR_17_ai_label_without_support_cannot_publish(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        candidate = replace(assessed(state, "invented-taste", status="ai_validated"), receipts=())
        with self.assertRaises(ContractError):
            stage(state, (candidate,))
        self.assertEqual(set(state.current), {"culture"})

    def test_KUR_18_cycle_terminates_and_keeps_bundle(self):
        state = add_ready_source()
        a = assessed(state, "a", required=(Requirement("b", 1, "young-shoot"),))
        b = assessed(state, "b", required=(Requirement("a", 1, "young-shoot"),))
        state = published(state, a, b)
        self.assertEqual(affected_claims(state, claim_ids=("a",)), ["a", "b"])
        self.assertEqual(state.views["card"]["a"]["claim_versions"], {"a": 1, "b": 1})
        with self.assertRaises(ContractError):
            render_subset(state, "a", ("a",))

    def test_KUR_19_semantic_query_and_unknown_lineage_preserved(self):
        first = canonical_url("https://eco.kyoto-u.ac.jp/?p=8944&utm_source=fixture")
        second = canonical_url("https://eco.kyoto-u.ac.jp/?p=8945")
        self.assertEqual(first, "https://eco.kyoto-u.ac.jp/?p=8944")
        self.assertNotEqual(first, second)
        state = add_ready_source(root=None)
        state = add_ready_source(state, "similar-copy", None)
        claim = assessed(state, sources=("original", "similar-copy"))
        self.assertEqual(evidence_lineages(state, claim)["verified_roots"], [])
        self.assertEqual(len(evidence_lineages(state, claim)["independence_unknown_sources"]), 2)
        self.assertEqual(source_family(state, "original"), ("original",))

    def test_KUR_20_no_budget_reuses_cache_without_gate(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        work = next_work(state, "original", authorized_paid_text_calls=0)
        self.assertEqual(work, {"action": "assess_cached_body", "paid_calls": 0, "expert_gate": False})
        state = add_source(state, Source("unread", "Publisher", "Host"))
        pending = next_work(state, "unread", authorized_paid_text_calls=0)
        self.assertTrue(pending["pending_external_execution"])
        self.assertEqual(pending["paid_calls"], 0)
        self.assertIn("culture", state.current)

    def test_KUR_21_correction_can_remove_overwarning(self):
        state = add_ready_source()
        state = add_ready_source(state, "independent", "work-2")
        state = published(state, assessed(state), assessed(state, "wrong-warning", predicate="hazard"),
                          assessed(state, "supported-warning", predicate="hazard", sources=("independent",)))
        result, _ = notice(state, ids=("wrong-warning",))
        self.assertEqual(set(result.current), {"culture", "supported-warning"})
        self.assertNotIn("wrong-warning", result.views["filter_tags"])

    def test_KUR_22_304_does_not_override_changed_assessment_versions(self):
        state = add_ready_source()
        draft = stage(state, (assessed(state),))
        changed, effect = assessment_versions(state, parser="parser-2", policy="policy-2")
        changed, _ = source_event(changed, "original", sequence=2, kind="not_modified", checked_at="fixture-t2")
        with self.assertRaises(ContractError):
            publish(changed, draft)
        self.assertTrue(effect["reuse_cached_body"])
        self.assertEqual(changed.sources["original"].last_body_retrieved_at, "fixture-t1")
        self.assertEqual(next_work(changed, "original")["paid_calls"], 0)


class AdditionalInvariants(unittest.TestCase):
    def test_X01_stale_transport_cannot_replace_newer_source_or_undo_notice(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        state, _ = source_event(state, "original", sequence=5, kind="not_modified", checked_at="newer-http")
        state, _ = notice(state, seq=4, kind="withdrawal", ids=())
        old, effect = source_event(state, "original", sequence=3, kind="body", checked_at="late-old",
                                  content_revision="old", raw_hash="old", spans={"fact": "old"}, read_scope="body")
        self.assertEqual(old, state)
        self.assertEqual(effect["status"], "ignored_stale_or_duplicate")
        self.assertEqual(old.current, {})

    def test_X02_mixed_prerequisite_revision_rejected_without_partial_commit(self):
        state = bundle_fixture()
        before = deepcopy(state)
        replacement = assessed(state, "prep", 2, text="前処理の新しい版", predicate="prerequisite")
        draft = stage(state, (replacement,))
        with self.assertRaises(ContractError):
            publish(state, draft)
        self.assertEqual(state, before)
        self.assertEqual(state.views["card"]["dish"]["claim_versions"]["prep"], 1)

    def test_X03_bad_requirement_type_or_material_rejected(self):
        state = add_ready_source()
        for requirement in ("prep", Requirement("prep", True, "young-shoot"),
                            Requirement("prep", 1, True)):
            with self.assertRaises(ContractError):
                stage(state, (assessed(state, required=(requirement,)),))
        prep = assessed(state, "prep", material_id="different-material")
        dish = assessed(state, "dish", required=(Requirement("prep", 1, "different-material"),))
        with self.assertRaises(ContractError):
            published(state, prep, dish)
        self.assertEqual(state.publication_revision, 0)

    def test_X04_publication_cas_and_retired_revision_monotonicity(self):
        state = add_ready_source()
        state = published(state, assessed(state))
        draft = stage(state, (assessed(state, "culture", 2),))
        with self.assertRaises(ContractError):
            publish(state, replace(draft, base_publication_revision=True))
        newer = published(state, assessed(state, "other"))
        with self.assertRaises(ContractError):
            publish(newer, draft)
        withdrawn, _ = notice(newer, ids=("culture",))
        with self.assertRaises(ContractError):
            stage(withdrawn, (assessed(withdrawn, "culture", 1, notices=("notice-1",)),))
        self.assertEqual(withdrawn.max_claim_revision["culture"], 1)

    def test_X05_valid_independent_support_survives_original_withdrawal(self):
        state = add_ready_source()
        state = add_ready_source(state, "translation", "work-1")
        state = add_ready_source(state, "independent", "work-2")
        c = assessed(state, sources=("original", "translation", "independent"))
        copied_only = assessed(state, "copy-only", sources=("original", "translation"))
        state = published(state, c, copied_only)
        result, _ = notice(state, kind="withdrawal", ids=())
        self.assertEqual(set(result.current), {"culture"})
        self.assertEqual(result.current["culture"], 1)
        self.assertEqual([r["source_id"] for r in result.views["new_share"]["culture"]["support_receipts"]],
                         ["independent"])
        self.assertEqual(evidence_lineages(result, c)["verified_roots"], ["work-2"])

    def test_X06_late_copy_does_not_resurrect_withdrawn_lineage(self):
        state = add_ready_source()
        state, _ = notice(state, kind="withdrawal", ids=())
        state = add_ready_source(state, "late-copy", "work-1")
        candidate = assessed(state, sources=("late-copy",), notices=("notice-1",))
        with self.assertRaises(ContractError):
            stage(state, (candidate,))
        self.assertEqual(state.current, {})

    def test_X07_scope_correction_updates_search_and_text_in_one_snapshot(self):
        state = add_ready_source()
        old = assessed(state, "taste", text="葉の辛味", predicate="taste", material_id="leaf", tags=("spicy-leaf",))
        state = published(state, old)
        result, _ = notice(state, ids=("taste",))
        new = assessed(result, "taste", 2, text="根の辛味", predicate="taste", material_id="root",
                       tags=("spicy-root",), notices=("notice-1",))
        result = published(result, new)
        for surface in SURFACES:
            self.assertEqual(result.views[surface]["taste"]["snapshot_revision"], result.publication_revision)
            self.assertEqual(result.views[surface]["taste"]["material_id"], "root")
            self.assertEqual(result.views[surface]["taste"]["tags"], ["spicy-root"])
            self.assertNotIn("葉の辛味", result.views[surface]["taste"]["text"])

    def test_X08_common_method_withdrawal_propagates_to_two_materials(self):
        state = add_ready_source()
        method = assessed(state, "units", material_id=None, predicate="measurement_method")
        a = assessed(state, "food-a", material_id="a", required=(Requirement("units", 1, None),))
        b = assessed(state, "food-b", material_id="b", required=(Requirement("units", 1, None),))
        state = published(state, method, a, b, assessed(state))
        result, effect = notice(state, ids=("units",))
        self.assertEqual(effect["recheck"], ["food-a", "food-b", "units"])
        self.assertEqual(set(result.current), {"culture"})

    def test_X09_claim_mutation_cannot_reuse_old_assessment_receipt(self):
        state = add_ready_source()
        valid = assessed(state, text="前処理済みの材料を使う")
        changed = replace(valid, text="処理不要で使える")
        with self.assertRaises(ContractError):
            stage(state, (changed,))
        draft = stage(state, (valid,))
        with self.assertRaises(ContractError):
            publish(state, replace(draft, claims=(changed,)))
        self.assertEqual(state.current, {})

    def test_X10_invalid_sequence_or_304_without_cache_rejected(self):
        state = add_source(State(), Source("original", "Publisher", "Host"))
        for seq in (True, "1", 0):
            with self.assertRaises(ContractError):
                source_event(state, "original", sequence=seq, kind="unavailable", checked_at="t")
        with self.assertRaises(ContractError):
            source_event(state, "original", sequence=1, kind="not_modified", checked_at="t")
        self.assertEqual(state.sources["original"].sequence, 0)

    def test_X11_late_assessed_notice_after_newer_transport(self):
        for kind in ("correction", "withdrawal"):
            with self.subTest(kind=kind):
                state = add_ready_source()
                state = published(state, assessed(state))
                state, _ = source_event(state, "original", sequence=20, kind="not_modified",
                                        checked_at="transport-20-arrived-first")
                source_before = state.sources["original"]
                result, effect = notice(state, seq=19, kind=kind,
                                        ids=("culture",) if kind == "correction" else ())
                self.assertEqual(effect["status"], "recorded")
                self.assertEqual(effect["event_axis"], "semantic_notice")
                self.assertFalse(effect["transport_metadata_changed"])
                self.assertEqual(result.sources["original"], source_before)
                self.assertEqual(result.current, {})
                self.assertEqual(result.publication_revision, state.publication_revision + 1)
                self.assertEqual(len(result.notices), 1)

    def test_X12_notice_redelivery_idempotent_but_changed_meaning_rejected(self):
        state = add_ready_source()
        state = published(state, assessed(state, "a"), assessed(state, "b"))
        state, _ = source_event(state, "original", sequence=20, kind="not_modified", checked_at="http-20")
        state, _ = notice(state, seq=19, ids=("b", "a"))
        # A later mirror changes family membership, not the notice's immutable scope.
        state = add_ready_source(state, "later-mirror", "work-1")
        before = deepcopy(state)
        replay, effect = notice(state, sid="later-mirror", seq=30, ids=("a", "b"))
        self.assertEqual(replay, before)
        self.assertEqual(effect["status"], "ignored_duplicate_notice")
        self.assertEqual(len(replay.notices), 1)
        with self.assertRaisesRegex(ContractError, "different assessed meaning"):
            notice(state, seq=10, ids=("a",))
        with self.assertRaisesRegex(ContractError, "different assessed meaning"):
            notice(state, seq=40, kind="withdrawal", ids=())
        self.assertEqual(state, before)


class RecordingResult(unittest.TextTestResult):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.records = []

    def addSuccess(self, test):
        super().addSuccess(test)
        self.records.append({"test": test._testMethodName, "status": "passed"})

    def addFailure(self, test, err):
        super().addFailure(test, err)
        self.records.append({"test": test._testMethodName, "status": "failed"})

    def addError(self, test, err):
        super().addError(test, err)
        self.records.append({"test": test._testMethodName, "status": "error"})


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", default="knowledge-update-check.json")
    parser.add_argument("--spec", type=Path)
    parser.add_argument("--design", type=Path)
    args = parser.parse_args()
    suite = unittest.TestSuite([unittest.defaultTestLoader.loadTestsFromTestCase(ContractCases),
                               unittest.defaultTestLoader.loadTestsFromTestCase(AdditionalInvariants)])
    result = unittest.TextTestRunner(verbosity=2, resultclass=RecordingResult).run(suite)
    tests = result.records
    coverage = []
    spec_ids = [f"KUR-{i:02d}" for i in range(1, 23)]
    if args.spec:
        spec_ids = [row[0] for row in json.loads(args.spec.read_text())["fixtures"]]
    for sid in spec_ids:
        prefix = "test_" + sid.replace("-", "_") + "_"
        rows = [row for row in tests if row["test"].startswith(prefix)]
        coverage.append({"spec_id": sid, "structural_reference_tests": rows,
                         "semantic_source_assessment": "not_implemented_or_validated",
                         "status": "executed_reference_scope" if rows else "not_implemented"})
    files = [Path(__file__), Path(__file__).with_name("knowledge_update_reference.py")]
    report = {
        "status": "passed" if result.wasSuccessful() else "failed",
        "scope": "offline synthetic state/update/render-receipt checks only",
        "tests_executed": result.testsRun,
        "tests_passed": sum(row["status"] == "passed" for row in tests),
        "failures": len(result.failures), "errors": len(result.errors),
        "existing_specifications_with_reference_checks": sum(bool(row["structural_reference_tests"]) for row in coverage),
        "coverage": coverage, "tests": tests,
        "actual_source_documents_automatically_validated": 0,
        "retrieval_jobs_executed": 0, "new_paid_api_calls": 0,
        "image_identification_api_calls": 0, "expert_reviews": 0,
        "app_runtime_files_changed": False,
        "accuracy_measurements": None,
        "not_implemented": [
            "source retrieval/OCR/extraction and semantic entailment checks",
            "verification that lineage/taxonomy/notice inputs are factually correct",
            "natural-language contradiction and duplicate-claim discovery",
            "rights-policy engine and representation-specific permission changes",
            "database/process-crash transaction recovery and distributed locks",
            "actual app routing/storage/UI/share/accessibility adapters",
            "external copy recall or automatic observation re-identification",
        ],
        "code_sha256": {p.name: sha256(p.read_bytes()).hexdigest() for p in files},
        "input_sha256": {p.name: sha256(p.read_bytes()).hexdigest() for p in (args.spec, args.design) if p},
    }
    Path(args.report).write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    sys.exit(main())
