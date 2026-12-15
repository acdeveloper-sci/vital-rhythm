# F02 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Domain acceptance recorded below. Dependencies require verification. Include mapped tests with each change.

## F02-T01 — Define a validated immutable parameter set and evaluation context

- State — ACCEPTED
- Depends on — F03-T02
- Review — E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T02 — Implement safety, check-in and evidence gates

- State — ACCEPTED
- Depends on — F02-T01
- Review — E1–E3
- Completion — all linked criteria pass and evidence is recorded.

## F02-T03 — Implement eligibility, scoring, selection and duration

- State — ACCEPTED
- Depends on — F02-T02
- Review — E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T04 — Assemble explanations and deterministic results

- State — ACCEPTED
- Depends on — F02-T03
- Review — E2, E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T05 — Run longitudinal and sensitivity experiments and report results

- State — ACCEPTED
- Depends on — F02-T04, F05-T02
- Review — Experiment protocol
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f02.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F02-R01 | F02-R01-AC01 | F02-T01 | F02-TC01 | See F02-T01 below |
| F02-R01 | F02-R01-AC02 | F02-T01 | F02-TC02 | See F02-T01 below |
| F02-R02 | F02-R02-AC01 | F02-T02 | F02-TC03 | See F02-T02 below |
| F02-R02 | F02-R02-AC02 | F02-T02 | F02-TC04 | [Independent review correction](#independent-review-correction) |
| F02-R03 | F02-R03-AC01 | F02-T02 | F02-TC05 | See F02-T02 below |
| F02-R03 | F02-R03-AC02 | F02-T02 | F02-TC06 | See F02-T02 below |
| F02-R04 | F02-R04-AC01 | F02-T02 | F02-TC07 | See F02-T02 below |
| F02-R04 | F02-R04-AC02 | F02-T02 | F02-TC08 | See F02-T02 below |
| F02-R05 | F02-R05-AC01 | F02-T03 | F02-TC09 | See F02-T03 below |
| F02-R05 | F02-R05-AC02 | F02-T03 | F02-TC10 | See F02-T03 below |
| F02-R06 | F02-R06-AC01 | F02-T03 | F02-TC11 | See F02-T03 below |
| F02-R07 | F02-R07-AC01 | F02-T03 | F02-TC12 | See F02-T03 below |
| F02-R07 | F02-R07-AC02 | F02-T03 | F02-TC13 | See F02-T03 below |
| F02-R08 | F02-R08-AC01 | F02-T04 | F02-TC14 | See F02-T04 below |
| F02-R08 | F02-R08-AC02 | F02-T04 | F02-TC15 | See F02-T04 below |
| F02-R09 | F02-R09-AC01 | F02-T05 | F02-TC16 | See F02-T05 below |
| F02-R09 | F02-R09-AC02 | F02-T05 | F02-TC17 | See F02-T05 below |

## Checkpoint — 2026-12-13 (UTC−05:00)

Implementation approved. See domain acceptance below.

- **F02-T01** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 2 passed. TC01–02 checked all metadata, protected thresholds and invalid variants.

- **F02-T02** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 8 passed. TC03–08 passed, including E1 rollover, separate reports, revision invalidation, conflicts, holds and alarm precedence.

- **F02-T03** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 13 passed. TC09–13 checked exact scores, missing terms, tie keys and median references including half minutes.

- **F02-T04** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 16 passed. TC13–15 confirmed holds bypass ranking, 100 permutations, preference changes and corrections. All 33 current domain tests passed via .venv/Scripts/python.exe -m pytest -q tests/domain. Next: F05-T02.

- **F02-T05** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q -s tests/domain/test_f02.py` → 18 passed. TC16–17 passed. A sandbox write failure initially left 16 tests, so the incomplete run was discarded. A preview pipe later closed early. Repeated -k tc16 without truncating stdout (1 passed), then ran both locked suites. See results below.

### F02-TC16 — 30 targets per branch

Engine 1 and configuration 1. Run the command above with -k tc16 to print the daily traces. Reference dates 2026-12-31 through 2027-01-29. Use the [seed protocol](design.md) with the first day of the repeating pattern at D−13. For zero-based day i, continuing histories have 14+i observations. Frozen histories retain the same 14. No feedback from recommendations. Every replay matched.

| Branch | Decisions | Adjacent equal activity pairs | Longest run | Repeated block sizes |
|---|---|---:|---:|---|
| Balanced, continuing | 23 walk, 7 tai chi | 15 | 3 | 1, 4 |
| Balanced, frozen | 6 walk, 1 calisthenics, 23 caution | 4 | 5 | 1 |
| Walk only, continuing | 30 walk | 29 | 30 | 1–7 |
| Walk only, frozen | 7 walk, 23 caution | 6 | 7 | 1, 2 |

Balanced continuation repeated walk (preference tie), walk (elapsed-days tie), walk (weighted winner), tai chi (weighted winner), ending with two walks. The preference and elapsed-day keys explain the recurring pattern under cyclic inputs. All references were 20 minutes. Walk-only continuation has just one eligible type, so longer repeated blocks are multiples of the same run. These patterns warrant review, without a diversity pass threshold.

Frozen balanced outputs were walk, calisthenics, then five walks. Durations were 20 through i=4, then absent. Frozen repetitive outputs were seven walks at 20. Both frozen branches returned caution without duration from i=7 through 29. The gap led for five days, followed by 18 insufficient-history decisions retaining the gap flag.

### F02-TC17 — Paired sensitivity

Each row compares 120 identical snapshots after a single relative weight change and exact renormalization. A = walk without minutes to tai chi with 20. B = walk with 20 to calisthenics with 20. No other transitions occurred.

| Weight | −10% changes | +10% changes |
|---|---|---|
| Alternation | 1/120 (1 A) | 9/120 (9 B) |
| Diversity | 1/120 (1 A) | 9/120 (9 B) |
| Preference | 10/120 (1 A, 9 B) | 0/120 |
| Affinity | 9/120 (9 B) | 1/120 (1 A) |

40 changes across 960 paired comparisons. No gate changed. All nine configurations reproduced their decisions exactly. The separate safety panel crossed three discomfort levels with four response states and added one and two intense efforts and three alarm cases. Zero violations in 17 × 9 = 153 checks. This synthetic evaluation provides no clinical validation. No parameters were changed.

### Independent review correction

Independent review of `c52767a` was favourable except for E1. On 2026-12-13 the PO reopened F02-T02 because F02-TC04 missed changing replies across dates. Comparing all valid history caused false conflicts. The fix selects the latest valid date per mild report before checking for disagreement.

Windows x64, Python 3.13, from backend, 2026-12-13. Each run used `uv run --locked --offline --python 3.13 pytest -q` with the arguments below.

| Revision | Arguments | Evidence |
|---|---|---|
| c52767a with expanded F02-TC04 | `tests/domain/test_f02.py -k tc04 --tb=short` | 4 failed, 2 passed. Earlier answers incorrectly blocked resolution or reopening. |
| F02-T02 correction in this commit | `tests/domain/test_f02.py -k tc04 --tb=short` | 6 passed, including permutations, conflicting latest replies, rollover and invalid contexts or dates. |
| Same correction | `-s` | 44 passed with two existing warnings. Moderate, severe and alarm holds passed. TC16 and TC17 reproduced the tables above, with zero violations in 153 safety checks. |

F02-T02 verified after correction.

**PO acceptance — 2026-12-13.** Following favourable independent review of the published domain and E1 correction at `b8a2cea`, the PO accepted all IMP-01 tasks above within their verified pure-domain scope only. The recorded warnings and limitations remain.

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Backend tasks accepted locally on 2026-12-14. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F02-T06 — Deliver recommendations and bounded check-in writes

- State — ACCEPTED
- Depends on — F01-T04, F03-T03, F02-T04
- Scope — IMP-02.4. Complete when each linked local case passes and evidence is recorded.

## F02-T07 — Render Spanish explanations and precautions from domain decisions

- State — ACCEPTED
- Depends on — F02-T06
- Scope — IMP-02.4. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Target path from backend on Python 3.13 with external network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f02.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F02-R10 | F02-R10-AC01 | F02-T06 | F02-TC18 | IMP-02.4 local evidence below |
| F02-R10 | F02-R10-AC02 | F02-T06 | F02-TC19 | IMP-02.4 local evidence below |
| F02-R10 | F02-R10-AC03 | F02-T06 | F02-TC20 | IMP-02.4 local evidence below |
| F02-R11 | F02-R11-AC01 | F02-T07 | F02-TC21 | IMP-02.4 local evidence below |
| F02-R10 | F02-R10-AC04 | F02-T06 | F02-TC22 | IMP-02.4 local evidence below |
| F02-R10 | F02-R10-AC05 | F02-T06 | F02-TC23 | IMP-02.4 local evidence below |
| F02-R10 | F02-R10-AC06 | F02-T06 | F02-TC24 | IMP-02.4 local evidence below |

### IMP-02.1 checkpoint — 2026-12-13 (UTC−05:00)

Specification only. No application, storage or live verification performed. See index for document checks. B1–B5 approved. Proceed after the baseline commit.

### IMP-02.4 local verification · 2026-12-13

On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f03.py tests/application/test_f02.py`. 24 passed. Based on 11402bb. Initial 21 passed, 1 failed. Corrected the assertion to require the independent gap question after mild resolution. Added sparse two-future-date and independent gate cases. Verified snapshot drift and budgets, exact stub conditions, E1 retention, B3.3 races, rejection, uncertain outcome and retry, Spanish copy and paired suppression. Same two deprecations. Next F05-T03.

### Final backend checkpoint · 2026-12-13

VERIFIED locally in IMP-02.6 on develop. The final `uv run --locked --offline --python 3.13 pytest -q` from backend passed all 97 tests, including every linked local case above. See the [index](../README.md) for group revisions, combined command results, parity and limitations. Live validation remains deferred. No local blockers. See acceptance below.

### IMP-02 acceptance · 2026-12-14 COT

**ACCEPTED by the PO for the locally verified scope at `16ecb2a`.** Independent review covered the published services, storage adapters, wire models, OpenAPI and regression tests. The recorded 97 passes, two existing deprecations, installation warning and local simulation limits stand. No new backend execution. Real JWT and Gateway enforcement, IAM, DynamoDB integration and concurrency, CORS, throttling, ARM64 packaging and deployment remain unverified. This decision excludes production and frontend acceptance.

## IMP-03.1 — Frontend tasks

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Cases](design.md) · [Commands and evidence protocol](../browser-verification.md) · [Integration and ownership](../ui-integration.md)

Use the locked build, live preview and real backend in the linked protocol. Targeted selector commands below run from repository root after tooling exists. Include the isolated contract suite from UI-B. Early checks can use isolated components. Dependencies refer to available implemented interfaces with passing checks for that stage. Keep incomplete cases open and repeat all integrated assertions at UI-E before marking a task VERIFIED. PO acceptance pending for each task.

## F02-T08 — Render the exact decision in Inicio and Insights

- State — ACCEPTED
- Depends on — F01-T06, F02-T07
- Scope — UI-D. SuggestionPanel, InsightsView, supported reason labels and safety guard shared by both views. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F02-TC25|F02-TC26"` with the mapped scenarios and visual checks.

## F02-T09 — Bind discomfort replies, explicit replacement and gap clarification

- State — ACCEPTED
- Depends on — F02-T08
- Scope — UI-D. question components, row correction control and answer intents. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F02-TC27|F02-TC28|F02-TC29"` with the mapped scenarios and visual checks.

## F02-T10 — Integrate alarm reporting, closure, urgent notices and uncertain outcomes

- State — ACCEPTED
- Depends on — F02-T09
- Scope — UI-D. SafetyDialog, shared alert, guarded session recovery and cross-view regression. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F02-TC30|F02-TC31|F02-TC32|F02-TC33"` with the mapped scenarios and visual checks.

### Frontend trace and evidence

| Requirement | Criterion | Task | Test | Evidence |
|---|---|---|---|---|
| F02-R12 | F02-R12-AC01 | F02-T08 | F02-TC25 | UI-E evidence below |
| F02-R12 | F02-R12-AC02 | F02-T08 | F02-TC26 | UI-E evidence below |
| F02-R13 | F02-R13-AC01 | F02-T09 | F02-TC27 | UI-E evidence below |
| F02-R13 | F02-R13-AC02 | F02-T09 | F02-TC28 | UI-E evidence below |
| F02-R13 | F02-R13-AC03 | F02-T09 | F02-TC29 | UI-E evidence below |
| F02-R14 | F02-R14-AC01 | F02-T10 | F02-TC30 | UI-E evidence below |
| F02-R14 | F02-R14-AC02 | F02-T10 | F02-TC31 | UI-E evidence below |
| F02-R14 | F02-R14-AC03 | F02-T10 | F02-TC32 | UI-E evidence below |
| F02-R14 | F02-R14-AC04 | F02-T10 | F02-TC33 | UI-E evidence below |

### IMP-03.1 checkpoint · 2026-12-14 COT

Drafted F02-R12, F02-R13, F02-R14 and mapped 9 criteria to cases and pending tasks. [Index](../README.md) records document checks and approved decisions. No implementation, browser, accessibility or visual results yet. PO approved the group subject to U1–U5. First feature task after prerequisites is F02-T08.

### UI-D · 2026-12-14 COT · IMPLEMENTED

Base 0c9b836. npm --prefix frontend run typecheck and run build passed. npm --prefix tests/e2e run test:browser -- --grep F02-TC initially 5/6, ambiguous gap label also matched the dialog. Scoped to radio. Unfiltered rerun 20/20 in 21.1 s, then --grep F02-TC25 4/4 across the four required widths for all profiles, stats, Insights and reset/exit. npm --prefix tests/e2e run test:contract 4/4 including isolated 27.5/28 and rejected pairs. No skips. Real local alarm priority, separate declarations, independent holds, mild revisions, gap and loss after upstream success passed. Reviewed initial active and closed notices, urgency ahead of controls, persistent demo identity. Finish capacity, fault, accessibility and visual matrix at UI-E.

### UI-ABCDE · 2026-12-14 COT · VERIFIED

UI-E evidence for this ledger is in the [case review, exact commands, reruns, visual log and limitations](../ui-evidence.md). On develop based on db95cce, Windows and Chromium 160, locked installs, type regeneration, typecheck and build passed. Contract 5/5, integrated browser 50/50 and unchanged locked backend 97/97, all exit 0 with no skips. Reviewed 148 integrated images under .scratch/ui-lead/db95cce-ui-e/. No critical UI blocker remains. Native duplication, actual zoom, readers, devices and guaranteed cache restoration remain unverified. Next action is PO review. Acceptance pending.

### IMP-03 · PO acceptance · 2026-12-14 COT

The PO accepted the work on F02-T08, F02-T09, F02-T10 in the public frontend and functional demo at 289b1e6 after favorable independent source review and visual review of shared screenshots. The PO reported testing a physical phone and tablet in portrait and landscape over the local network. Plain HTTP there produced a memory-only demo with no reload recovery. Verify recovery separately over deployed HTTPS. No further visual changes requested.

This supplements the [original local evidence](../ui-evidence.md) without another automated run. The 97 backend and 55 frontend checks and previously recorded limits stand. Native duplication, real zoom, assistive readers and guaranteed browser cache restoration remain unverified. Personal flows and cloud acceptance are separate. Next step is the approved operational baseline and personal specification draft.

# IMP-04.1 · Personal integration tasks

Implementation gate — PO approved f0be9fd for local implementation only on 2026-12-14. The approved A1–A5 and I1–I6 decisions do not authorize changes to resources or runtime code. [Requirements](requirements.md) · [Case definitions](design.md) · [Commit order](../personal-integration.md) · [Verification](../personal-verification.md)

Local tests below use the proposed harness and the linked protocol. Run each grep against the applicable contract and browser suites. Record the matching IDs and exercise every case. A filter with no matching tests provides no evidence. Repeat provider-dependent checks under F00-T17.

## F02-T11 — Bind shared guidance, personal Insights and question intents

- State — VERIFIED
- Depends on — F01-T07, F02-T09
- Scope — AUTH-D · F02-R15. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F02-TC34|F02-TC35|F02-TC36"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F02-T12 — Carry the alarm barrier across personal screens and integrate explicit closure

- State — VERIFIED
- Depends on — F02-T11, F02-T10
- Scope — AUTH-D · F02-R16. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F02-TC37|F02-TC38|F02-TC39|F02-TC40"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

### Personal trace and execution history

| Requirement | Criterion | Task | Test | Planned environment | Evidence |
| --- | --- | --- | --- | --- | --- |
| F02-R15 | F02-R15-AC01 | F02-T11 | F02-TC34 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F02-R15 | F02-R15-AC02 | F02-T11 | F02-TC35 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F02-R15 | F02-R15-AC03 | F02-T11 | F02-TC36 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F02-R16 | F02-R16-AC01 | F02-T12 | F02-TC37 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F02-R16 | F02-R16-AC02 | F02-T12 | F02-TC38 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F02-R16 | F02-R16-AC03 | F02-T12 | F02-TC39 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F02-R16 | F02-R16-AC04 | F02-T12 | F02-TC40 | Local + live | [Local pass](../personal-evidence.md) · live pending |

### IMP-04.1 checkpoint · 2026-12-14 COT

Drafted F02-R15, F02-R16 with 7 mapped criteria and cases. All new tasks pending. [Index](../README.md) records specification checks and the approval gate. No application or cloud tests run for this draft. Next action is PO review. After approval and authorization start F02-T11 only when its prerequisites are met.

### IMP-04.2 · Local implementation authorization · 2026-12-14 COT

PO approved f0be9fd after favorable independent review. Resume verified develop and origin/develop at that revision, clean worktree, 37 accepted and 16 pending tasks. AUTH-A through AUTH-E local work only. Password minimum 12 characters without composition rules, preserve B3.3 including F02-TC40. No cloud operations or production bypass. F00-T17 remains pending separate authorization. First action F00-T08.

### IMP-04.2 · 2026-12-14 COT · F02-T11, F02-T12 · IMPLEMENTED

Integrated personal routes, profile, dashboard, full history, records and safety actions. Typecheck, build (2.55s) and all 13 current contract tests passed (18.0s). Next F00-T16 including interaction and safety fault injection. Live gate remains pending.

### IMP-04.2 · 2026-12-14 COT · F02-T12 · IN_PROGRESS

AUTH-E review · tighten stale notices, failed page recovery, session cleanup and safety recovery before full rerun.

### IMP-04.2 · 2026-12-14 COT · F02-T11 · IN_PROGRESS

AUTH-E · verify civil rollover, selected record restoration and current dashboard behavior.

### IMP-04.2 · 2026-12-14 COT · F02-T12, F02-T11 · IMPLEMENTED

AUTH-E follow-up · clear old notices on navigation, fence retired SDK writes, check access expiry and civil date, restore selected dates, preserve conflict warnings and allow urgent reporting. Typecheck, build and 22/22 contract tests passed. Full browser review in progress.

### IMP-04.2 · 2026-12-14 COT · F02-T11, F02-T12 · VERIFIED

AUTH-E local evidence · [Commands, cases, corrections and visual inspection](../personal-evidence.md). Tested ec6e2c2 on develop. Backend 97/97, contracts 22/22, browser 65/65. No skips. Live checks F00-T17 and PO acceptance remain pending.
