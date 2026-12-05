# Fishing Project — current state

Last reconciled (UTC): **2026-12-05 — #619 production/field acceptance complete, #620 reconciliation merged, #618 closed.** [Receipt](https://github.com/ginosega/fishing/issues/618).

Source baseline: production software default `main`, [#619](https://github.com/ginosega/fishing/pull/619) merge `393eb183969a45b3f1548940a047cf9047e02517`; governance `governance/project-ops` via default-main router. Historical draft #567 is not production authority.

## Environments

| Environment | Source | CI | Private hosted | Public hosted | Field acceptance | Observed at / evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Governance | Operating Model v2 adopted; canonical branch above | Independent required `governance-docs` and `fishing-merge-ready`, strict up-to-date; #620 [governance](https://github.com/ginosega/fishing/actions/runs/47563127891) and [merge-ready](https://github.com/ginosega/fishing/actions/runs/47563127906) PASS; three merged blobs match | not applicable | Static router/prompt; no app deployment | P4/P5 owner-accepted | 2026-12-05 [#620](https://github.com/ginosega/fishing/pull/620) · [P5](P5_CANONICAL_BRANCH_IMPLEMENTATION_2026-11-01.md) · [ruleset](https://github.com/ginosega/fishing/rules/26335925) |
| Public Fishing Companion V3 | #619; four merged blobs match tested head `48424c90c2d9365156da55dfbaea82d21968c200` | [Fast](https://github.com/ginosega/fishing/actions/runs/47558695818) and [full](https://github.com/ginosega/fishing/actions/runs/47561048543) PASS; DOMPurify 3.5.1 audit zero vulnerabilities | No separate private environment; owner-reported Worker `72730435-f570-48b7-9e3e-0636feccfb9b` 100% | [Production](https://fishing.ginosega.workers.dev/fishing/) owner-reported release `88739616458e7ea5bef52a262024f20c`; source/manifest identity PASS, no pending media; fresh independent hosted access unknown | Owner Windows 10/10, Android 8/8, test removal PASS; earlier #615/#611 acceptance retained | 2026-12-05 19:52 UTC [#618 receipts](https://github.com/ginosega/fishing/issues/618) |
| Historical D5/D6 and private V3; public V2 | Superseded, not current authority | Historical CI only | Private V3 retired Nov 26 | V2 unpublished Nov 26 | Historical scope only | 2026-11-26 [historical environment rows](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/CURRENT_STATE.md#L14-L20) |

## Active workstreams

**FISH-OPS-V2 — ADOPTED.** P0–P5, normal/emergency recovery, protected governance CI complete. Routine protected upkeep only. [P5](P5_CANONICAL_BRANCH_IMPLEMENTATION_2026-11-01.md) · [negative #296](https://github.com/ginosega/fishing/pull/296) · [hardening #297](https://github.com/ginosega/fishing/pull/297).

**FISH-OPS-V2-SEMANTIC-AUDIT — ONGOING.** Required checkpoint review per [SOP](SEMANTIC_AUDIT_SOP.md). Weekly backstop not found Nov 26; availability unverified; do not rely on or recreate without approval. Stage A drift corrected by [#397](https://github.com/ginosega/fishing/pull/397).

**FISH-TODO-118 — CLOSED / PASS; production maintenance.** Direct D1/R2 content authority, owner-only revision-safe Save, anonymous published content and explicit verified offline preparation. [Scope/acceptance ledger](FISH-TODO-118_CONSOLIDATION_SCOPE.md) · [#377 closeout](https://github.com/ginosega/fishing/issues/377#issuecomment-7204969150). No per-edit GitHub publisher, offline publishing queue, V2 reuse or cleanup code. Preserve drafts, block conflicting revisions. Production accepted; obsolete infrastructure/integration retirement, App configuration (General screenshot verified, Metadata-only owner-reported), exact-approved three-device cleanup complete; no new teardown/migration authorization. [App/cleanup approval](https://github.com/ginosega/fishing/issues/377#issuecomment-7203806459) · [final receipt](https://github.com/ginosega/fishing/issues/377#issuecomment-7204705675).

**Maintenance:** [#593 Dec 1 backup/audit](https://github.com/ginosega/fishing/issues/593#issuecomment-7329748969) PASS (dated: 199 records, 320 verified originals, zero orphans/errors after 20 approved deletions). Manual-only since Dec 2; scheduler investigation ended unresolved, no monitor/keepalive; [ARC-013](decisions/topics/architecture.md). [#605](https://github.com/ginosega/fishing/issues/605) image/viewer accepted online/offline, tiling deferred, cleanup 5/5. [#614](https://github.com/ginosega/fishing/issues/614) two KB Locations deleted, four incoming links corrected; owner D1 123 Gear/60 KB/14 Catch, 324 registered/318 referenced originals unchanged, 11/11 field and 3/3 cleanup PASS Dec 3; six unlinked originals outside scope. #618/#619 19/19 owner PASS, two local checkouts removed; no migration, orphan cleanup, backup or site-data reset. [Work queue](WORK_QUEUE.md) for next actions.

### Historical evidence (on demand; not current instructions)

- D5 private Save, Stage A, D6 source-only, A01.4 private and retired V2: [dated environment evidence](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/CURRENT_STATE.md#L14-L20).
- O01 source-only: [receipt](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/CURRENT_STATE.md#L5-L7); later O02/O03/L01 private acceptance supersedes deployment status.
- D5 warning spacing, historical IndexedDB vs current D01 revision-aware draft acceptance, superseded WP2 reader/publisher: [specific receipts](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/CURRENT_STATE.md#L34-L38). Preserve D01 protections; no stored media bytes.
- Resource/device cleanup and gates: [closeout detail](https://github.com/ginosega/fishing/blob/1f091332fcbd71b95734ad1bdf8b2ecd7fa488e3/project-ops/v2/CURRENT_STATE.md#L28-L40). Dated counts are not current inventory.

**Evidence boundary:** Source, exact CI, provider deployment, public hosted bytes and owner field PASS distinct. Fresh version/provider proof and applicable approval for consequential actions; preserve drafts/receipts, reconcile unknown outcomes before retry.
