# F05 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Domain acceptance recorded below. Dependencies require verification. Include mapped tests with each change.

## F05-T01 — Create versioned fictional input data, validation and independent copies

- State — ACCEPTED
- Depends on — F01-T02
- Review — M1, M2
- Completion — all linked criteria pass and evidence is recorded.

## F05-T02 — Verify scenario outcomes, edits and restoration through the shared domain

- State — ACCEPTED
- Depends on — F05-T01, F02-T04
- Review — M1, M2 and F02 decisions
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f05.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F05-R01 | F05-R01-AC01 | F05-T01 | F05-TC01 | See F05-T01 below |
| F05-R01 | F05-R01-AC02 | F05-T01 | F05-TC02 | See F05-T01 below |
| F05-R02 | F05-R02-AC01 | F05-T01 | F05-TC03 | See F05-T01 below |
| F05-R03 | F05-R03-AC01 | F05-T02 | F05-TC04 | See F05-T02 below |
| F05-R03 | F05-R03-AC02 | F05-T02 | F05-TC05 | See F05-T02 below |
| F05-R03 | F05-R03-AC03 | F05-T02 | F05-TC06 | See F05-T02 below |

## Checkpoint — 2026-12-13 (UTC−05:00)

Implementation approved. See domain acceptance below.

- **F05-T01** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f05.py` → 3 passed. TC01–03 verified every row, stable offsets, validation, independent copies and reset. F05-T02 awaits F02-T04.

- **F05-T02** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f05.py` → 6 passed. TC04–06 matched Carlos (425 minutes, tai chi 20, then 415 with no duration after changes), Elena (225, rest then discomfort hold) and Luis (70, gap 8 days, then insufficient after deletion). Reset restored the baseline. Next: F02-T05.

### Final review gate

The [locked regression](../README.md) passed for the domain scope.

**PO acceptance — 2026-12-13.** Following favourable independent review of the published domain and E1 correction at `b8a2cea`, the PO accepted all IMP-01 tasks above within their verified pure-domain scope only. The recorded warnings and limitations remain.

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Backend tasks accepted locally on 2026-12-14. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F05-T03 — Serve and replay bounded fictional scenarios

- State — ACCEPTED
- Depends on — F03-T04, F05-T02
- Scope — IMP-02.5. Complete when each linked local case passes and evidence is recorded.

## F05-T04 — Exercise isolation, reset and public limits

- State — ACCEPTED
- Depends on — F05-T03
- Scope — IMP-02.5. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Target path from backend on Python 3.13 with external network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f05.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F05-R04 | F05-R04-AC01 | F05-T03 | F05-TC07 | IMP-02.5 local evidence below |
| F05-R05 | F05-R05-AC01 | F05-T04 | F05-TC08 | IMP-02.5 local evidence below |
| F05-R05 | F05-R05-AC02 | F05-T04 | F05-TC09 | IMP-02.5 local evidence below |

### IMP-02.1 checkpoint — 2026-12-13 (UTC−05:00)

Specification only. No application, storage or live verification performed. See index for document checks. B1–B5 approved. Proceed after the baseline commit.

### IMP-02.5 local verification · 2026-12-13

On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f05.py`. 7 passed. Based on db5c4f4. All three fixtures, anchored replay, edits, explicit answers, alarm closure, reactivation, reset, independent process, zero personal calls and 32/33 action boundary passed. Same two deprecations. Next F00-T03.

### Final backend checkpoint · 2026-12-13

VERIFIED locally in IMP-02.6 on develop. The final `uv run --locked --offline --python 3.13 pytest -q` from backend passed all 97 tests, including every linked local case above. See the [index](../README.md) for group revisions, combined command results, parity and limitations. Live validation remains deferred. No local blockers. See acceptance below.

### IMP-02 acceptance · 2026-12-14 COT

**ACCEPTED by the PO for the locally verified scope at `16ecb2a`.** Independent review covered the published services, storage adapters, wire models, OpenAPI and regression tests. The recorded 97 passes, two existing deprecations, installation warning and local simulation limits stand. No new backend execution. Real JWT and Gateway enforcement, IAM, DynamoDB integration and concurrency, CORS, throttling, ARM64 packaging and deployment remain unverified. This decision excludes production and frontend acceptance.

## IMP-03.1 — Frontend tasks

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Cases](design.md) · [Commands and evidence protocol](../browser-verification.md) · [Integration and ownership](../ui-integration.md)

Use the locked build, live preview and real backend in the linked protocol. Targeted selector commands below run from repository root after tooling exists. Include the isolated contract suite from UI-B. Early checks can use isolated components. Dependencies refer to available implemented interfaces with passing checks for that stage. Keep incomplete cases open and repeat all integrated assertions at UI-E before marking a task VERIFIED. PO acceptance pending for each task.

## F05-T05 — Connect the fictional selector and persistent demo labels to selection intents

- State — ACCEPTED
- Depends on — F00-T05, F05-T04
- Scope — UI-A. ScenarioSelector, DemoTag and route handoff. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F05-TC10"` with the mapped scenarios and visual checks.

## F05-T06 — Derive wire types and validate demo requests, responses and civil dates

- State — ACCEPTED
- Depends on — F00-T04, F05-T04
- Scope — UI-B. api/, date helpers, contract scripts, typed component props, local proxy and isolated tests. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F05-TC11|F05-TC12|F05-TC13"` with the mapped scenarios and visual checks.

## F05-T07 — Serialize replay intents and guard against late responses and duplicate submissions

- State — ACCEPTED
- Depends on — F05-T06
- Scope — UI-B. useDemoSession, pending candidate, cancellation, retry, safe error and limit paths. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F05-TC14|F05-TC15|F05-TC16"` with the mapped scenarios and visual checks.

## F05-T08 — Wire instance isolation, explicit resume, reset and exit

- State — ACCEPTED
- Depends on — F05-T05, F05-T07
- Scope — UI-B. app session ownership, storage and lock adapters, welcome preview and scenario selection integration. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F05-TC17|F05-TC18|F05-TC19"` with the mapped scenarios and visual checks.

### Frontend trace and evidence

| Requirement | Criterion | Task | Test | Evidence |
|---|---|---|---|---|
| F05-R06 | F05-R06-AC01 | F05-T05 | F05-TC10 | UI-E evidence below |
| F05-R07 | F05-R07-AC01 | F05-T06 | F05-TC11 | UI-E evidence below |
| F05-R07 | F05-R07-AC02 | F05-T06 | F05-TC12 | UI-E evidence below |
| F05-R07 | F05-R07-AC03 | F05-T06 | F05-TC13 | UI-E evidence below |
| F05-R08 | F05-R08-AC01 | F05-T07 | F05-TC14 | UI-E evidence below |
| F05-R08 | F05-R08-AC02 | F05-T07 | F05-TC15 | UI-E evidence below |
| F05-R08 | F05-R08-AC03 | F05-T07 | F05-TC16 | UI-E evidence below |
| F05-R09 | F05-R09-AC01 | F05-T08 | F05-TC17 | UI-E evidence below |
| F05-R09 | F05-R09-AC02 | F05-T08 | F05-TC18 | UI-E evidence below |
| F05-R09 | F05-R09-AC03 | F05-T08 | F05-TC19 | UI-E evidence below |

### IMP-03.1 checkpoint · 2026-12-14 COT

Drafted F05-R06, F05-R07, F05-R08, F05-R09 and mapped 10 criteria to cases and pending tasks. [Index](../README.md) records document checks and approved decisions. No implementation, browser, accessibility or visual results yet. PO approved the group subject to U1–U5. First feature task after prerequisites is F05-T05.

### UI-A · 2026-12-14 COT · IMPLEMENTED

Based on f5430af. npm rejected TypeScript 6 with openapi-typescript 7.13.0. Installed compatible 5.9.3 without overriding peers. npm warns lucide-vue-next 1.0.0 is deprecated. Fontsource Variable Manrope 5.3.2 and DM Sans 5.3.1 Latin WOFF2 packages checked against npm SHA-512, OFL notices included. From root, npm --prefix frontend run typecheck and npm --prefix frontend run build passed. The managed preview hung on shutdown after two successful tests and was interrupted. Separate preview with npm --prefix tests/e2e run test:browser -- --grep F00-TC11 passed 2 tests at 320 and 1024 with mouse, Enter and touch. Keep integrated checks open through UI-E. Next F05-T06.

### UI-B · 2026-12-14 COT · IMPLEMENTED

Based on bd926e1. npm --prefix frontend run api:types, api:check, typecheck and build passed. npm --prefix tests/e2e run test:contract initially needed a Node JSON import attribute, then failed one personal example version in the demo fixture. Fixed fixture to use zero for the empty log. Rerun 3 passed. npm --prefix tests/e2e run test:browser -- --grep F05-TC10 passed with live loopback API, anchored reload and exit. F05-T07–08 overlapped the F03-T05 assignment. Continue integration in UI-C.

### UI-ABCDE · 2026-12-14 COT · VERIFIED

UI-E evidence for this ledger is in the [case review, exact commands, reruns, visual log and limitations](../ui-evidence.md). On develop based on db95cce, Windows and Chromium 160, locked installs, type regeneration, typecheck and build passed. Contract 5/5, integrated browser 50/50 and unchanged locked backend 97/97, all exit 0 with no skips. Reviewed 148 integrated images under .scratch/ui-lead/db95cce-ui-e/. No critical UI blocker remains. Native duplication, actual zoom, readers, devices and guaranteed cache restoration remain unverified. Next action is PO review. Acceptance pending.

### IMP-03 · PO acceptance · 2026-12-14 COT

The PO accepted the work on F05-T05, F05-T06, F05-T07, F05-T08 in the public frontend and functional demo at 289b1e6 after favorable independent source review and visual review of shared screenshots. The PO reported testing a physical phone and tablet in portrait and landscape over the local network. Plain HTTP there produced a memory-only demo with no reload recovery. Verify recovery separately over deployed HTTPS. No further visual changes requested.

This supplements the [original local evidence](../ui-evidence.md) without another automated run. The 97 backend and 55 frontend checks and previously recorded limits stand. Native duplication, real zoom, assistive readers and guaranteed browser cache restoration remain unverified. Personal flows and cloud acceptance are separate. Next step is the approved operational baseline and personal specification draft.

# IMP-04.1 · Personal integration tasks

Implementation gate — PO approved f0be9fd for local implementation only on 2026-12-14. The approved A1–A5 and I1–I6 decisions do not authorize changes to resources or runtime code. [Requirements](requirements.md) · [Case definitions](design.md) · [Commit order](../personal-integration.md) · [Verification](../personal-verification.md)

Local tests below use the proposed harness and the linked protocol. Run each grep against the applicable contract and browser suites. Record the matching IDs and exercise every case. A filter with no matching tests provides no evidence. Repeat provider-dependent checks under F00-T17.

## F05-T09 — Separate owners and introduce shared presentation inputs

- State — VERIFIED
- Depends on — F00-T14, F05-T08
- Scope — AUTH-D · F05-R10. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F05-TC20|F05-TC21"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

### Personal trace and execution history

| Requirement | Criterion | Task | Test | Planned environment | Evidence |
| --- | --- | --- | --- | --- | --- |
| F05-R10 | F05-R10-AC01 | F05-T09 | F05-TC20 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F05-R10 | F05-R10-AC02 | F05-T09 | F05-TC21 | Local + live | [Local pass](../personal-evidence.md) · live pending |

### IMP-04.1 checkpoint · 2026-12-14 COT

Drafted F05-R10 with 2 mapped criteria and cases. All new tasks pending. [Index](../README.md) records specification checks and the approval gate. No application or cloud tests run for this draft. Next action is PO review. After approval and authorization start F05-T09 only when its prerequisites are met.

### IMP-04.2 · Local implementation authorization · 2026-12-14 COT

PO approved f0be9fd after favorable independent review. Resume verified develop and origin/develop at that revision, clean worktree, 37 accepted and 16 pending tasks. AUTH-A through AUTH-E local work only. Password minimum 12 characters without composition rules, preserve B3.3 including F02-TC40. No cloud operations or production bypass. F00-T17 remains pending separate authorization. First action F00-T08.

### IMP-04.2 · 2026-12-14 COT · F05-T09 · IMPLEMENTED

Integrated personal routes, profile, dashboard, full history, records and safety actions. Typecheck, build (2.55s) and all 13 current contract tests passed (18.0s). Next F00-T16 including interaction and safety fault injection. Live gate remains pending.

### IMP-04.2 · 2026-12-14 COT · F05-T09 · IN_PROGRESS

Visual inspection · reserve the demo badge for demo routes when personal entry is configured.

### IMP-04.2 · 2026-12-14 COT · F05-T09 · IMPLEMENTED

Personal preview isolated from the production build. Baseline comparison and 22 contracts passed. Awaiting the final unfiltered browser run and screenshot review.

### IMP-04.2 · 2026-12-14 COT · F05-T09 · VERIFIED

AUTH-E local evidence · [Commands, cases, corrections and visual inspection](../personal-evidence.md). Tested ec6e2c2 on develop. Backend 97/97, contracts 22/22, browser 65/65. No skips. Live checks F00-T17 and PO acceptance remain pending.
