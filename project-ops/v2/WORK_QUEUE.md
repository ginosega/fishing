# Fishing Project — active work queue

**Authority:** `governance/project-ops`; default-main router/prompt static. [Rules](OPERATING_RULES.md) · [Current state](CURRENT_STATE.md).

## FISH-OPS-V2 — Operating Model v2 adoption

State: closed
Owner: project owner; assistant implementation
Next safe action: Protected in-place upkeep only; no reopening migration.
Prerequisites: P1 design/independence amendment; P2–P5.
Acceptance: Five bounded docs, static router/prompt, indexed accepted/rejected/deferred/superseded decisions, one authority; owner adoption.
Evidence: [P5 directive](P5_OWNER_DIRECTIVE_COMPLETE_GOVERNANCE_2026-11-01.md) · [P4](P4_RECOVERY_ACCEPTANCE_2026-11-01.md) · [#292](https://github.com/ginosega/fishing/pull/292).

## FISH-OPS-V2-VALIDATION — Required independent structural checks

State: closed
Owner: assistant implementer; owner configured protection
Next safe action: Maintain validator/fixtures via required CI; separate app safeguards.
Prerequisites: Required governance-docs and fishing-merge-ready, strict up-to-date protection.
Acceptance: Valid PR PASS; invalid link FAIL/merge blocked; all-document deletion and ancillary docs covered.
Evidence: [#284](https://github.com/ginosega/fishing/issues/284) · [ruleset](https://github.com/ginosega/fishing/rules/26335925) · [#296](https://github.com/ginosega/fishing/pull/296) · [#297](https://github.com/ginosega/fishing/pull/297).

## FISH-OPS-V2-RECOVERY — Bounded new-chat transfer

State: closed
Owner: assistant upkeep; owner accepted P4
Next safe action: Normal/emergency handoff uses exact unchanged fenced default-main prompt; verify router/refs.
Prerequisites: P4 field evidence and active router.
Acceptance: Both recovery paths PASS incl rejected alternatives and unknown provider/publishing operations.
Evidence: [P4](P4_RECOVERY_ACCEPTANCE_2026-11-01.md) · [prompt](https://github.com/ginosega/fishing/blob/main/NEW_CHAT_PROMPT.md).

## FISH-OPS-V2-SEMANTIC-AUDIT — Ongoing semantic reconciliation

State: in-progress
Owner: assistant; scheduled backstop unverified
Next safe action: Review material decisions, milestones, release/field acceptance and substantial transfers; correct drift by protected PR. Weekly task not found Nov 26; do not rely on or recreate without approval.
Prerequisites: [SOP](SEMANTIC_AUDIT_SOP.md), connected GitHub, credible evidence.
Acceptance: Dated review distinguishing source/CI/provider/owner/supersession and unknowns; inaccessible evidence is not PASS.
Evidence: [Validator](VALIDATION_RUNBOOK.md) · Dec 8 [#622](https://github.com/ginosega/fishing/issues/622) exact-head CI/merged tree, owner deployment, native D1 export, field and cleanup receipts; bounded audit reconciles current state, queue and CNT-010. Independent provider access and weekly backstop unknown.

## FISH-TODO-118 — Fishing Companion V3 continuation

State: closed
Owner: project owner / assistant implementer
Prerequisites: Approved requirements/design, routed governance, separate migration/provider/cutover approvals.
Acceptance: [ADR-0011](decisions/records/ADR-0011.md) and [ADR-0012](decisions/records/ADR-0012.md): approved Gear/KB/Catch UX, anonymous D1 records+Markdown/referenced R2 originals, explicit verified offline preparation (SEC-001), owner-only unified revision-safe Save, safe drafts, integrity, Edge/Android acceptance, separate cutover. [Full stable-ID scope/acceptance ledger](FISH-TODO-118_CONSOLIDATION_SCOPE.md). A01 production, infrastructure/integration retirement, App configuration, maintenance, exact-approved local cleanup complete. No V2 reuse/cleanup code; preserve data/drafts. M03 per-image Notes opt-in accepted; blanket conversion deferred (REL-007). No generic publisher/watchdog or speculative restarts.
Next safe action: Production maintenance only; #619/#618 closed; #622/#623 accepted. Manual-only complete backup/audit about monthly when content changes/as needed; audit-only for orphan review. No concurrent editing/cleanup, auto deletion, missed-run monitor, keepalive or escalation. Exact deletion separately approved; preserve recovery evidence. [Guide](https://github.com/ginosega/fishing/blob/main/backups/README.md) · [cleanup prompt](https://github.com/ginosega/fishing/blob/main/backups/ORPHAN_CLEANUP_PROMPT.md).
Evidence: [#377](https://github.com/ginosega/fishing/issues/377) · [production acceptance](https://github.com/ginosega/fishing/issues/377#issuecomment-7184493713) · [device receipt](https://github.com/ginosega/fishing/issues/377#issuecomment-7204705675) · [manual-only #603](https://github.com/ginosega/fishing/pull/603) · [Dec 1 audit](https://github.com/ginosega/fishing/issues/593#issuecomment-7329748969).

### Historical checkpoints (closed; retrieve only needed evidence)

- A01.4 private PASS, A01.5 production PASS (23 PASS, two owner-waived Android cases), R01 exact 18-orphan removal, O01 source-only, O02 private PASS, D01 revision-aware drafts PASS: [receipts](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/WORK_QUEUE.md#L49-L59). R01 retention exception exact-set only; no automated GC. D01 conflict blocking, offline Save denial, Restore/Discard retained.
- Standalone cleanup/scope: [dispositions](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/WORK_QUEUE.md#L61-L63). No offline publishing queue.
- WP0 accepted 66-ID matrix/integration manifest; WP1 source-only; WP2 historical read-only OAuth/source. [WP0/WP1 records](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/WORK_QUEUE.md#L65-L67) · [WP2 ledger](FISH118_WP2_EXIT_EVIDENCE.md). WP3 H2/H3 and WP4 GitHub publisher/scheduler/watchdog STOPPED by owner pivot; not prerequisites. [Supersession/final gates](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/WORK_QUEUE.md#L69-L75). Historical automatic maintenance superseded by ARC-013.

## V3 maintenance — image thumbnails, upload limits and Picture Viewer (#605)

State: closed
Owner: project owner / assistant implementer
Next safe action: None; owner may review/replace image candidates; preserve originals. Tiling only if real responsiveness inadequate. Backup/orphan cleanup separately authorized.
Prerequisites: #607–611 releases and online/offline tests.
Acceptance: On-demand thumbnails, no persisted derivatives; viewer full originals. Static JPEG/PNG/WebP ≤12,000 px/axis and ≤100 MP; 10 MiB unchanged, animated/GIF old limits. Anchored cursor/pinch, fixed-reference nominal 10× with native-scale floor, resize/pan/native-drag correction. Real 12,000×8,223 WebP accepted; qualitative performance, no tiling. Cleanup 5/5. Offline update reuses verified bytes/prunes retired generations.
Evidence: [#605](https://github.com/ginosega/fishing/issues/605) · [REL-010](decisions/topics/offline-reliability.md) · [UX-011](decisions/topics/editor-ux.md) · [exact thumbnail specs and acceptance](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/WORK_QUEUE.md#L79-L84).

## V3 maintenance — retire two KB locations (#614)

State: closed
Owner: project owner / assistant implementer
Next safe action: None; no additional deployment, orphan cleanup or backup authorized.
Prerequisites: Approved #615, incoming links resolved, verified recovery export.
Acceptance: Exact two-row D1 deletion, graph PASS; no other changes/R2 deletion; six preexisting unlinked originals outside scope. Owner field 11/11, cleanup 3/3 Dec 3.
Evidence: [#614](https://github.com/ginosega/fishing/issues/614) · [#615](https://github.com/ginosega/fishing/pull/615) · [CNT-010](decisions/topics/content-and-gear.md).

## V3 maintenance — retire three KB rig guides (#622)

State: closed
Owner: project owner / assistant implementer
Next safe action: None; no additional deployment, orphan cleanup or backup authorized. Notes search discussed, not approved as work.
Prerequisites: Approved #623, incoming Markdown links resolved, verified recovery export and exclusive access.
Acceptance: Exact three-row deletion (Flasher Rig, Inline Trolling Rig, Sliding Dropper Rig), zero remaining broken links, zero target media associations, all five postflight table digests match simulation, image graph unchanged. Two additional original IDs optional; minimum KB 56, actual 58. No R2 deletion; 14 existing unreferenced originals outside scope. Owner field 12/12 and temporary folders 4/4 removed Dec 8 UTC. Interactive deployment guard error reconciled as untracked Wrangler cache only; no tracked changes, no repeat deployment; consequential PowerShell blocks run as single script blocks.
Evidence: [#622](https://github.com/ginosega/fishing/issues/622) · [#623](https://github.com/ginosega/fishing/pull/623) · [CNT-010](decisions/topics/content-and-gear.md).

[Historical governance receipts](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/WORK_QUEUE.md#L5-L39) (not current instructions).

## Independent fishing equipment and editorial backlog

Open, closed and explicitly deleted personal tasks: [index](FISHING_BACKLOG_INDEX.md). Do not absorb into V3 milestones or reopen silently.
