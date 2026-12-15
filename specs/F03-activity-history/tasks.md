# F03 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Domain acceptance recorded below. Dependencies require verification. Include mapped tests with each change.

## F03-T01 — Build daily classification, detail and totals

- State — ACCEPTED
- Depends on — F01-T02
- Review — H1
- Completion — all linked criteria pass and evidence is recorded.

## F03-T02 — Derive continuity and engine facts from the same snapshot

- State — ACCEPTED
- Depends on — F03-T01
- Review — H2
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f03.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F03-R01 | F03-R01-AC01 | F03-T01 | F03-TC01 | See F03-T01 below |
| F03-R01 | F03-R01-AC02 | F03-T01 | F03-TC02 | See F03-T01 below |
| F03-R02 | F03-R02-AC01 | F03-T01 | F03-TC03 | See F03-T01 below |
| F03-R02 | F03-R02-AC02 | F03-T01 | F03-TC04 | See F03-T01 below |
| F03-R03 | F03-R03-AC01 | F03-T02 | F03-TC05 | See F03-T02 below |
| F03-R03 | F03-R03-AC02 | F03-T02 | F03-TC06 | See F03-T02 below |

## Checkpoint — 2026-12-13 (UTC−05:00)

Implementation approved. See domain acceptance below.

- **F03-T01** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f03.py` → 4 passed. TC01–04 covered mixed dates, boundaries, distance and edits.

- **F03-T02** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f03.py` → 6 passed. Initial 5 passed, TC06 failed on duplicate test ID. Assigned the older record a distinct ID and reran successfully. Next: F02-T01.

### Final review gate

The [locked regression](../README.md) passed for the domain scope.

**PO acceptance — 2026-12-13.** Following favourable independent review of the published domain and E1 correction at `b8a2cea`, the PO accepted all IMP-01 tasks above within their verified pure-domain scope only. The recorded warnings and limitations remain.

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Backend tasks accepted locally on 2026-12-14. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F03-T03 — Build a consistent complete history reader

- State — ACCEPTED
- Depends on — F01-T04, F03-T02
- Scope — IMP-02.4. Complete when each linked local case passes and evidence is recorded.

## F03-T04 — Expose dashboard aggregates and recommendation

- State — ACCEPTED
- Depends on — F03-T03, F02-T07
- Scope — IMP-02.4. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Target path from backend on Python 3.13 with external network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f03.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F03-R04 | F03-R04-AC01 | F03-T03 | F03-TC07 | IMP-02.4 local evidence below |
| F03-R04 | F03-R04-AC02 | F03-T03 | F03-TC08 | IMP-02.4 local evidence below |
| F03-R05 | F03-R05-AC01 | F03-T04 | F03-TC09 | IMP-02.4 local evidence below |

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

## F03-T05 — Build the controlled two-week staff and selectable day marks

- State — ACCEPTED
- Depends on — F00-T04, F05-T06, F03-T04
- Scope — UI-C. components/rhythm/ only for the optional UI implementer. Lead owns integrated tests and evidence. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F03-TC10|F03-TC11"` with the mapped scenarios and visual checks.

## F03-T06 — Compose home, history, indicator rows and day details from one snapshot

- State — ACCEPTED
- Depends on — F03-T05, F05-T08
- Scope — UI-C. Inicio and Historial views, DayDetail, HistoryDay, RecordRow and guidance slot. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F03-TC12|F03-TC13|F03-TC14"` with the mapped scenarios and visual checks.

### Frontend trace and evidence

| Requirement | Criterion | Task | Test | Evidence |
|---|---|---|---|---|
| F03-R06 | F03-R06-AC01 | F03-T05 | F03-TC10 | UI-E evidence below |
| F03-R06 | F03-R06-AC02 | F03-T05 | F03-TC11 | UI-E evidence below |
| F03-R07 | F03-R07-AC01 | F03-T06 | F03-TC12 | UI-E evidence below |
| F03-R07 | F03-R07-AC02 | F03-T06 | F03-TC13 | UI-E evidence below |
| F03-R07 | F03-R07-AC03 | F03-T06 | F03-TC14 | UI-E evidence below |

### IMP-03.1 checkpoint · 2026-12-14 COT

Drafted F03-R06, F03-R07 and mapped 5 criteria to cases and pending tasks. [Index](../README.md) records document checks and approved decisions. No implementation, browser, accessibility or visual results yet. PO approved the group subject to U1–U5. First feature task after prerequisites is F03-T05.

### Usage-limit recovery · 2026-12-14 05:53 COT

Resumed on develop at a4b87ca above bd926e1 and f5430af, origin/develop at a018de3. Index empty of staged changes. Only F01 and F03 ledgers changed to IN_PROGRESS and three untracked rhythm components were present. Verified F00-T04–05 and F05-T05–08 IMPLEMENTED, most recent checks 3 isolated contract tests and 1 real selection/reload/exit test passing. UI-C had four open tasks and no parent wiring yet. UI-D and UI-E still pending. Preserved the existing installation and files. First unfinished action is to integrate F03-T05 with both parent views, then verify selection and detail against the real endpoint. No repeat delegation.

### Isolated delivery and lead review

One authorized UI implementer on bd926e1 worked 00:53:41–00:58:08 COT (267 seconds) overlapping the lead's demo validation, storage/session work, selector wiring and tests in F05-T07–08. The usage-limit gap is excluded from integration time. No inferred speedup. Delivered frontend/src/components/rhythm/ActivityMark.vue, DayMark.vue and RhythmStrip.vue plus ignored .scratch/ui-rhythm/. All three reviewed by lead. Props, selectDay, formatDay and ActivityGlyph match the frozen inputs. No transport, routing, storage or alternative analytics. Staff and labelled marks use backend values.

Reported Windows 10.0.26300 / Node 24.18.0 / Chromium 160.0.8195.19. Isolated `node frontend/node_modules/vue-tsc/bin/vue-tsc.js --project .scratch/ui-rhythm/tsconfig.json --noEmit`, then `node .scratch/ui-rhythm/check.mjs` with PLAYWRIGHT_BROWSERS_PATH pointing to .scratch/browsers, repeated with FALLBACK=1, exited 0. F03-TC10–11 exercised 160, 280, 320, 390, 861, 1024 and 1440 px, fourteen keyboard targets, touch, pointer, dense and empty rows. Author corrected adjacent long values by stacking or exposing Ver. Lead recovered and inspected the eight v2 captures (Carlos 320/390/1024/1440, dense 320/1024, preview 861/1440). The narrow two-week rows, mixed markers, legend and selection are visible. Integrated exact detail and 320 px gutter check remain open.

### UI-C · 2026-12-14 COT · IMPLEMENTED

Base a4b87ca. Lead review, integration and tests after the recovery checkpoint spanned 05:53:50–06:00:11 COT including CRUD and waits, not a dedicated time measurement. Retained all three controlled components unchanged. Verified shared typed inputs, formatting and glyphs, no independent IO or analytics. Inicio and Historial now share selection, announcements, exact details including 999999 behind Ver and confirmed updates. npm --prefix frontend run typecheck and run build passed. npm --prefix tests/e2e run test:browser passed 14/14 with no skips in 10.7 s on local Chromium and real API, including 320/390/1024/1440 keyboard selection, Carlos 425→435→445→415, empty Luis, mixed day, moved record, cancelled deletion, lost upstream success and injected obsolete revision with real 409 then refresh. Added Escape handling and alert focus. Only NO_COLOR warning on rerun. Full matrix and visual gate in UI-E.

### UI-ABCDE · 2026-12-14 COT · VERIFIED

UI-E evidence for this ledger is in the [case review, exact commands, reruns, visual log and limitations](../ui-evidence.md). On develop based on db95cce, Windows and Chromium 160, locked installs, type regeneration, typecheck and build passed. Contract 5/5, integrated browser 50/50 and unchanged locked backend 97/97, all exit 0 with no skips. Reviewed 148 integrated images under .scratch/ui-lead/db95cce-ui-e/. No critical UI blocker remains. Native duplication, actual zoom, readers, devices and guaranteed cache restoration remain unverified. Next action is PO review. Acceptance pending.

### IMP-03 · PO acceptance · 2026-12-14 COT

The PO accepted the work on F03-T05, F03-T06 in the public frontend and functional demo at 289b1e6 after favorable independent source review and visual review of shared screenshots. The PO reported testing a physical phone and tablet in portrait and landscape over the local network. Plain HTTP there produced a memory-only demo with no reload recovery. Verify recovery separately over deployed HTTPS. No further visual changes requested.

This supplements the [original local evidence](../ui-evidence.md) without another automated run. The 97 backend and 55 frontend checks and previously recorded limits stand. Native duplication, real zoom, assistive readers and guaranteed browser cache restoration remain unverified. Personal flows and cloud acceptance are separate. Next step is the approved operational baseline and personal specification draft.

# IMP-04.1 · Personal integration tasks

Implementation gate — PO approved f0be9fd for local implementation only on 2026-12-14. The approved A1–A5 and I1–I6 decisions do not authorize changes to resources or runtime code. [Requirements](requirements.md) · [Case definitions](design.md) · [Commit order](../personal-integration.md) · [Verification](../personal-verification.md)

Local tests below use the proposed harness and the linked protocol. Run each grep against the applicable contract and browser suites. Record the matching IDs and exercise every case. A filter with no matching tests provides no evidence. Repeat provider-dependent checks under F00-T17.

## F03-T07 — Adapt overview and controlled rhythm to validated personal data

- State — VERIFIED
- Depends on — F00-T15, F03-T06
- Scope — AUTH-D · F03-R08. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F03-TC15|F03-TC16"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F03-T08 — Add an accessible paginated listing and stable row actions

- State — VERIFIED
- Depends on — F03-T07, F01-T04
- Scope — AUTH-D · F03-R09. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F03-TC17|F03-TC18"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

### Personal trace and execution history

| Requirement | Criterion | Task | Test | Planned environment | Evidence |
| --- | --- | --- | --- | --- | --- |
| F03-R08 | F03-R08-AC01 | F03-T07 | F03-TC15 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F03-R08 | F03-R08-AC02 | F03-T07 | F03-TC16 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F03-R09 | F03-R09-AC01 | F03-T08 | F03-TC17 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F03-R09 | F03-R09-AC02 | F03-T08 | F03-TC18 | Local + live | [Local pass](../personal-evidence.md) · live pending |

### IMP-04.1 checkpoint · 2026-12-14 COT

Drafted F03-R08, F03-R09 with 4 mapped criteria and cases. All new tasks pending. [Index](../README.md) records specification checks and the approval gate. No application or cloud tests run for this draft. Next action is PO review. After approval and authorization start F03-T07 only when its prerequisites are met.

### IMP-04.2 · Local implementation authorization · 2026-12-14 COT

PO approved f0be9fd after favorable independent review. Resume verified develop and origin/develop at that revision, clean worktree, 37 accepted and 16 pending tasks. AUTH-A through AUTH-E local work only. Password minimum 12 characters without composition rules, preserve B3.3 including F02-TC40. No cloud operations or production bypass. F00-T17 remains pending separate authorization. First action F00-T08.

### IMP-04.2 · 2026-12-14 COT · F03-T07, F03-T08 · IMPLEMENTED

Integrated personal routes, profile, dashboard, full history, records and safety actions. Typecheck, build (2.55s) and all 13 current contract tests passed (18.0s). Next F00-T16 including interaction and safety fault injection. Live gate remains pending.

### IMP-04.2 · 2026-12-14 COT · F03-T08 · IN_PROGRESS

AUTH-E review · tighten stale notices, failed page recovery, session cleanup and safety recovery before full rerun.

### IMP-04.2 · 2026-12-14 COT · F03-T07 · IN_PROGRESS

AUTH-E · verify civil rollover, selected record restoration and current dashboard behavior.

### IMP-04.2 · 2026-12-14 COT · F03-T08, F03-T07 · IMPLEMENTED

AUTH-E follow-up · clear old notices on navigation, fence retired SDK writes, check access expiry and civil date, restore selected dates, preserve conflict warnings and allow urgent reporting. Typecheck, build and 22/22 contract tests passed. Full browser review in progress.

### IMP-04.2 · 2026-12-14 COT · F03-T07, F03-T08 · VERIFIED

AUTH-E local evidence · [Commands, cases, corrections and visual inspection](../personal-evidence.md). Tested ec6e2c2 on develop. Backend 97/97, contracts 22/22, browser 65/65. No skips. Live checks F00-T17 and PO acceptance remain pending.
