# F00 — Identity and profile tasks

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Backend tasks accepted locally on 2026-12-14. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F00-T01 — Define HTTP validation, error mapping and the trusted principal dependency

- State — ACCEPTED
- Depends on — None
- Scope — IMP-02.2. Complete when each linked local case passes and evidence is recorded.

## F00-T02 — Implement conditional profile service and Users adapter

- State — ACCEPTED
- Depends on — F00-T01
- Scope — IMP-02.2. Complete when each linked local case passes and evidence is recorded.

## F00-T03 — Check contract parity, isolation and backend regression

- State — ACCEPTED
- Depends on — F01-T04, F02-T07, F03-T04, F05-T04
- Scope — IMP-02.6. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Target path from backend on Python 3.13 with external network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f00.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F00-R01 | F00-R01-AC01 | F00-T01 | F00-TC01 | IMP-02.2 local evidence below |
| F00-R01 | F00-R01-AC02 | F00-T03 | F00-TC02 | IMP-02.6 local evidence below |
| F00-R02 | F00-R02-AC01 | F00-T01 | F00-TC03 | IMP-02.2 local evidence below |
| F00-R02 | F00-R02-AC02 | F00-T01 | F00-TC04 | IMP-02.2 local evidence below |
| F00-R03 | F00-R03-AC01 | F00-T02 | F00-TC05 | IMP-02.2 local evidence below |
| F00-R03 | F00-R03-AC02 | F00-T02 | F00-TC06 | IMP-02.2 local evidence below |
| F00-R04 | F00-R04-AC01 | F00-T03 | F00-TC07 | IMP-02.6 local evidence below |

### IMP-02.1 checkpoint — 2026-12-13 (UTC−05:00)

Specification only. No application, storage or live verification performed. See index for document checks. B1–B5 approved. Proceed after the baseline commit.

### IMP-02.2 local verification · 2026-12-13

On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f00.py tests/test_health.py`. 8 passed. Based on 7f82545. External connections blocked. Initial guard blocked Windows asyncio loopback (8 failures). Allowed local wake-up sockets. Two 8-pass runs had nonzero shutdown, then explicit Runner gave exit 0. Starlette httpx and Mangum event-loop deprecations observed. Boto3 1.44.23 locked with six transitives. Verified synthetic claims, body rejection, conditional profile and races. Next F01-T03. All-route checks in F00-T03.

### IMP-02.6 local verification · 2026-12-13

Based on ff64a25. Initial `pytest -q --tb=short tests/application/test_contract.py` via the same locked runner passed 2 and failed 1 on missing x-max-bytes metadata. Corrected runtime declarations on five bodies. `pytest -q --tb=short tests/application` via that runner passed 52. Full suite passed 96, then 97 after adding conditional closure receipt reconciliation and explicit audience configuration checks. Existing Starlette and Mangum deprecations only. Next PO review and acceptance.

### Final backend checkpoint · 2026-12-13

VERIFIED locally in IMP-02.6 on develop. The final `uv run --locked --offline --python 3.13 pytest -q` from backend passed all 97 tests, including every linked local case above. See the [index](../README.md) for group revisions, combined command results, parity and limitations. Live validation remains deferred. No local blockers. See acceptance below.

### IMP-02 acceptance · 2026-12-14 COT

**ACCEPTED by the PO for the locally verified scope at `16ecb2a`.** Independent review covered the published services, storage adapters, wire models, OpenAPI and regression tests. The recorded 97 passes, two existing deprecations, installation warning and local simulation limits stand. No new backend execution. Real JWT and Gateway enforcement, IAM, DynamoDB integration and concurrency, CORS, throttling, ARM64 packaging and deployment remain unverified. This decision excludes production and frontend acceptance.

## IMP-03.1 — Frontend tasks

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Cases](design.md) · [Commands and evidence protocol](../browser-verification.md) · [Integration and ownership](../ui-integration.md)

Use the locked build, live preview and real backend in the linked protocol. Targeted selector commands below run from repository root after tooling exists. Include the isolated contract suite from UI-B. Early checks can use isolated components. Dependencies refer to available implemented interfaces with passing checks for that stage. Keep incomplete cases open and repeat all integrated assertions at UI-E before marking a task VERIFIED. PO acceptance pending for each task.

## F00-T04 — Establish the SFC build, locked tools, tokens, fonts, BrandLockup, ActivityGlyph and shared controls

- State — ACCEPTED
- Depends on — F00-T03
- Scope — UI-A. frontend package, Vite, TypeScript, styles, assets and tests/e2e harness. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F00-TC08|F00-TC09|F00-TC10"` with the mapped scenarios and visual checks.

## F00-T05 — Build welcome and accessible navigation with a guarded route map

- State — ACCEPTED
- Depends on — F00-T04
- Scope — UI-A. AppShell, Welcome, AppNavigation, status and focus management. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F00-TC11|F00-TC12"` with the mapped scenarios and visual checks.

## F00-T06 — Present the fictional profile and bind reset and exit

- State — ACCEPTED
- Depends on — F05-T08, F03-T06
- Scope — UI-D. DemoProfile and session actions, without authentication UI. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser -- --grep "F00-TC13"` with the mapped scenarios and visual checks.

## F00-T07 — Run the complete local integration and accessibility gate

- State — ACCEPTED
- Depends on — F00-T06, F02-T10
- Scope — UI-E. all affected views, tests/e2e, visual inspection, regression results and shared ledgers. Complete when the mapped criteria below pass.
- Verification — `npm --prefix tests/e2e run test:browser` plus review of all required images and logs.

### Frontend trace and evidence

| Requirement | Criterion | Task | Test | Evidence |
|---|---|---|---|---|
| F00-R05 | F00-R05-AC01 | F00-T04 | F00-TC08 | UI-E evidence below |
| F00-R05 | F00-R05-AC02 | F00-T04 | F00-TC09 | UI-E evidence below |
| F00-R05 | F00-R05-AC03 | F00-T04 | F00-TC10 | UI-E evidence below |
| F00-R06 | F00-R06-AC01 | F00-T05 | F00-TC11 | UI-E evidence below |
| F00-R06 | F00-R06-AC02 | F00-T05 | F00-TC12 | UI-E evidence below |
| F00-R07 | F00-R07-AC01 | F00-T06 | F00-TC13 | UI-E evidence below |
| F00-R08 | F00-R08-AC01 | F00-T07 | F00-TC14 | UI-E evidence below |
| F00-R08 | F00-R08-AC02 | F00-T07 | F00-TC15 | UI-E evidence below |

### IMP-03.1 checkpoint · 2026-12-14 COT

Drafted F00-R05, F00-R06, F00-R07, F00-R08 and mapped 8 criteria to cases and pending tasks. [Index](../README.md) records document checks and approved decisions. No implementation, browser, accessibility or visual results yet. PO approved the group subject to U1–U5. First feature task after prerequisites is F00-T04.

### UI-A · 2026-12-14 COT · IMPLEMENTED

Based on f5430af. npm rejected TypeScript 6 with openapi-typescript 7.13.0. Installed compatible 5.9.3 without overriding peers. npm warns lucide-vue-next 1.0.0 is deprecated. Fontsource Variable Manrope 5.3.2 and DM Sans 5.3.1 Latin WOFF2 packages checked against npm SHA-512, OFL notices included. From root, npm --prefix frontend run typecheck and npm --prefix frontend run build passed. The managed preview hung on shutdown after two successful tests and was interrupted. Separate preview with npm --prefix tests/e2e run test:browser -- --grep F00-TC11 passed 2 tests at 320 and 1024 with mouse, Enter and touch. Keep integrated checks open through UI-E. Next F05-T06.

### UI-D · 2026-12-14 COT · IMPLEMENTED

Base 0c9b836. npm --prefix frontend run typecheck and run build passed. npm --prefix tests/e2e run test:browser -- --grep F02-TC initially 5/6, ambiguous gap label also matched the dialog. Scoped to radio. Unfiltered rerun 20/20 in 21.1 s, then --grep F02-TC25 4/4 across the four required widths for all profiles, stats, Insights and reset/exit. npm --prefix tests/e2e run test:contract 4/4 including isolated 27.5/28 and rejected pairs. No skips. Real local alarm priority, separate declarations, independent holds, mild revisions, gap and loss after upstream success passed. Reviewed initial active and closed notices, urgency ahead of controls, persistent demo identity. Finish capacity, fault, accessibility and visual matrix at UI-E.

### UI-ABCDE · 2026-12-14 COT · VERIFIED

UI-E evidence for this ledger is in the [case review, exact commands, reruns, visual log and limitations](../ui-evidence.md). On develop based on db95cce, Windows and Chromium 160, locked installs, type regeneration, typecheck and build passed. Contract 5/5, integrated browser 50/50 and unchanged locked backend 97/97, all exit 0 with no skips. Reviewed 148 integrated images under .scratch/ui-lead/db95cce-ui-e/. No critical UI blocker remains. Native duplication, actual zoom, readers, devices and guaranteed cache restoration remain unverified. Next action is PO review. Acceptance pending.

### IMP-03 · PO acceptance · 2026-12-14 COT

The PO accepted the work on F00-T04, F00-T05, F00-T06, F00-T07 in the public frontend and functional demo at 289b1e6 after favorable independent source review and visual review of shared screenshots. The PO reported testing a physical phone and tablet in portrait and landscape over the local network. Plain HTTP there produced a memory-only demo with no reload recovery. Verify recovery separately over deployed HTTPS. No further visual changes requested.

This supplements the [original local evidence](../ui-evidence.md) without another automated run. The 97 backend and 55 frontend checks and previously recorded limits stand. Native duplication, real zoom, assistive readers and guaranteed browser cache restoration remain unverified. Personal flows and cloud acceptance are separate. Next step is the approved operational baseline and personal specification draft.

# IMP-04.1 · Personal integration tasks

Implementation gate — PO approved f0be9fd for local implementation only on 2026-12-14. The approved A1–A5 and I1–I6 decisions do not authorize changes to resources or runtime code. [Requirements](requirements.md) · [Case definitions](design.md) · [Commit order](../personal-integration.md) · [Verification](../personal-verification.md)

Local tests below use the proposed harness and the linked protocol. Run each grep against the applicable contract and browser suites. Record the matching IDs and exercise every case. A filter with no matching tests provides no evidence. Repeat provider-dependent checks under F00-T17.

## F00-T08 — Define the typed configuration boundary and official Auth adapter

- State — VERIFIED
- Depends on — F00-T07
- Scope — AUTH-A · F00-R09. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC16|F00-TC17|F00-TC18"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T09 — Build accessible registration, confirmation and resend forms

- State — VERIFIED
- Depends on — F00-T08
- Scope — AUTH-B · F00-R10. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC19|F00-TC20|F00-TC21"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T10 — Connect custom sign-in, challenge routing and exit

- State — VERIFIED
- Depends on — F00-T09
- Scope — AUTH-B · F00-R11. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC22|F00-TC23|F00-TC24"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T11 — Implement recovery request, code and new password steps

- State — VERIFIED
- Depends on — F00-T10
- Scope — AUTH-B · F00-R12. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC25|F00-TC26"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T12 — Own renewal, invalidation and late completions

- State — VERIFIED
- Depends on — F00-T11
- Scope — AUTH-C · F00-R13. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC27|F00-TC28|F00-TC29"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T13 — Extend type generation, decoders and the personal Fetch boundary

- State — VERIFIED
- Depends on — F00-T12, F00-T03
- Scope — AUTH-C · F00-R14. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC30|F00-TC31|F00-TC32"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T14 — Implement the write coordinator, reconciliation and uncertainty barrier

- State — VERIFIED
- Depends on — F00-T13
- Scope — AUTH-C · F00-R15. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC33|F00-TC34|F00-TC35"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T15 — Connect onboarding, profile reads and updates to the private owner

- State — VERIFIED
- Depends on — F00-T14, F05-T09
- Scope — AUTH-D · F00-R16. Include mapped tests, review and sanitized evidence.
- Verification — Use `npm --prefix tests/e2e run test:browser -- --grep "F00-TC36|F00-TC37|F00-TC38"` and the corresponding test:contract filter where applicable. Require the linked outcomes.
- PO acceptance — Pending

## F00-T16 — Run and document local regression and visual inspection

- State — VERIFIED
- Depends on — F00-T15, F01-T07, F02-T12, F03-T08, F05-T09
- Scope — AUTH-E · F00-R17. Include mapped tests, review and sanitized evidence.
- Verification — Run the full unfiltered local protocol and inspect the responsive evidence.
- PO acceptance — Pending

## F00-T17 — Run deferred live verification and submit sanitized evidence to the PO

- State — PENDING
- Depends on — F00-T16, separately approved live deployment and test access
- Scope — AUTH-E · F00-R18. Include mapped tests, review and sanitized evidence.
- Verification — Execute all five steps in the live protocol. Require both mapped cases and service-dependent checks to pass.
- PO acceptance — Pending

### Personal trace and execution history

| Requirement | Criterion | Task | Test | Planned environment | Evidence |
| --- | --- | --- | --- | --- | --- |
| F00-R09 | F00-R09-AC01 | F00-T08 | F00-TC16 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R09 | F00-R09-AC02 | F00-T08 | F00-TC17 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R09 | F00-R09-AC03 | F00-T08 | F00-TC18 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R10 | F00-R10-AC01 | F00-T09 | F00-TC19 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R10 | F00-R10-AC02 | F00-T09 | F00-TC20 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R10 | F00-R10-AC03 | F00-T09 | F00-TC21 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R11 | F00-R11-AC01 | F00-T10 | F00-TC22 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R11 | F00-R11-AC02 | F00-T10 | F00-TC23 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R11 | F00-R11-AC03 | F00-T10 | F00-TC24 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R12 | F00-R12-AC01 | F00-T11 | F00-TC25 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R12 | F00-R12-AC02 | F00-T11 | F00-TC26 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R13 | F00-R13-AC01 | F00-T12 | F00-TC27 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R13 | F00-R13-AC02 | F00-T12 | F00-TC28 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R13 | F00-R13-AC03 | F00-T12 | F00-TC29 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R14 | F00-R14-AC01 | F00-T13 | F00-TC30 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R14 | F00-R14-AC02 | F00-T13 | F00-TC31 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R14 | F00-R14-AC03 | F00-T13 | F00-TC32 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R15 | F00-R15-AC01 | F00-T14 | F00-TC33 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R15 | F00-R15-AC02 | F00-T14 | F00-TC34 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R15 | F00-R15-AC03 | F00-T14 | F00-TC35 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R16 | F00-R16-AC01 | F00-T15 | F00-TC36 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R16 | F00-R16-AC02 | F00-T15 | F00-TC37 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R16 | F00-R16-AC03 | F00-T15 | F00-TC38 | Local + live | [Local pass](../personal-evidence.md) · live pending |
| F00-R17 | F00-R17-AC01 | F00-T16 | F00-TC39 | Local | [Local pass](../personal-evidence.md) |
| F00-R17 | F00-R17-AC02 | F00-T16 | F00-TC40 | Local | [Local pass](../personal-evidence.md) |
| F00-R18 | F00-R18-AC01 | F00-T17 | F00-TC41 | Live | Not run |
| F00-R18 | F00-R18-AC02 | F00-T17 | F00-TC42 | Live | Not run |

### IMP-04.1 checkpoint · 2026-12-14 COT

Drafted F00-R09, F00-R10, F00-R11, F00-R12, F00-R13, F00-R14, F00-R15, F00-R16, F00-R17, F00-R18 with 27 mapped criteria and cases. All new tasks pending. [Index](../README.md) records specification checks and the approval gate. No application or cloud tests run for this draft. Next action is PO review. After approval and authorization start F00-T08 only when its prerequisites are met.

### IMP-04.2 · Local implementation authorization · 2026-12-14 COT

PO approved f0be9fd after favorable independent review. Resume verified develop and origin/develop at that revision, clean worktree, 37 accepted and 16 pending tasks. AUTH-A through AUTH-E local work only. Password minimum 12 characters without composition rules, preserve B3.3 including F02-TC40. No cloud operations or production bypass. F00-T17 remains pending separate authorization. First action F00-T08.

### IMP-04.2 · 2026-12-14 COT · F00-T08 · IMPLEMENTED

Pinned aws-amplify 6.22.2. Typecheck and build passed. Fixed test ESM import then test:contract -- --grep F00-TC16 passed 2/2 (7.8s). SDK configure resets storage, tested scoped override on empty fetchAuthSession. Integrated browser checks deferred to AUTH-E. Next AUTH-B.

### IMP-04.2 · 2026-12-14 COT · F00-T09, F00-T10, F00-T11 · IMPLEMENTED

Account forms behind the adapter seam. Typecheck, build and test:contract -- --grep F00-TC passed 4/4 (4.3s). Navigation wiring follows ownership and workspace integration. Browser verification remains open. Next AUTH-C.

### IMP-04.2 · 2026-12-14 COT · F00-T12, F00-T13, F00-T14 · IMPLEMENTED

Typecheck, build, targeted test:contract -- --grep F00-TC passed 8/8 (6.6s). Exercised delayed SDK completion, renewal, malformed reads, exact replay, race, eviction and GET-only recovery using test-process Memory. Next AUTH-D starting F05-T09. Full gates pending.

### IMP-04.2 · 2026-12-14 COT · F00-T15 · IMPLEMENTED

Integrated personal routes, profile, dashboard, full history, records and safety actions. Typecheck, build (2.55s) and all 13 current contract tests passed (18.0s). Next F00-T16 including interaction and safety fault injection. Live gate remains pending.

### IMP-04.2 · 2026-12-14 COT · F00-T12, F00-T14, F00-T15 · IN_PROGRESS

AUTH-E review · tighten stale notices, failed page recovery, session cleanup and safety recovery before full rerun.

### IMP-04.2 · 2026-12-14 COT · F00-T12, F00-T14, F00-T15 · IMPLEMENTED

AUTH-E follow-up · clear old notices on navigation, fence retired SDK writes, check access expiry and civil date, restore selected dates, preserve conflict warnings and allow urgent reporting. Typecheck, build and 22/22 contract tests passed. Full browser review in progress.

### IMP-04.2 · 2026-12-14 COT · F00-T16 · IMPLEMENTED

Personal preview isolated from the production build. Baseline comparison and 22 contracts passed. Awaiting the final unfiltered browser run and screenshot review.

### IMP-04.2 · 2026-12-14 COT · F00-T08, F00-T09, F00-T10, F00-T11, F00-T12, F00-T13, F00-T14, F00-T15, F00-T16 · VERIFIED

AUTH-E local evidence · [Commands, cases, corrections and visual inspection](../personal-evidence.md). Tested ec6e2c2 on develop. Backend 97/97, contracts 22/22, browser 65/65. No skips. Live checks F00-T17 and PO acceptance remain pending.
