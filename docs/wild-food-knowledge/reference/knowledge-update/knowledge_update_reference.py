"""Offline reference for scoped knowledge updates. No retrieval, LLM or app API.

Inputs are already-assessed source receipts. This module checks their binding,
ordering and publication consequences; it does not decide whether prose is true.
The small dataclasses are projections of the repository's existing types.
"""
from __future__ import annotations

from copy import deepcopy
from dataclasses import asdict, dataclass, field, replace
from hashlib import sha256
import json
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit


class ContractError(ValueError):
    pass


def digest(value: Any) -> str:
    return sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                             separators=(",", ":")).encode()).hexdigest()


def positive_int(value: Any, field_name: str) -> None:
    # bool is an int subclass in Python; coercing True/"1" would hide bad input.
    if type(value) is not int or value < 1:
        raise ContractError(f"{field_name}: positive integer required")


def canonical_url(url: str) -> str:
    """Only remove a small explicit tracking allowlist; retain ?p=8944 etc."""
    parts = urlsplit(url)
    if parts.scheme != "https" or not parts.netloc:
        raise ContractError("https source URL required")
    tracking = {"utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"}
    query = urlencode([(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
                       if k not in tracking])
    return urlunsplit((parts.scheme, parts.netloc.lower(), parts.path, query, ""))


@dataclass(frozen=True)
class Source:
    id: str
    original_publisher: str
    hosting_publisher: str
    # None means independence unknown, not a new independent evidence vote.
    verified_lineage: str | None = None
    representation: str = "ja:text/html"
    sequence: int = 0
    availability: str = "unseen"
    content_revision: str | None = None
    raw_hash: str | None = None
    spans: tuple[tuple[str, str], ...] = ()
    read_scope: str = "none"
    last_checked_at: str | None = None
    last_body_retrieved_at: str | None = None


@dataclass(frozen=True)
class Requirement:
    claim_id: str
    version: int
    # None is an explicitly shared method/notation, not an inferred material.
    material_id: str | None


@dataclass(frozen=True)
class Receipt:
    source_id: str
    content_revision: str
    spans: tuple[tuple[str, str], ...]
    read_scope: str
    activity_id: str
    claim_digest: str
    parser_version: str
    policy_version: str
    taxonomy_version: str
    acknowledged_notices: tuple[str, ...] = ()


@dataclass(frozen=True)
class Claim:
    id: str
    version: int
    text: str
    predicate: str
    subject_taxon: str
    source_taxon: str
    material_id: str | None
    attribution: str
    # scope relation is an upstream taxonomy assessment, not string matching.
    scope_relation: str = "direct"
    read_scope: str = "body"
    status: str = "source_validated"
    tags: tuple[str, ...] = ()
    required: tuple[Requirement, ...] = ()
    # Soft dependencies cause reassessment, not automatic unpublication.
    depends_on: tuple[str, ...] = ()
    receipts: tuple[Receipt, ...] = ()

    def semantic_digest(self) -> str:
        data = asdict(self)
        data.pop("receipts")
        return digest(data)


@dataclass(frozen=True)
class Notice:
    id: str
    source_ids: tuple[str, ...]
    kind: str  # correction or withdrawal, never inferred from HTTP status
    claim_ids: tuple[str, ...]
    assessment_activity_id: str
    verified_lineage: str | None = None


@dataclass(frozen=True)
class Draft:
    base_publication_revision: int
    claims: tuple[Claim, ...]
    input_signature: str
    stage: str = "staging"


@dataclass
class State:
    sources: dict[str, Source] = field(default_factory=dict)
    claim_history: dict[tuple[str, int], Claim] = field(default_factory=dict)
    # Never reset when a current claim is withdrawn.
    max_claim_revision: dict[str, int] = field(default_factory=dict)
    current: dict[str, int] = field(default_factory=dict)
    notices: list[Notice] = field(default_factory=list)
    parser_version: str = "parser-1"
    policy_version: str = "policy-1"
    taxonomy_version: str = "taxonomy-1"
    publication_revision: int = 0
    views: dict[str, Any] = field(default_factory=dict)
    events: list[dict[str, Any]] = field(default_factory=list)


SURFACES = ("card", "detail", "saved_current_knowledge", "new_share", "speech",
            "search_index", "filter_tags", "result_explanation")
READ_SCOPES = {"body", "project_summary", "full_report"}
REVIEWED = {"source_validated", "ai_validated", "curator_reviewed",
            "expert_reviewed", "community_approved"}


def add_source(state: State, source: Source) -> State:
    if source.id in state.sources:
        raise ContractError("source id already registered; do not overwrite lineage")
    if not all(type(x) is str and x for x in
               (source.id, source.original_publisher, source.hosting_publisher, source.representation)):
        raise ContractError("source identity and publisher attribution required")
    if source.verified_lineage is not None and (type(source.verified_lineage) is not str or not source.verified_lineage):
        raise ContractError("verified lineage must be a nonempty id or unknown")
    out = deepcopy(state)
    out.sources[source.id] = source
    return out


def source_family(state: State, source_id: str) -> tuple[str, ...]:
    source = state.sources[source_id]
    if source.verified_lineage is None:
        return (source_id,)
    return tuple(sorted(s.id for s in state.sources.values()
                        if s.verified_lineage == source.verified_lineage))


def evidence_lineages(state: State, claim: Claim) -> dict[str, list[str]]:
    roots, unknown = set(), set()
    for receipt in claim.receipts:
        if not receipt_survives_notices(state, claim, receipt):
            continue
        source = state.sources[receipt.source_id]
        if source.verified_lineage is None:
            unknown.add(source.id)
        else:
            roots.add(source.verified_lineage)
    return {"verified_roots": sorted(roots), "independence_unknown_sources": sorted(unknown)}


def current_claims(state: State) -> dict[str, Claim]:
    return {cid: state.claim_history[(cid, version)] for cid, version in state.current.items()}


def affected_claims(state: State, source_ids: tuple[str, ...] = (),
                    claim_ids: tuple[str, ...] = ()) -> list[str]:
    """Existing direct reverse dependencies, iterated with a visited set."""
    claims = current_claims(state)
    affected = set(claim_ids)
    affected.update(cid for cid, claim in claims.items()
                    if any(r.source_id in source_ids for r in claim.receipts))
    queue = list(affected)
    while queue:
        target = queue.pop()
        for cid, claim in claims.items():
            dependencies = set(claim.depends_on) | {r.claim_id for r in claim.required}
            if target in dependencies and cid not in affected:
                affected.add(cid)
                queue.append(cid)
    return sorted(affected)


def receipt_survives_notices(state: State, claim: Claim, receipt: Receipt) -> bool:
    for notice in state.notices:
        source = state.sources[receipt.source_id]
        same_root = notice.verified_lineage is not None and (
            source.verified_lineage == notice.verified_lineage)
        if receipt.source_id not in notice.source_ids and not same_root:
            continue
        if notice.kind == "withdrawal":
            return False
        if claim.id in notice.claim_ids and notice.id not in receipt.acknowledged_notices:
            return False
    return True


def notice_identity(notice: Notice) -> tuple[Any, ...]:
    """Immutable assessed meaning, independent of transport/delivery ordering.

    Membership can grow when a verified mirror is registered later. A known
    lineage id, not its current source-id list, identifies that notice's scope.
    """
    target = (("lineage", notice.verified_lineage) if notice.verified_lineage is not None
              else ("sources", tuple(sorted(notice.source_ids))))
    return (target, notice.kind, tuple(sorted(notice.claim_ids)), notice.assessment_activity_id)


def validate_claim(state: State, claim: Claim, *, fresh: bool) -> None:
    if type(claim) is not Claim:
        raise ContractError("typed Claim required")
    positive_int(claim.version, "claim version")
    if not all(isinstance(x, str) and x for x in
               (claim.id, claim.text, claim.predicate, claim.subject_taxon,
                claim.source_taxon, claim.attribution)):
        raise ContractError("nonempty claim identity, scope and attribution required")
    if claim.scope_relation not in {"direct", "related_scope"}:
        raise ContractError("unknown scope relation")
    if claim.material_id is not None and (type(claim.material_id) is not str or not claim.material_id):
        raise ContractError("material id must be a nonempty string or explicitly absent")
    if not all(type(x) is str and x for x in claim.tags + claim.depends_on):
        raise ContractError("tags/dependency ids must be strings")
    if claim.status not in REVIEWED:
        raise ContractError("a real support assessment is required, not an extraction label")
    if claim.read_scope not in READ_SCOPES:
        raise ContractError("snippet/unknown read scope is not support")
    for requirement in claim.required:
        if type(requirement) is not Requirement:
            raise ContractError("typed Requirement required; no string/id coercion")
        positive_int(requirement.version, "required version")
        if type(requirement.claim_id) is not str or not requirement.claim_id:
            raise ContractError("required context id must be a nonempty string")
        if requirement.material_id is not None and (
                type(requirement.material_id) is not str or not requirement.material_id):
            raise ContractError("required context material must be string or explicitly shared")
    usable = 0
    for receipt in claim.receipts:
        if type(receipt) is not Receipt or receipt.source_id not in state.sources:
            raise ContractError("typed receipt for a registered source required")
        if receipt.claim_digest != claim.semantic_digest() or not receipt.activity_id:
            raise ContractError("receipt must bind this exact claim and condition bundle")
        if receipt.read_scope != claim.read_scope or not receipt.spans:
            raise ContractError("read scope and support/context spans required")
        if not receipt_survives_notices(state, claim, receipt):
            continue
        if fresh:
            source = state.sources[receipt.source_id]
            if (source.content_revision != receipt.content_revision
                    or source.read_scope != receipt.read_scope
                    or any(dict(source.spans).get(k) != v for k, v in receipt.spans)):
                raise ContractError("source/context changed or full document was not read")
            if (receipt.parser_version, receipt.policy_version, receipt.taxonomy_version) != (
                    state.parser_version, state.policy_version, state.taxonomy_version):
                raise ContractError("assessment versions changed")
        usable += 1
    if usable == 0:
        raise ContractError("no surviving assessed support; model agreement adds none")


def validate_bundle(claims: dict[str, Claim]) -> None:
    for claim in claims.values():
        for requirement in claim.required:
            if type(requirement) is not Requirement:
                raise ContractError("typed Requirement required")
            positive_int(requirement.version, "required version")
            target = claims.get(requirement.claim_id)
            if target is None or target.version != requirement.version:
                raise ContractError("missing or mixed-version required context")
            if target.material_id != requirement.material_id:
                raise ContractError("required context material mismatch")
            if requirement.material_id is not None and claim.material_id != requirement.material_id:
                raise ContractError("condition from another material cannot be inherited")


def required_closure(claims: dict[str, Claim], root: str) -> list[str]:
    queue, visited = [root], set()
    while queue:
        cid = queue.pop()
        if cid in visited:
            continue
        visited.add(cid)
        queue.extend(r.claim_id for r in claims[cid].required)
    return sorted(visited)


def render_views(state: State, claims: dict[str, Claim], revision: int) -> dict[str, Any]:
    validate_bundle(claims)
    rows: dict[str, Any] = {}
    for cid, claim in sorted(claims.items()):
        bundle = required_closure(claims, cid)
        rows[cid] = {
            "snapshot_revision": revision,
            "claim_versions": {x: claims[x].version for x in bundle},
            "source_taxon": claim.source_taxon,
            "subject_taxon": claim.subject_taxon,
            "scope_relation": claim.scope_relation,
            "direct_taxon_binding": claim.scope_relation == "direct",
            "material_id": claim.material_id,
            "full_report_reviewed": claim.read_scope == "full_report",
            "read_scope": claim.read_scope,
            "text": "\n".join(f"{claims[x].text} [{claims[x].attribution}]" for x in bundle),
            "required_context_ids": sorted(x for x in bundle if x != cid),
            "tags": list(claim.tags),
            "support_receipts": [{"source_id": r.source_id,
                                  "content_revision": r.content_revision,
                                  "assessment_activity_id": r.activity_id,
                                  "parser_version": r.parser_version,
                                  "policy_version": r.policy_version,
                                  "taxonomy_version": r.taxonomy_version}
                                 for r in claim.receipts if receipt_survives_notices(state, claim, r)],
        }
    # The reference renders the same normalized receipt for each surface. Actual
    # UI/string adapters must preserve the bundle; this is not an app renderer.
    return {surface: deepcopy(rows) for surface in SURFACES}


def signature(state: State, claims: tuple[Claim, ...]) -> str:
    ids = {r.source_id for claim in claims for r in claim.receipts}
    return digest({
        "inputs": {sid: {"content": state.sources[sid].content_revision,
                          "spans": state.sources[sid].spans,
                          "read_scope": state.sources[sid].read_scope}
                   for sid in sorted(ids)},
        "notices": [asdict(n) for n in state.notices if ids.intersection(n.source_ids)],
        "versions": [state.parser_version, state.policy_version, state.taxonomy_version],
    })


def stage(state: State, claims: tuple[Claim, ...]) -> Draft:
    if not claims or len({c.id for c in claims}) != len(claims):
        raise ContractError("nonempty unique candidate claims required")
    for claim in claims:
        validate_claim(state, claim, fresh=True)
        expected = state.max_claim_revision.get(claim.id, 0) + 1
        if claim.version != expected:
            raise ContractError("claim revision must advance; never reuse a retired revision")
    return Draft(state.publication_revision, claims, signature(state, claims))


def publish(state: State, draft: Draft) -> State:
    if type(draft.base_publication_revision) is not int or draft.base_publication_revision < 0:
        raise ContractError("publication revision must be an integer; no coercion")
    if draft.stage != "staging":
        raise ContractError("publication requires staging")
    if draft.base_publication_revision != state.publication_revision:
        raise ContractError("stale publication draft")
    if draft.input_signature != signature(state, draft.claims):
        raise ContractError("source/context/assessment input changed during staging")
    # Revalidation is intentional: a caller must not mutate/replace a draft's claims.
    stage(state, draft.claims)
    claims = current_claims(state)
    claims.update({c.id: c for c in draft.claims})
    validate_bundle(claims)
    revision = state.publication_revision + 1
    views = render_views(state, claims, revision)  # All possible failures before commit.
    out = deepcopy(state)
    for claim in draft.claims:
        out.claim_history[(claim.id, claim.version)] = claim
        out.max_claim_revision[claim.id] = claim.version
        out.current[claim.id] = claim.version
    out.views = views
    out.publication_revision = revision
    out.events.append({"kind": "publish", "revision": revision,
                       "claims": sorted(c.id for c in draft.claims),
                       "stage_path": ["raw", "staging", "production"]})
    return out


def withdraw_invalid_current(state: State) -> State:
    """Remove only unsupported claims plus their indispensable context dependents."""
    claims = current_claims(state)
    for cid, claim in list(claims.items()):
        try:
            validate_claim(state, claim, fresh=False)
        except ContractError:
            del claims[cid]
    changed = True
    while changed:
        changed = False
        for cid, claim in list(claims.items()):
            if any(r.claim_id not in claims or claims[r.claim_id].version != r.version
                   for r in claim.required):
                del claims[cid]
                changed = True
    # Surviving independent support may keep the assertion but current citations
    # must still stop presenting the withdrawn original/copies as active support.
    if (set(claims) == set(state.current)
            and render_views(state, claims, state.publication_revision) == state.views):
        return state
    out = deepcopy(state)
    dropped = sorted(set(out.current) - set(claims))
    out.current = {cid: c.version for cid, c in claims.items()}
    out.publication_revision += 1
    out.views = render_views(out, claims, out.publication_revision)
    out.events.append({"kind": "withdraw_current", "claims": dropped,
                       "revision": out.publication_revision,
                       "old_versions_retained_in_history": True})
    return out


def source_event(state: State, source_id: str, *, sequence: int, kind: str,
                 checked_at: str, **data: Any) -> tuple[State, dict[str, Any]]:
    positive_int(sequence, "source event sequence")
    if type(checked_at) is not str or not checked_at:
        raise ContractError("event check timestamp required")
    source = state.sources[source_id]
    is_notice = kind in {"correction", "withdrawal"}
    if kind not in {"body", "unavailable", "not_modified", "correction", "withdrawal"}:
        raise ContractError("unknown source event")
    if data.get("representation", source.representation) != source.representation:
        raise ContractError("a validator/event belongs to one source representation")
    # Transport freshness must never discard an independently assessed notice.
    # A slow assessment of request 19 can arrive after request 20's HTTP result.
    if not is_notice and sequence <= source.sequence:
        return state, {"status": "ignored_stale_or_duplicate", "recheck": []}
    out = deepcopy(state)
    recheck: list[str] = []
    # Notice delivery neither rolls back nor advances the transport metadata.
    replacement = source if is_notice else replace(source, sequence=sequence, last_checked_at=checked_at)
    if kind == "unavailable":
        replacement = replace(replacement, availability="unavailable")
    elif kind == "not_modified":
        if source.content_revision is None:
            raise ContractError("304 without a cached representation")
        replacement = replace(replacement, availability="available")
    elif kind == "body":
        spans = tuple(sorted(data["spans"].items()))
        read_scope = data["read_scope"]
        if read_scope not in READ_SCOPES | {"snippet"}:
            raise ContractError("unknown read scope")
        replacement = replace(replacement, availability="available", spans=spans,
                              content_revision=data["content_revision"],
                              raw_hash=data["raw_hash"], read_scope=read_scope,
                              last_body_retrieved_at=checked_at)
        if (source.content_revision, source.spans, source.read_scope) != (
                replacement.content_revision, replacement.spans, replacement.read_scope):
            recheck = affected_claims(state, source_ids=(source_id,))
    elif kind in {"correction", "withdrawal"}:
        if not all(type(data.get(key)) is str and data[key]
                   for key in ("notice_id", "assessment_activity_id")):
            raise ContractError("positive assessed correction/withdrawal receipt required")
        ids = tuple(data.get("claim_ids", ()))
        if not all(type(cid) is str and cid for cid in ids):
            raise ContractError("affected claim ids must be nonempty strings")
        if kind == "correction" and not ids:
            raise ContractError("correction must name its affected claims")
        if kind == "withdrawal" and ids:
            raise ContractError("source withdrawal covers its lineage; use correction for named claims")
        ids = tuple(sorted(set(ids)))
        family = source_family(state, source_id)
        notice = Notice(data["notice_id"], family, kind, ids,
                        data["assessment_activity_id"], source.verified_lineage)
        existing = next((n for n in state.notices if n.id == notice.id), None)
        if existing is not None:
            if notice_identity(existing) != notice_identity(notice):
                raise ContractError("notice id already exists with different assessed meaning")
            return state, {"status": "ignored_duplicate_notice", "recheck": [],
                           "event_axis": "semantic_notice", "transport_metadata_changed": False}
        out.notices.append(notice)
        recheck = affected_claims(state, source_ids=family if kind == "withdrawal" else (),
                                 claim_ids=ids)
    else:
        raise ContractError("unknown source event")
    out.sources[source_id] = replacement
    if kind in {"correction", "withdrawal"}:
        out = withdraw_invalid_current(out)
    axis = "semantic_notice" if is_notice else "transport"
    out.events.append({"kind": kind, "source": source_id, "sequence": sequence,
                       "event_axis": axis, "received_at": checked_at, "recheck": recheck})
    return out, {"status": "recorded", "recheck": recheck, "event_axis": axis,
                 "transport_metadata_changed": not is_notice}


def assessment_versions(state: State, *, parser: str | None = None,
                        policy: str | None = None, taxonomy: str | None = None,
                        taxonomy_subjects: tuple[str, ...] | None = None) -> tuple[State, dict[str, Any]]:
    out = deepcopy(state)
    changed = False
    for attr, new in (("parser_version", parser), ("policy_version", policy),
                      ("taxonomy_version", taxonomy)):
        if new is not None and getattr(out, attr) != new:
            setattr(out, attr, new)
            changed = True
    # Existing historical/scoped knowledge remains. Newly published claims need
    # actual assessments under changed versions. No picture is re-identified here.
    affected = sorted(state.current) if changed else []
    if changed and taxonomy_subjects is not None and parser is None and policy is None:
        seeds = tuple(c.id for c in current_claims(state).values()
                      if c.subject_taxon in taxonomy_subjects or c.source_taxon in taxonomy_subjects)
        affected = affected_claims(state, claim_ids=seeds)
    return out, {"recheck": affected,
                 "reuse_cached_body": True, "image_api_calls": 0}


def render_subset(state: State, root: str, supplied_claim_ids: tuple[str, ...]) -> dict[str, Any]:
    """Adapter guard: a short card may not silently omit a required condition."""
    claims = current_claims(state)
    needed = set(required_closure(claims, root))
    if not needed.issubset(supplied_claim_ids):
        raise ContractError("rendering dropped a required context claim")
    return deepcopy(state.views["card"][root])


def next_work(state: State, source_id: str, *, authorized_paid_text_calls: int = 0) -> dict[str, Any]:
    source = state.sources[source_id]
    if source.content_revision is not None and source.read_scope in READ_SCOPES:
        return {"action": "assess_cached_body", "paid_calls": 0, "expert_gate": False}
    return {"action": "fetch_original_body_with_existing_authorized_facility",
            "paid_calls": 0, "expert_gate": False,
            "pending_external_execution": True,
            "budget_available": authorized_paid_text_calls > 0}
