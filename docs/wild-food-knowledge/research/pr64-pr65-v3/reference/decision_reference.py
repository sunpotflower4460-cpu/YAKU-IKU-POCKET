#!/usr/bin/env python3
"""Offline UI-policy reference; no recognition, taxonomy resolution or edibility inference.

Requires Python 3.10+ and jsonschema. No network, credentials or paid API calls.
The supplied fixtures are synthetic contracts, not botanical benchmark observations.
"""
from __future__ import annotations

import argparse
from copy import deepcopy
import hashlib
import json
import math
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator

REVISION = "2026-12-08.3"
INPUT_VERSION = "decision-input/1"
SNAPSHOT_VERSION = "decision-snapshot/1"
MAX_CARDS = 3
FINE_RANKS = {"species", "subspecies", "variety", "form"}
FAILED = {"timeout", "error", "rate_limited"}
CLAIM_ERRORS = {"PUBLISHED_USE_WITHOUT_SOURCE_OR_PART", "REQUIRED_PREPARATION_MISSING", "UNKNOWN_USE_SOURCE"}
CONTEXT_NOTE = "候補の植物についての情報です。撮影した株の食用可否を確定するものではありません。"


def obj(properties: dict, required: list[str] | None = None) -> dict:
    return {"type": "object", "properties": properties,
            "required": list(properties) if required is None else required,
            "additionalProperties": False}


def enum(*values: Any) -> dict:
    return {"enum": list(values)}


def arr(items: dict, maximum: int = 100) -> dict:
    return {"type": "array", "items": items, "maxItems": maximum}


TEXT = {"type": "string", "minLength": 1, "maxLength": 500}
ID = {"type": "string", "minLength": 1, "maxLength": 100}
NULLABLE_TEXT = {"anyOf": [TEXT, {"type": "null"}]}
NULLABLE_ID = {"anyOf": [ID, {"type": "null"}]}
BOOL = {"type": "boolean"}
RANK = enum("species", "subspecies", "variety", "form", "genus", "family")
TAXON = obj({"id": ID, "rank": RANK, "name": TEXT})
PHOTO = obj({"id": ID, "target_id": NULLABLE_ID,
             "quality": enum("usable", "excluded", "unreadable")})
TARGET = obj({"id": ID, "binding": enum("single_individual", "unresolved_mixed"),
              "subject": enum("plant", "nonplant", "uncertain"),
              "supported_rank": enum("species", "genus", "family", "unknown"),
              "mode": enum("single", "comparison", "broader", "none"),
              "image_ids": arr(ID, 5),
              "hazard_data_status": enum("covered", "partial", "unknown")})
PROVIDER = obj({"id": enum("plantnet", "claude"),
                "status": enum("success", "empty", "timeout", "error", "rate_limited", "not_configured"),
                "model": NULLABLE_TEXT})
CANDIDATE = obj({
    "id": ID, "target_id": ID, "taxon": TAXON, "catalog_plant_id": NULLABLE_ID,
    "taxonomy_status": enum("resolved", "ambiguous", "unmatched", "unavailable"),
    "display_rank": {"type": "integer", "minimum": 1, "maximum": 1000},
    "eligible": BOOL, "provider_ids": arr(ID, 2), "image_ids": arr(ID, 5),
    "raw_scores": arr(obj({"provider": ID, "value": {"type": "number", "minimum": 0, "maximum": 100},
                           "scale": enum("0_1", "0_100")}), 2),
    "knowledge_refs": arr(obj({"profile_id": ID, "relation": enum("same_scope", "related_scope")}), 10),
})
HAZARD = obj({
    "id": ID, "target_id": ID, "candidate_ids": arr(ID, 30),
    "kind": enum("toxic_candidate", "lookalike"), "taxon_name": TEXT,
    "source_status": enum("source_validated", "unverified"), "source_refs": arr(ID, 10),
    "relevance": enum("applicable", "unassessed", "not_applicable"),
    "unresolved_confusion": BOOL, "missing_feature_ids": arr(ID, 10),
})
USE = obj({
    "id": ID, "state": enum("documented_food", "preparation_required", "regional_or_historical",
                             "not_for_food", "insufficient_record"),
    "part": NULLABLE_TEXT, "stage": NULLABLE_TEXT,
    "required_preparation": arr(TEXT, 10), "flavor": NULLABLE_TEXT, "cuisine": NULLABLE_TEXT,
    "claim_status": enum("source_validated", "contextual", "unverified"), "source_refs": arr(ID, 10),
})
PROFILE = obj({
    "id": ID, "scope_taxon": TAXON, "version": ID, "uses": arr(USE, 20),
    "source_lineage": arr(obj({"id": ID, "originator": TEXT, "republisher": NULLABLE_TEXT,
                               "uri": {"type": "string", "pattern": r"^https?://", "maxLength": 1000}}), 20),
})
NEXT_PHOTO = obj({"target_id": ID, "kind": enum("optional", "diagnostic", "retake"),
                  "organ": enum("whole", "leaf", "flower", "fruit", "stem", "leaf_underside", "close_up"),
                  "feature_ids": arr(ID, 10)})
INPUT_SCHEMA = {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    **obj({
        "schema_version": {"const": INPUT_VERSION}, "observation_id": ID,
        "history": enum("current", "legacy"),
        "selected_target_id": NULLABLE_ID, "selected_candidate_id": NULLABLE_ID,
        "photos": arr(PHOTO, 5), "targets": arr(TARGET, 5),
        "providers": arr(PROVIDER, 2), "candidates": arr(CANDIDATE, 30),
        "hazards": arr(HAZARD, 30), "knowledge": arr(PROFILE, 30),
        "next_photo": {"anyOf": [NEXT_PHOTO, {"type": "null"}]},
        "additional_suggestions_made": {"type": "integer", "minimum": 0, "maximum": 2},
        "versions": obj({"policy": ID, "taxonomy": ID, "hazards": ID, "knowledge": ID}),
    }),
}


def validate_input(data: Any) -> list[dict]:
    """Check shape and cross-references, never verify botanical truth or a source."""
    errors = [{"code": "SCHEMA", "path": "/" + "/".join(map(str, error.path))}
              for error in sorted(Draft202012Validator(INPUT_SCHEMA).iter_errors(data),
                                  key=lambda e: str(list(e.path)))][:50]
    if errors:
        return errors

    def fail(code: str, path: str) -> None:
        errors.append({"code": code, "path": path})

    maps = {}
    for key in ("photos", "targets", "providers", "candidates", "hazards", "knowledge"):
        maps[key] = {item["id"]: item for item in data[key]}
        if len(maps[key]) != len(data[key]):
            fail("DUPLICATE_ID", key)
    photos, targets, providers = (maps[k] for k in ("photos", "targets", "providers"))
    candidates, profiles = maps["candidates"], maps["knowledge"]
    selected = data["selected_target_id"]
    if selected is not None and selected not in targets:
        fail("UNKNOWN_SELECTED_TARGET", "selected_target_id")
    selected_candidate = data["selected_candidate_id"]
    if selected_candidate is not None:
        if selected_candidate not in candidates:
            fail("UNKNOWN_SELECTED_CANDIDATE", "selected_candidate_id")
        elif selected is not None and candidates[selected_candidate]["target_id"] != selected:
            fail("SELECTION_TARGET_MISMATCH", "selected_candidate_id")
    for p in photos.values():
        if p["target_id"] is not None and p["target_id"] not in targets:
            fail("UNKNOWN_PHOTO_TARGET", p["id"])
    for target in targets.values():
        for photo_id in target["image_ids"]:
            if photo_id not in photos:
                fail("UNKNOWN_PHOTO", target["id"])
            elif target["binding"] == "single_individual" and photos[photo_id]["target_id"] != target["id"]:
                fail("PHOTO_TARGET_MISMATCH", target["id"])
    for c in candidates.values():
        target = targets.get(c["target_id"])
        if target is None:
            fail("UNKNOWN_CANDIDATE_TARGET", c["id"])
            continue
        if data["history"] == "current" and (not c["provider_ids"] or not c["image_ids"]):
            fail("CURRENT_CANDIDATE_WITHOUT_EVIDENCE", c["id"])
        for photo_id in c["image_ids"]:
            if photo_id not in target["image_ids"] or photo_id not in photos:
                fail("CANDIDATE_PHOTO_TARGET_MISMATCH", c["id"])
            elif photos[photo_id]["quality"] != "usable":
                fail("CANDIDATE_USES_EXCLUDED_PHOTO", c["id"])
        for provider_id in c["provider_ids"]:
            if provider_id not in providers or providers[provider_id]["status"] != "success":
                fail("CANDIDATE_PROVIDER_NOT_SUCCESSFUL", c["id"])
        for raw in c["raw_scores"]:
            if raw["provider"] not in c["provider_ids"] or not math.isfinite(raw["value"]):
                fail("INVALID_RAW_SCORE", c["id"])
            elif raw["scale"] == "0_1" and raw["value"] > 1:
                fail("RAW_SCORE_OUT_OF_SCALE", c["id"])
        for ref in c["knowledge_refs"]:
            profile = profiles.get(ref["profile_id"])
            if profile is None:
                fail("UNKNOWN_KNOWLEDGE_PROFILE", c["id"])
            elif ref["relation"] == "same_scope" and (
                profile["scope_taxon"]["id"] != c["taxon"]["id"]
                or profile["scope_taxon"]["rank"] != c["taxon"]["rank"]
            ):
                fail("DECLARED_KNOWLEDGE_SCOPE_MISMATCH", c["id"])
    for hazard in data["hazards"]:
        if hazard["target_id"] not in targets or not hazard["candidate_ids"]:
            fail("HAZARD_TARGET_OR_CANDIDATE_MISSING", hazard["id"])
        if hazard["source_status"] == "source_validated" and not hazard["source_refs"]:
            fail("VALIDATED_HAZARD_WITHOUT_SOURCE", hazard["id"])
        for cid in hazard["candidate_ids"]:
            if cid not in candidates or candidates[cid]["target_id"] != hazard["target_id"]:
                fail("HAZARD_CANDIDATE_TARGET_MISMATCH", hazard["id"])
    for profile in profiles.values():
        source_ids = {source["id"] for source in profile["source_lineage"]}
        for use in profile["uses"]:
            published = use["claim_status"] != "unverified"
            if published and use["state"] != "insufficient_record":
                if not use["source_refs"] or not use["part"]:
                    fail("PUBLISHED_USE_WITHOUT_SOURCE_OR_PART", use["id"])
                if use["state"] == "preparation_required" and not use["required_preparation"]:
                    fail("REQUIRED_PREPARATION_MISSING", use["id"])
            if any(ref not in source_ids for ref in use["source_refs"]):
                fail("UNKNOWN_USE_SOURCE", use["id"])
    if data["next_photo"] is not None and data["next_photo"]["target_id"] not in targets:
        fail("NEXT_PHOTO_UNKNOWN_TARGET", "next_photo")
    return errors


def _digest(value: Any) -> str:
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                     separators=(",", ":"), allow_nan=False).encode()).hexdigest()


def _seal(payload: dict) -> dict:
    return {"snapshot_id": _digest(payload), **payload}


def _profile_view(profile: dict, relation: str, quarantined: set[str]) -> dict:
    # No summarization: part/stage/preparation/flavor/source lineage survive intact.
    uses = [deepcopy(use) for use in profile["uses"] if use["claim_status"] != "unverified" and use["id"] not in quarantined]
    return {"profile_id": profile["id"], "scope_taxon": deepcopy(profile["scope_taxon"]),
            "version": profile["version"], "relation": relation,
            "uses": uses, "source_lineage": deepcopy(profile["source_lineage"]),
            "unverified_claim_count": sum(use["claim_status"] == "unverified" for use in profile["uses"]),
            "quarantined_claim_ids": sorted(use["id"] for use in profile["uses"] if use["id"] in quarantined)}


def decide(data: Any) -> dict:
    """Pure deterministic conversion of a normalized upstream assessment to a UI snapshot."""
    all_errors = validate_input(data)
    claim_issues = [error for error in all_errors if error["code"] in CLAIM_ERRORS]
    errors = [error for error in all_errors if error["code"] not in CLAIM_ERRORS]
    if errors:
        return _seal({"schema_version": SNAPSHOT_VERSION, "design_revision": REVISION,
                      "view": {"state": "invalid_input", "knowledge_access": "open",
                               "primary_candidate_id": None, "cards": [], "warnings": [],
                               "related_hazards": [], "capture": {"offer": False, "requirement": "none"},
                               "context_note": CONTEXT_NOTE},
                      "validation_errors": errors})

    targets = {t["id"]: t for t in data["targets"]}
    profiles = {p["id"]: p for p in data["knowledge"]}
    quarantined = {error["path"] for error in claim_issues}
    active_id = data["selected_target_id"]
    if active_id is None and len(targets) == 1:
        active_id = next(iter(targets))
    target = targets.get(active_id)
    scope = {active_id} if active_id is not None else set(targets)
    scoped = [c for c in data["candidates"] if c["target_id"] in scope]
    candidates = sorted((c for c in scoped if c["eligible"]), key=lambda c: (c["display_rank"], c["id"]))
    displayed = candidates[:MAX_CARDS]
    hazards = sorted((h for h in data["hazards"] if h["target_id"] in scope
                      and h["source_status"] == "source_validated" and h["relevance"] == "applicable"),
                     key=lambda h: h["id"])
    blockers = [h for h in hazards if h["unresolved_confusion"]]
    failures = [p for p in data["providers"] if p["status"] in FAILED]
    successful = [p for p in data["providers"] if p["status"] == "success"]
    usable = [p for p in data["photos"] if p["quality"] == "usable" and p["id"] in (target or {}).get("image_ids", [])]
    primary = None
    # Precedence is a presentation contract. Service status remains a separate facet.
    if data["history"] == "legacy":
        state = "legacy_context_missing"
    elif target is None:
        state = "select_target" if targets else "unidentified"
    elif target["binding"] == "unresolved_mixed":
        state = "split_targets"
    elif target["subject"] == "nonplant":
        state = "out_of_scope"
    elif not usable:
        state = "photo_insufficient"
    elif not candidates and failures and not successful:
        state = "service_unavailable"
    elif blockers:
        state = "compare_candidates" if candidates else "unidentified_with_caution"
    elif not candidates or target["mode"] == "none":
        state = "unidentified"
    elif target["mode"] == "comparison":
        state = "compare_candidates"
    elif target["supported_rank"] in {"genus", "family"}:
        state = "broader_candidate"
        primary = next((c["id"] for c in candidates if c["taxon"]["rank"] == target["supported_rank"]
                        and c["taxonomy_status"] == "resolved"), None)
    elif (target["supported_rank"] == "species" and target["mode"] == "single"
          and candidates[0]["taxon"]["rank"] in FINE_RANKS
          and candidates[0]["taxonomy_status"] == "resolved"):
        state, primary = "species_candidate", candidates[0]["id"]
    else:
        state = "compare_candidates"

    # A supported genus/family can rank below three species hypotheses.
    # Keep the chosen primary visible while preserving the display cap and all hazards.
    if primary is not None and primary not in {candidate["id"] for candidate in displayed}:
        primary_candidate = next(candidate for candidate in candidates if candidate["id"] == primary)
        displayed = [primary_candidate] + [candidate for candidate in candidates if candidate["id"] != primary][:MAX_CARDS - 1]

    cards = []
    for candidate in displayed:
        direct, related = [], []
        for ref in candidate["knowledge_refs"]:
            resolved = candidate["taxonomy_status"] == "resolved"
            same_scope = ref["relation"] == "same_scope" and resolved and candidate["taxon"]["rank"] in FINE_RANKS
            relation = "same_scope" if same_scope else (
                "related_scope" if ref["relation"] == "related_scope" else "unresolved_name_reference")
            record = _profile_view(profiles[ref["profile_id"]], relation, quarantined)
            (direct if same_scope else related).append(record)
        cards.append({"candidate_id": candidate["id"], "target_id": candidate["target_id"],
                      "taxon": deepcopy(candidate["taxon"]), "taxonomy_status": candidate["taxonomy_status"],
                      "selected": candidate["id"] == data["selected_candidate_id"],
                      "context": "candidate_species_knowledge",
                      "record_status": "available" if any(p["uses"] for p in direct) else "insufficient_record",
                      "food_profiles": direct, "related_profiles": related})

    warning_fields = ("id", "target_id", "candidate_ids", "kind", "taxon_name", "source_refs", "unresolved_confusion", "missing_feature_ids")
    warnings, links = [], []
    for hazard in hazards:
        record = {key: deepcopy(hazard[key]) for key in warning_fields}
        (warnings if hazard["kind"] == "toxic_candidate" or hazard["unresolved_confusion"] else links).append(record)

    suggestion = data["next_photo"]
    applies = bool(suggestion and target and suggestion["target_id"] == active_id)
    diagnostic_link = bool(applies and suggestion["kind"] == "diagnostic"
                           and any(set(suggestion["feature_ids"]) & set(h["missing_feature_ids"]) for h in blockers))
    requirement = "needed_for_narrowing" if diagnostic_link or (applies and state == "photo_insufficient") else (
        "optional" if applies else "none")
    permitted = state not in {"legacy_context_missing", "select_target", "split_targets", "out_of_scope", "service_unavailable"}
    exhausted = data["additional_suggestions_made"] >= 2 or len(data["photos"]) >= 5
    capture = {"offer": applies and permitted and not exhausted,
               "requirement": requirement if permitted else "none", "blocks_knowledge": False,
               "suggestion": deepcopy(suggestion) if applies and permitted and not exhausted else None,
               "limit_reached": exhausted, "more_identity_evidence_needed": bool(blockers) or state == "photo_insufficient"}

    payload = {
        "schema_version": SNAPSHOT_VERSION, "design_revision": REVISION,
        "observation_id": data["observation_id"], "versions": deepcopy(data["versions"]),
        "view": {"state": state, "active_target_id": active_id,
                 "target_options": sorted(targets), "primary_candidate_id": primary,
                 "knowledge_access": "open", "specimen_status": "not_determined",
                 "cards": cards, "warnings": warnings, "related_hazards": links,
                 "capture": capture, "context_note": CONTEXT_NOTE,
                 "hazard_data_status": target["hazard_data_status"] if target else "target_not_selected",
                 "service_notices": [{"provider": p["id"], "status": p["status"]} for p in sorted(data["providers"], key=lambda p: p["id"])
                                     if p["status"] != "success"]},
        "candidate_archive": sorted(deepcopy(data["candidates"]), key=lambda c: c["id"]),
        "hazard_archive": sorted(deepcopy(data["hazards"]), key=lambda h: h["id"]),
        "photo_refs": sorted(deepcopy(data["photos"]), key=lambda p: p["id"]),
        "services": sorted(deepcopy(data["providers"]), key=lambda p: p["id"]),
        "validation_errors": [], "knowledge_issue_archive": deepcopy(claim_issues),
    }
    return _seal(payload)


def project(snapshot: dict, channel: str) -> dict:
    """Display/share use one view. Save retains the identical sealed snapshot."""
    payload = {k: v for k, v in snapshot.items() if k != "snapshot_id"}
    if snapshot.get("schema_version") != SNAPSHOT_VERSION or _digest(payload) != snapshot.get("snapshot_id"):
        raise ValueError("Snapshot version or integrity mismatch")
    if channel == "save":
        return deepcopy(snapshot)
    if channel not in {"display", "share"}:
        raise ValueError("Unknown projection channel")
    view = deepcopy(snapshot["view"])
    result = {"snapshot_id": snapshot["snapshot_id"], "view": view}
    if channel == "share":
        lines = [view["context_note"], "状態: " + view["state"]]
        for card in view["cards"]:
            lines.append("候補: " + card["taxon"]["name"] + " / 対象 " + card["target_id"])
            for profile in card["food_profiles"] + card["related_profiles"]:
                lines.append("食記録の分類範囲: " + profile["scope_taxon"]["name"] + " / " + profile["relation"])
                for use in profile["uses"]:
                    lines.append("記録: " + use["state"] + " / 部位: " + (use["part"] or "未記載") + " / 段階: " + (use["stage"] or "未記載"))
                    lines.extend("必要条件: " + step for step in use["required_preparation"])
                    lines.append("出典: " + ", ".join(use["source_refs"]))
        lines.extend("関連注意: " + h["taxon_name"] + " / 対象 " + h["target_id"] + " / 出典 " + ", ".join(h["source_refs"])
                     for h in view["warnings"])
        result["text"] = "\n".join(lines)
    return result


def _merge(base: Any, patch: Any) -> Any:
    if isinstance(base, dict) and isinstance(patch, dict):
        result = deepcopy(base)
        for key, value in patch.items():
            result[key] = _merge(result.get(key), value)
        return result
    return deepcopy(patch)


def _at(value: Any, path: str) -> Any:
    for piece in path.split("."):
        value = value[int(piece)] if isinstance(value, list) else value[piece]
    return value


def _expect(snapshot: dict, expected: dict) -> None:
    for path, value in expected.items():
        assert _at(snapshot, path) == value, f"{path}: expected {value!r}, got {_at(snapshot, path)!r}"


def run_suite(fixtures: dict) -> dict:
    """Acceptance expectations are authored in JSON, separate from implementation."""
    results, outputs, inputs = [], {}, {}
    for case in fixtures["cases"]:
        data = _merge(fixtures["defaults"], case["input_patch"])
        original = deepcopy(data)
        try:
            result = decide(data)
            _expect(result, case["expect"])
            assert data == original, "decision mutated input"
            display, saved, share = [project(result, channel) for channel in ("display", "save", "share")]
            assert display["view"] == share["view"] == saved["view"], "projection context drift"
            assert display["snapshot_id"] == saved["snapshot_id"] == share["snapshot_id"]
            assert project(json.loads(json.dumps(saved)), "display") == display, "round-trip drift"
            assert display["view"]["knowledge_access"] == "open", "knowledge was locked"
            if not result["validation_errors"]:
                assert len(display["view"]["cards"]) <= MAX_CARDS
                primary = display["view"]["primary_candidate_id"]
                assert primary is None or primary in {card["candidate_id"] for card in display["view"]["cards"]}, "primary was not displayed"
                for card in display["view"]["cards"]:
                    for profile in card["food_profiles"] + card["related_profiles"]:
                        for use in profile["uses"]:
                            for step in use["required_preparation"]:
                                assert step in share["text"], "required condition lost in share"
            forbidden = {"safeToEat", "safe_to_eat", "edible", "medicinal_safe", "correctness_probability", "expert_verified"}
            def keys(value: Any):
                if isinstance(value, dict):
                    for key, child in value.items():
                        yield key
                        yield from keys(child)
                elif isinstance(value, list):
                    for child in value:
                        yield from keys(child)
            assert not (set(keys(result)) & forbidden), "unsupported safety/probability field"
            outputs[case["id"]], inputs[case["id"]] = result, data
            results.append({"id": case["id"], "passed": True})
        except Exception as exc:
            results.append({"id": case["id"], "passed": False, "error": str(exc)})

    metamorphic = []
    def meta(name: str, operation) -> None:
        try:
            operation()
            metamorphic.append({"id": name, "passed": True})
        except Exception as exc:
            metamorphic.append({"id": name, "passed": False, "error": str(exc)})
    def assert_equal(a, b):
        assert a == b, "metamorphic relation failed"
    def reordered():
        data = deepcopy(inputs["D06"])
        data["candidates"].reverse()
        assert_equal(decide(data), outputs["D06"])
    meta("M01_candidate_input_order_is_not_rank", reordered)
    def optional():
        data = deepcopy(inputs["D01"])
        data["next_photo"] = {"target_id": "t1", "kind": "optional", "organ": "leaf", "feature_ids": []}
        actual, original = decide(data)["view"], outputs["D01"]["view"]
        for key in ("state", "primary_candidate_id", "cards", "warnings"):
            assert_equal(actual[key], original[key])
    meta("M02_optional_next_photo_does_not_hold", optional)
    def scores():
        data = deepcopy(inputs["D01"])
        data["candidates"][0]["raw_scores"][0]["value"] = 0.01
        assert_equal(decide(data)["view"], outputs["D01"]["view"])
    meta("M03_raw_score_is_not_UI_probability", scores)
    def selection():
        data = deepcopy(inputs["D06"])
        data["selected_candidate_id"] = "c2"
        changed = decide(data)
        assert_equal(changed["view"]["warnings"], outputs["D06"]["view"]["warnings"])
        assert_equal(changed["hazard_archive"], outputs["D06"]["hazard_archive"])
    meta("M04_candidate_selection_preserves_risk", selection)
    def unverified():
        data = deepcopy(inputs["D01"])
        hazard = deepcopy(inputs["D04"]["hazards"][0])
        hazard.update(source_status="unverified", source_refs=[])
        data["hazards"] = [hazard]
        changed = decide(data)["view"]
        for key in ("state", "primary_candidate_id", "warnings"):
            assert_equal(changed[key], outputs["D01"]["view"][key])
    meta("M05_unverified_hazard_does_not_become_toxicity", unverified)
    def corruption():
        snapshot = deepcopy(outputs["D04"])
        snapshot["view"]["warnings"] = []
        try:
            project(snapshot, "share")
        except ValueError:
            return
        raise AssertionError("tampered snapshot was accepted")
    meta("M06_snapshot_tampering_is_detected", corruption)
    def too_many_photos():
        data = deepcopy(inputs["D01"])
        data["photos"] = [{"id": f"p{i}", "target_id": "t1", "quality": "usable"} for i in range(1, 7)]
        assert_equal(decide(data)["view"]["state"], "invalid_input")
    meta("M07_sixth_photo_is_not_silently_accepted", too_many_photos)
    def wrong_version():
        data = deepcopy(inputs["D01"])
        data["schema_version"] = "decision-input/999"
        assert_equal(decide(data)["view"]["state"], "invalid_input")
    meta("M08_unknown_schema_version_is_rejected", wrong_version)

    controls = []
    for name, case_id, field, value in [
        ("N01_always_hold_is_rejected", "D01", "state", "compare_candidates"),
        ("N02_always_warn_is_rejected", "D02", "warnings", [{"id": "blanket-warning"}]),
    ]:
        mutant = deepcopy(outputs[case_id])
        mutant["view"][field] = value
        expected = next(c["expect"] for c in fixtures["cases"] if c["id"] == case_id)
        try:
            _expect(mutant, expected)
            controls.append({"id": name, "passed": False})
        except AssertionError:
            controls.append({"id": name, "passed": True})
    checks = results + metamorphic + controls
    return {"reference_revision": REVISION, "purpose": "offline_UI_policy_contract_only",
            "image_identification_accuracy": None, "real_image_observations": 0,
            "api_calls": 0, "fixture_count": len(results), "metamorphic_count": len(metamorphic),
            "negative_control_count": len(controls), "passed": sum(c["passed"] for c in checks),
            "failed": sum(not c["passed"] for c in checks),
            "acceptance": results, "metamorphic": metamorphic, "negative_controls": controls}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fixtures", type=Path, default=Path(__file__).with_name("decision-fixtures.json"))
    parser.add_argument("--report", type=Path)
    parser.add_argument("--case", help="Print one materialized fixture's decision snapshot")
    args = parser.parse_args()
    fixtures = json.loads(args.fixtures.read_text(encoding="utf-8"))
    if args.case:
        case = next(c for c in fixtures["cases"] if c["id"] == args.case)
        print(json.dumps(decide(_merge(fixtures["defaults"], case["input_patch"])), ensure_ascii=False, indent=2))
        return 0
    report = run_suite(fixtures)
    if args.report:
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k not in {"acceptance", "metamorphic", "negative_controls"}}, ensure_ascii=False, indent=2))
    for group in ("acceptance", "metamorphic", "negative_controls"):
        for result in report[group]:
            if not result["passed"]:
                print(json.dumps(result, ensure_ascii=False))
    return 1 if report["failed"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
