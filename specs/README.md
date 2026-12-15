# Feature index

Read [repository instructions](../AGENTS.md) and the [SDD skill](../.agents/skills/spec-driven-development/SKILL.md) before work. Paths below are relative to this index. Create only the files needed for the next approved increment. Update the index as coverage changes and link existing task records for partial work.

| ID | Feature | Priority | Planned directory | Specification | Implementation |
| --- | --- | --- | --- | --- | --- |
| F00 | Identity, authentication and personal profile | P0 | `F00-authentication-profile/` | Demo and personal specs approved · [Requirements](F00-authentication-profile/requirements.md) · [Design](F00-authentication-profile/design.md) · [Tasks](F00-authentication-profile/tasks.md) | Backend ACCEPTED locally, demo UI ACCEPTED, personal VERIFIED locally |
| F01 | Physical activity logging | P0 | `F01-activity-logging/` | Demo and personal specs approved · [Requirements](F01-activity-logging/requirements.md) · [Design](F01-activity-logging/design.md) · [Tasks](F01-activity-logging/tasks.md) | Domain ACCEPTED, backend ACCEPTED locally, demo UI ACCEPTED, personal VERIFIED locally |
| F02 | Personalized recommendation engine | P0 | `F02-recommendation-engine/` | Demo and personal specs approved · [Requirements](F02-recommendation-engine/requirements.md) · [Design](F02-recommendation-engine/design.md) · [Tasks](F02-recommendation-engine/tasks.md) | Domain ACCEPTED, backend ACCEPTED locally, demo UI ACCEPTED, personal VERIFIED locally |
| F03 | Activity history and rhythm visualization | P0 | `F03-activity-history/` | Demo and personal specs approved · [Requirements](F03-activity-history/requirements.md) · [Design](F03-activity-history/design.md) · [Tasks](F03-activity-history/tasks.md) | Domain ACCEPTED, backend ACCEPTED locally, demo UI ACCEPTED, personal VERIFIED locally |
| F04 | Contextual AI assistance | P1 | `F04-ai-insights/` | Planned | Not started |
| F05 | Demo mode | P0 | `F05-demo-mode/` | Demo and personal specs approved · [Requirements](F05-demo-mode/requirements.md) · [Design](F05-demo-mode/design.md) · [Tasks](F05-demo-mode/tasks.md) | Domain ACCEPTED, backend ACCEPTED locally, demo UI ACCEPTED, personal VERIFIED locally |

Coverage above is partial. Individual task states and PO acceptance belong in the corresponding task record.

## Setup checkpoint — 2026-12-13

**IMP-00 — ACCEPTED by the PO on 2026-12-13.** Acceptance covers the verified configuration at `a0dc232` and local technical scaffolding at `3c1bfc9` only. The initial environment inspection and SDD configuration report were reviewed. Repository instructions, the skill, three templates, ignore rules and this index are in place.

- **Static verification completed.** In-memory checks with `python -B -` passed for file inventory, links, front matter structure, task states, traceability IDs, priorities and common secret patterns. `git check-ignore -v --no-index` matched sample private inputs and credential paths. No application tests apply yet.
- **Cross-session validation passed.** A fresh session discovered the repository skill in the native catalog. Explicit invocation of `$spec-driven-development` loaded the skill successfully. The required direct read of `SKILL.md` was a separate check. Read-only Resume recovered the previous session's Checkpoint, including the IMPLEMENTED state, pending approvals and seven untracked files on an unborn `main`, confirmed by `git --no-optional-locks status -sbuall`. The advisor reviewed the Resume report and found runtime validation and context recovery satisfactory.
- **Git decision.** Under [Lightweight GitFlow](../AGENTS.md#lightweight-gitflow), the PO authorized the initial seven-file configuration commit on `main` and creation of `develop` at that same commit. The PO handles remote publication over interactive SSH.
- **Independent review.** The advisor reviewed all seven published files at `a0dc232`, confirmed identical branches at initialization and reported no blocking findings.

### IMP-00.6 — Technical scaffolding (2026-12-13)

**VERIFIED locally.** The PO authorized this setup task group on clean `develop` at `a0dc232` and subsequently authorized the local IMP-00.6 commit on that branch.

- **Requirements and checks.** From locked dependencies on Windows, Python 3.13 must return HTTP 200 and `{"status":"ok"}` for GET /health, the Vue placeholder must type-check and build, and the CDK entry point must compile without resources.
- **Design.** Use an isolated uv project with an ASGI app and Mangum adapter, a static Vite entry and a separate TypeScript CDK App without stacks. Keep local serving and testing tools out of runtime dependencies.
- **Tasks.** Resolve dependencies, test the endpoint, build each Node project, repeat locked installs, document local commands in both languages and inspect Git changes and exclusions before review.

#### Execution evidence — Windows x64

- **Backend.** After a sandbox cache access warning, uv 0.12.3 resolved 25 packages with `uv sync --python 3.13` in backend. `uv sync --locked --python 3.13` checked 24 installed packages on CPython 3.13.13. `uv run --locked --python 3.13 pytest -q` passed one test. Starlette warned about TestClient's httpx dependency and Mangum about event loop lookup.
- **Node.js 24.18.0 and npm 11.16.0.** In both Node projects, `npm install --no-audit --no-fund` generated locks and `npm ci --no-audit --no-fund` reinstalled dependencies. An early infrastructure inventory during installation was incomplete. After installation `npm ls --depth=0` passed and `npm run build` emitted `dist/app.js`. No synthesis or deployment ran.
- **Frontend and HTTP.** `npm run typecheck` and `npm run build` passed before and after defining Vue compile flags to clear a browser warning. Temporary `node .scratch/browser/check.cjs` ran Uvicorn and Vite, verified live HTTP 200 and the expected JSON, and reloaded the page in Edge with Playwright 1.66.0. Both runs passed. Reviewed local captures `.scratch/360.png` and `.scratch/1280.png` showed readable text without horizontal overflow. Scratch tools and images are excluded from Git.
- **Repository.** Reviewed `git diff`, `git diff --check`, `git status -sbuall`, new files and lockfile hosts. No sensitive content or local paths found. `git check-attr` confirmed LF for Python and CRLF for CMD. `git check-ignore --no-index` confirmed environment and credential exclusions and the example exception. See [local instructions](../README.md) and [Spanish instructions](../README.es.md).
- **Commit review.** The advisor reviewed the scaffolding report and found no blockers. Pre-commit inspection covered 23 paths. Python and npm lockfiles use public PyPI and npm downloads. The scan flagged public GitHub sponsorship links and a private-directory exclusion rule. Review and a focused rerun found no embedded credentials or private package sources.
- **Closure.** The advisor independently reviewed published scaffolding at `3c1bfc9` with no blocking findings. The PO accepted this verified setup scope. Windows checks do not establish Linux ARM64 packaging or Lambda compatibility. The dependency warnings above remain open. No feature, deployment or production readiness is covered.

## IMP-01.1 — Domain specification checkpoint (2026-12-13)

**PO approved 2026-12-13.** Following review of `28861a8`, the PO authorized IMP-01.2–01.6, all eleven domain tasks and both experiment protocols. E1 below supersedes daily expiry. Baseline trace check passed for 19 requirements, 37 criteria and 37 cases with acyclic dependencies. See IMP-01 closure below.

### Domain boundary

Approved Python 3.13 modules under `backend/src/domain/` exchange immutable values through pure functions. Inputs are validated snapshots for one context, local dates, explicit answers and versioned settings. The caller supplies IDs, revisions and time-zone rules. No ambient clock, cross-request state, I/O, framework, AWS or generative dependency. Recalculate on demand. Keep personal data out of test evidence. This scope excludes authentication, transport, persistence, UI, deployment and F04. F01 borrows only the F00 domain projection.

Source keys refer to the product baseline v1.0 (feature and RNF IDs), technical design v1.0 (TDD sections), deterministic model v1.0 (AI-DEC and HC IDs) and IMP-01. L1–L3, H1–H2, revised E1, E2–E4 and M1–M2 approved. A dated mild resolution persists for its owner, ID and revision. Moderate and severe holds remain conservative. Rest is distinct from the four physical types.

| Order | Task group | Review focus |
|---|---|---|
| 1 | F01-T01 → F01-T02 | Field policy, civil dates and independent revisions |
| 2 | F03-T01 → F03-T02 and F05-T01 after F01-T02 | Counting conventions, fixture inputs and reset |
| 3 | F02-T01 → F02-T04 in sequence | Configuration, check-in lifetime, precedence, ranking and explanation |
| 4 | F05-T02 → F02-T05 | Scenario outcomes, longitudinal protocol and sensitivity report |

**Document checks.** In-memory checks via `backend/.venv/Scripts/python.exe -B -` passed for local links, table shapes, acyclic dependencies, bidirectional criterion mappings and sensitive patterns. Independent arithmetic from the approved rows reproduced the three sets of totals and all four exact Carlos scores in [F05](F05-demo-mode/design.md). These checks covered the specification baseline.

## IMP-01.2–01.6 — Final checkpoint (2026-12-13)

**Initial verification.** All 11 domain tasks mapped to 37 criteria passed. Baseline 9b10c5f, activity records 9967a27, analytics and templates 668b2fe, engine 2cf207f. Commit `c52767a` added integrated demo verification and [experiment results](F02-recommendation-engine/tasks.md).

From backend on Windows x64 with CPython 3.13.13 and uv 0.12.3, using a project-local ignored cache, `uv lock --check --offline --python 3.13` resolved 26 packages. `uv run --locked --offline --python 3.13 pytest -q tests/domain` passed 38 tests (two functions cover TC13 in F02). `uv run --locked --offline --python 3.13 pytest -q` passed all 39 including health, with the two setup warnings unchanged. Windows needed tzdata 2026.6. No new dependency on other platforms.

No clinical or deployment validation. Callers must supply complete histories, fresh IDs, isolated contexts and dated confirmations. No persistence is implemented. The observed four-day pattern and sensitivity findings remain documented.

### Independent review follow-up (2026-12-13)

The reviewer identified one E1 defect at `c52767a`. [F02-T02 correction and evidence](F02-recommendation-engine/tasks.md#independent-review-correction) supersede the original confirmation results. Only the latest valid date per mild report determines its status. The locked backend suite passed all 44 tests. The advisor independently reviewed the published domain and E1 correction at `b8a2cea` favourably. **The PO accepted IMP-01 on 2026-12-13 for the verified pure domain only.**

## IMP-02.1 — P0 backend baseline (2026-12-13)

**PO approved 2026-12-13.** [OpenAPI 3.1](../docs/openapi.json) version 0.2.0 supersedes the draft at 5ba6088. All IMP-02.2–02.6 groups authorized. The contract is hand-authored. Live validation and provisioning remain deferred.

| Owner | Operations | New requirements | Criteria / cases | Tasks |
|---|---|---:|---:|---:|
| F00 | Public GET /health and protected GET, PUT /api/v1/profile | 4 | 7 | 3 |
| F01 | GET, POST /api/v1/activities and PATCH, DELETE /api/v1/activities/{activity_id} | 3 | 5 | 2 |
| F02 | POST /api/v1/recommendations/check-in and shared guidance | 2 | 7 | 2 |
| F03 | GET /api/v1/dashboard | 2 | 3 | 2 |
| F05 | Public POST /api/v1/demo/dashboard | 2 | 3 | 2 |

### Backend decisions

B1–B5 approved for implementation. Preserve the accepted domain.

1. **Trust and wire conventions.** Use [F00](F00-authentication-profile/design.md) access-token checks, no added custom scopes initially, explicit mutation headers and Spanish error codes. Require profile setup before personal activity. Apply the transport limits, including 8/32 KiB bodies, 100 records per page, decimal precision, payload depth and demo throttle target. These are resource controls, not clinical rules.
2. **Concurrent changes.** Use one Users version for the complete personal state and one last-write receipt, conditional writes and [F01](F01-activity-logging/design.md) two-part locator plus revision. This trades occasional conflicts between independent edits for bounded duplicate handling, stable pagination and consistent reads without a third table. Apply whole-entry PATCH and scoped continuation cursor semantics.
3. **B3.1–B3.3.** Keep three effective dates per revision, explicit replacement and current-snapshot gap answers. [Revised alarm lifecycle](F02-recommendation-engine/design.md) requires explicit dual affirmation for closure. An active episode never expires automatically.
4. **Read budgets and copy.** Use the [complete-history policy](F03-activity-history/design.md), retry once on drift and fail closed rather than issue a partial result after 100 pages, a one-second reserve or a 2 MiB output budget. Use approved Spanish reason, clarification and precaution strings. Validate budgets later with representative histories.
5. **Public replay.** Use [F05](F05-demo-mode/design.md) ordered logs of at most 32 changes, the anchored date, edit window and reset semantics. This avoids server sessions and arbitrary profile input.

### Approved implementation sequence

| Increment | Dependency order within increment | Deliverable |
|---|---|---|
| IMP-02.2 | F00-T01 → F00-T02 | HTTP boundary, verified subject, test fixtures, profiles and shared version protocol |
| IMP-02.3 | F01-T03 → F01-T04 | Conditional creation, listing, corrections and deletion |
| IMP-02.4 | F03-T03 → F02-T06 → F02-T07 → F03-T04 | Coherent history, check-ins, deterministic copy and dashboard |
| IMP-02.5 | F05-T03 → F05-T04 | Stateless demo and isolation |
| IMP-02.6 | F00-T03 | Contract parity, complete local regression and evidence review |

After separate frontend authorization, the consumer can develop typed request/response models, fixtures, error handling, forms, pagination and demo replay against mocked responses. Keep scoring and access control server-side. Cognito UX, infrastructure, deployment and F04 are deferred.

### Verification levels

- **Application and HTTP.** Run each task ledger’s planned pytest path with frozen clocks, isolated synthetic subjects and in-memory stores. Use FastAPI TestClient and synthetic Mangum event fixtures. Exercise malformed input and rejected requests before side effects. For early shared tests use a narrow test harness, then repeat on every assembled route in F00-T03. For cross-feature checks use fixtures at the service seam until consumers are assembled.
- **DynamoDB stubs.** Drive direct Boto3 calls through injected stubs with exact expected keys, conditions, transaction members, continuation keys and failure replies. Use independent fake snapshots and barriers for interleavings. Capture sanitized call counts and final fake state. Simulated races do not prove live transaction isolation.
- **Local exit.** Run `uv run --locked --offline --python 3.13 pytest -q` from backend, including health, the full accepted domain suite, simulations, sensitivity and new contract cases. Compare normalized runtime OpenAPI to the approved version and review discrepancies. Keep cloud results separate.
- **Deployed integration, deferred.** Only after separate environment and deployment authorization, verify target identity and region explicitly. Run F00-TC01–02 with real access and ID tokens for two isolated test accounts, wrong client, expiry, absent credentials and attempted header overrides. Verify the invocation boundary. Replay F00-TC05–06, F01-TC09–13, F02-TC18–20 and F03-TC07–09 with concurrent requests and enough synthetic data for real page boundaries. Verify a single winning state, no half-moves, no orphaned confirmations, no cross-account data and consistent rereads. Exercise public demo rate and size controls and confirm no personal storage calls. Capture request IDs, statuses and sanitized assertions only. Real tab storage and CORS checks require later browser work. No local result closes these live checks.

### Implementation log

Original draft validation on 2026-12-13 used `backend/.venv/Scripts/python.exe -X utf8 -B -` with in-memory checks and the installed FastAPI OpenAPI model. The first trace check exposed a Windows decoding error in the new F00 ledger. Corrected UTF-8 and reran. After adding a conditional schema, corrected the checker to distinguish conditional fragments from complete object definitions. The resulting checks covered 7 paths, 10 unique operations, 47 schemas, local references, security, mutation headers, response envelopes, 12 example payloads and six rejected Entry variants. Markdown links, tables, ID continuity, acyclic dependencies, bidirectional traces and sensitive-pattern checks passed. New coverage totals 13 requirements, 22 criteria, 11 tasks and 22 cases. These structural checks do not establish runtime parity or live AWS behaviour.

Revised baseline: 13 backend requirements, 25 criteria, 11 tasks and 25 cases. F02 adds three criteria and cases. Reran the same local checker successfully for 48 schemas, 13 examples, 10 operations, 6 negative cases, links, tables and sensitive patterns. All 62 bidirectional criterion links and 22 tasks across both increments passed, including dependency ordering. The required documentation-only gate passed in `7f82545` before application changes.

- IMP-02.2 VERIFIED locally. F00-T01, F00-T02. On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f00.py tests/test_health.py`. 8 passed. Based on 7f82545. External connections blocked. Initial guard blocked Windows asyncio loopback (8 failures). Allowed local wake-up sockets. Two 8-pass runs had nonzero shutdown, then explicit Runner gave exit 0. Starlette httpx and Mangum event-loop deprecations observed. Boto3 1.44.23 locked with six transitives. Verified synthetic claims, body rejection, conditional profile and races. Next F01-T03. All-route checks in F00-T03.

- IMP-02.3 VERIFIED locally. F01-T03, F01-T04. On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f01.py`. 6 passed. Based on eaabed4. HTTP and memory races, three stub Query pages and exact transaction members passed, including conflict retry, move collision, deletion replay and ID non-reuse. Same two deprecations as A. Next F03-T03.

- IMP-02.4 VERIFIED locally. F03-T03, F02-T06, F02-T07, F03-T04. On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f03.py tests/application/test_f02.py`. 24 passed. Based on 11402bb. Initial 21 passed, 1 failed. Corrected the assertion to require the independent gap question after mild resolution. Added sparse two-future-date and independent gate cases. Verified snapshot drift and budgets, exact stub conditions, E1 retention, B3.3 races, rejection, uncertain outcome and retry, Spanish copy and paired suppression. Same two deprecations. Next F05-T03.

- IMP-02.5 VERIFIED locally. F05-T03, F05-T04. On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f05.py`. 7 passed. Based on db5c4f4. All three fixtures, anchored replay, edits, explicit answers, alarm closure, reactivation, reset, independent process, zero personal calls and 32/33 action boundary passed. Same two deprecations. Next F00-T03.

- IMP-02.6 VERIFIED locally. F00-T03. Based on ff64a25. Initial `pytest -q --tb=short tests/application/test_contract.py` via the same locked runner passed 2 and failed 1 on missing x-max-bytes metadata. Corrected runtime declarations on five bodies. `pytest -q --tb=short tests/application` via that runner passed 52. Full suite passed 96, then 97 after adding conditional closure receipt reconciliation and explicit audience configuration checks. Existing Starlette and Mangum deprecations only. Next PO review and acceptance.

### IMP-02.6 checkpoint · 2026-12-13

**VERIFIED locally on 2026-12-13. See acceptance below.** Backend additions cover 13 requirements, 25 criteria, 11 tasks and 25 linked cases. The complete trace covers 32 requirements, 62 criteria, 22 tasks and 62 cases. The accepted domain source and tests remain unchanged. Local revisions on develop follow the gate, with A at `eaabed4`, B at `11402bb`, C at `db5c4f4`, D at `ff64a25` and E in the commit containing this checkpoint.

- **Reproduction.** From backend with CPython 3.13.13 on Windows, `uv lock --check --offline --python 3.13` resolved 33 packages. The full locked command above exited 0 with 44 existing tests (including F02-TC16 longitudinal and F02-TC17 sensitivity) plus 53 application tests. The network guard denies external socket connections and DNS in the tests, allowing Windows asyncio loopback. The authorized `uv add --python 3.13 boto3` used public package sources and fell back from hard links to copies. No new warning in the final suite.
- **HTTP and OpenAPI.** [Contract checks](../backend/tests/application/test_contract.py) resolved local references in both schemas, normalized documentation and ordering, and checked disjoint union alternatives before treating anyOf as oneOf. All ten operations, seven paths, request limits, required parameters, security, media types, response codes and error schemas matched. All 13 published example payloads validated. The empty dashboard and stale-state error were also compared to HTTP results. Synthetic v2 events covered all eight protected operations. No additional scope is required in this version. The 403 response remains reserved for future policy or edge rejection. Disable infrastructure and local server access logs that expose concrete URLs. The application disables Mangum path logging.
- **State and safety.** Boto3 Stubber validated scoped strong reads, continuation, exact transaction members, revision and confirmation conditions, retries and receipt reread. In-memory barriers exercised competing writes and injected failures including lost closure responses. Older receipts do not override new alarms. E1 assumes nondecreasing UTC, at most two dates of local reversal and no historical evaluation endpoint. Idempotency is limited to the latest successful write. No live transaction or authorizer claims.
- **Consumer handoff.** The [contract](../docs/openapi.json) and [HTTP tests](../backend/tests/application/test_f00.py) are ready for a separately authorized frontend increment. Configure explicit method and route template keys at Gateway during future provisioning. Clients must never supply authorizer context. Future verified configuration must bind JWT_ISSUER, JWT_CLIENT_ID, JWT_AUDIENCE when aud is present, USERS_TABLE and ACTIVITIES_TABLE. Anonymous demo replay has no personal dependency. Refresh on successful writes and reconcile unknown outcomes before treating an alarm as closed.
- **Deferred checks.** Live JWT signature, invocation restriction, IAM, real DynamoDB isolation, capacity and concurrency, CORS, throttling, actual sessionStorage isolation and Linux ARM64 packaging remain unverified. No deployment or frontend implementation is included.

### IMP-02 acceptance · 2026-12-14 COT

**ACCEPTED by the PO for the locally verified scope at `16ecb2a`.** Independent review covered the published services, storage adapters, wire models, OpenAPI and regression tests. The recorded 97 passes, two existing deprecations, installation warning and local simulation limits stand. No new backend execution. Real JWT and Gateway enforcement, IAM, DynamoDB integration and concurrency, CORS, throttling, ARM64 packaging and deployment remain unverified. This decision excludes production and frontend acceptance.

## IMP-03.1 · Frontend specification checkpoint · 2026-12-14 COT

**PO approved a018de3 on 2026-12-14 COT.** Scope is the Spanish public shell and functional fictional demo. The approved visual direction, accepted backend and its safety behaviour are inputs. All fifteen implementation tasks and the verification protocol are authorized. Personal authentication, real profile and complete personal history stay in IMP-04. P1, cloud operations and deployment are excluded.

### Reading order

1. [Visual specification](DESIGN.md) for the principal and any approved UI implementer.
2. [Architecture, contracts and delegation](ui-integration.md) for component boundaries, typed client, session ownership and the proposed isolated assignment.
3. Feature requirements, designs and task ledgers linked at the top. The source lines connect each requirement to the approved product and UX criteria. The per-feature tables continue both directions through criterion, task, test and evidence.
4. [Browser protocol](browser-verification.md) for planned commands, real API scenarios, visual inspection and release criteria.

### Coverage added

| Feature | Requirements | Criteria / tests | Tasks | Scope |
|---|---|---|---|---|
| F00 | R05–08 | 8 / TC08–15 | T04–07 | Brand, welcome, navigation, fictional profile and acceptance checks |
| F01 | R08–09 | 5 / TC14–18 | T05–06 | Conditional entries, correction, deletion and refresh |
| F02 | R12–14 | 9 / TC25–33 | T08–10 | Recommendations, Insights, E1, gap and B3.3 |
| F03 | R06–07 | 5 / TC10–14 | T05–06 | Rhythm, day detail and historical indicators |
| F05 | R06–09 | 10 / TC10–19 | T05–08 | Selection, typed replay, session recovery and reset |

| UX source | Local scope | Requirement links |
|---|---|---|
| UX-01 | Approved identity and hierarchy | F00-R05, F00-R06, F00-R08, F03-R06, F05-R06 |
| UX-02 | Signature rhythm and detail | F00-R08, F03-R06, F03-R07 |
| UX-03 | Reflow, navigation transition and overflow | F00-R06, F00-R08, F03-R06 |
| UX-04 | Keyboard, contrast, targets and motion | F00-R05, F00-R06, F00-R08, F01-R08, F02-R13, F02-R14, F03-R06, F05-R06, F05-R09 |
| UX-05 | Lucide and distinguishable custom glyphs | F00-R05, F00-R08, F03-R06 |
| UX-06 | Local typography and fallback | F00-R05, F00-R08 |
| UX-07 | Spanish and civil dates | F00-R07, F00-R08, F01-R08, F01-R09, F02-R12, F03-R06, F03-R07, F05-R07 |
| UX-08 | Server-owned analytics, recommendations and safety | F00-R08, F01-R09, F02-R12, F02-R13, F02-R14, F03-R07, F05-R07, F05-R08 |
| UX-09 | Demo journeys, profile and reset | F00-R06, F00-R07, F00-R08, F01-R08, F01-R09, F02-R12, F02-R13, F02-R14, F03-R07, F05-R06, F05-R08, F05-R09 |
| UX-10 | Real Playwright actions and reviewed images | F00-R08 |

UX-07 applies the two-week entry restriction only to anchored fictional replay. Personal recording remains unrestricted by the analysis window. UX-09 is explicitly partial until IMP-04. RNF01–04 cover visual usability, RNF05–08 cover isolation, privacy, feedback and deterministic availability, RNF09–11 address separation, reproducibility and bounded requests, RNF12–13 cover testing and image review. No cloud or account controls are accepted through this increment.

### Approved order

| Group | Order and dependency | Exit evidence |
|---|---|---|
| UI-A | F00-T04 → F00-T05 → F05-T05 | SFC typecheck, build, tokens and navigation smoke. Keep real-flow checks open. |
| UI-B | F05-T06 → F05-T07 → F05-T08, integrating the selector | Regeneration, contract tests, isolated recovery and real initial replay |
| UI-C | F03-T05 → F03-T06 → F01-T05 → F01-T06 | Integrated staff, history and activity interactions. F03-T06 needs F05-T08. |
| UI-D | F02-T08 → F02-T09 → F02-T10, plus F00-T06 after profile data and home exist | Real scenario, safety, Insights and profile checks |
| UI-E | F00-T07 joins F02-T10 and F00-T06 | Full build, linked browser regressions and actual review of responsive images |

Default to sequential work. F05-T06 may start once F00-T04 is stable. Under U5, only F03-T05 may overlap F05-T07–08 after the component interface, shared controls, tokens and generated types are frozen. The lead integrates and verifies everything. No new branch or worktree is proposed.

### PO decisions · a018de3 · 2026-12-14

- **U1 · Presentation.** Keep the reference composition with one live demo entry and informational personal-access text. Use an independent pristine Carlos preview for welcome, with an immediate CTA even if offline. This adds one bounded public replay on entry. For multiple sessions display the returned individual minute values, since Day has no daily minute total. This avoids a second analytics implementation. Retain the 860 px starting transition with content-driven reflow and the compact 320 px staff treatment.
- **U2 · Architecture and tooling.** Use hash navigation, app-owned composables, local type generation, checked decoding, the proposed development dependencies, licensed local font delivery and a separate locked Playwright package. No new production UI or state framework. Use the approved initial timeout of 15 seconds.
- **U3 · Isolation and recovery.** Use explicit opt-in reload recovery with exclusive instance ownership, clean starts on ambiguous copies, in-memory fallback and stricter handling during uncertain safety changes. Preserve the backend log and original anchor rules. Never send personal data.
- **Execution.** U4 authorizes UI-A through UI-E. U5 permits a single optional implementer for F03-T05 under the exclusive boundaries in the integration guide.

### Verification and next action

Document checks ran from the repository root through `backend/.venv/Scripts/python.exe -X utf8 -B -` using in-memory assertions. The OpenAPI 0.2.0 reference at `16ecb2a` has seven paths, ten operations, 48 schemas and 13 validated examples. Checks passed for local links, Markdown tables, sensitive patterns, sequential IDs, bidirectional traces and acyclic task dependencies. A second pass matched every UX source to the index, checked RNF01–13, retained all existing trace rows and verified the contract blob and specification-only file set. The baseline adds 15 requirements, 37 criteria, 15 tasks and 37 cases, bringing totals to 47 requirements, 99 criteria, 37 tasks and 99 cases. All 22 earlier tasks are accepted within their original scopes. All 15 frontend tasks were PENDING at that baseline.

### Implementation gate · 2026-12-14 COT

U1–U5 supersede draft status. Before code, in-memory checks passed for the 99 bidirectional criterion mappings, all 37 task dependencies, approved source coverage and the unchanged OpenAPI blob. Commit only this baseline, then begin F00-T04. Acceptance remains with the PO. If exclusive recovery fails, always offer a fresh isolated demo. If storage fails, use memory and explain the limitation in Spanish. No additional synchronization service.

### Usage-limit recovery · 2026-12-14 05:53 COT

Resumed on develop at a4b87ca above bd926e1 and f5430af, origin/develop at a018de3. Index empty of staged changes. Only F01 and F03 ledgers changed to IN_PROGRESS and three untracked rhythm components were present. Verified F00-T04–05 and F05-T05–08 IMPLEMENTED, most recent checks 3 isolated contract tests and 1 real selection/reload/exit test passing. UI-C had four open tasks and no parent wiring yet. UI-D and UI-E still pending. Preserved the existing installation and files. First unfinished action is to integrate F03-T05 with both parent views, then verify selection and detail against the real endpoint. No repeat delegation.

## IMP-03.2–03.6 · 2026-12-14 COT · VERIFIED locally

U1–U5 and the approved baseline f5430af led to UI-A bd926e1, UI-B a4b87ca, the recovered UI-C 0c9b836 and UI-D db95cce. UI-E completes all 15 tasks against the accepted public contract. Usage-limit recovery preserved the returned component work without further delegation. [Verification record](ui-evidence.md) links the recovery, commands, screen review, failures, fixes and residual limitations to the [browser protocol](browser-verification.md). Locked regeneration, typecheck and production build passed. Contract 5/5, integrated Chromium 50/50, backend 97/97. All 37 UI criteria have evidence in the task ledgers. No acceptance decision yet.

Next action is PO visual and functional review on develop. No push, main integration, release, deployment or personal implementation is authorized here. IMP-04 retains personal authentication, profile and complete history. Native zoom, native duplicate tabs, assistive readers, devices and guaranteed browser cache restoration remain open.

### IMP-03 · PO acceptance · 2026-12-14 COT

The PO accepted the public frontend and functional demo at 289b1e6 after favorable independent source review and visual review of shared screenshots. The PO reported testing a physical phone and tablet in portrait and landscape over the local network. Plain HTTP there produced a memory-only demo with no reload recovery. Verify recovery separately over deployed HTTPS. No further visual changes requested.

This supplements the [original local evidence](ui-evidence.md) without another automated run. The 97 backend and 55 frontend checks and previously recorded limits stand. Native duplication, real zoom, assistive readers and guaranteed browser cache restoration remain unverified. Personal flows and cloud acceptance are separate. Next step is the approved operational baseline and personal specification draft.

## IMP-05.0 · Operational baseline · 2026-12-14 COT

**PO accepted operational readiness with diagnostic PARTIAL.** The earlier session found all 28 official skills installed and discoverable and loaded aws-auth v1 and aws-cdk v2. The PO reported automatic updates disabled. MCP Proxy for AWS v2.0.1 ran read-only with SigV4 signing in us-east-1 and operational metadata for us-east-2. Official Cognito documentation retrieval succeeded. Six exposed tools support documentation search and reading, skill retrieval, region listing, regional availability and task status. None exposes STS identity. This nonblocking limitation remains. The independent CLI check verified profile vital-rhythm and account suffix 5531 in us-east-2. Exclude the training account ending in 2441. See [AWS operating boundaries](../AGENTS.md#aws-operating-boundaries). No new account check or infrastructure change in this documentation increment.

### Approved infrastructure decisions I1–I6

- I1 — Explicit HTTP API v2 routes, public health and demo only, JWT on personal routes, initial demo throttle 5 requests/s with burst 10. One Python 3.13 ARM64 Lambda, 512 MB and initial 10 s P0 timeout subject to measurement. No Function URL. On-demand Users and Activities tables. CloudWatch retention seven days.
- I2 — Isolated staging from locked uv export excluding development packages and the project. Verify hashes, Python 3.13 aarch64-manylinux2014 wheels, native binaries, fixtures, actual handler and package layout. Use a Linux ARM64 build fallback only if necessary. Prove execution in Lambda.
- I3 — Match JWT issuer and audience, enforce access-token use in backend, least privilege, explicit Amplify HTTPS origin and exact contract headers. Localhost requires approval. Review bootstrap, limits, IAM and costs first. Sanitize logs.
- I4 — TypeScript CDK for backend. Amplify Gen 3 serves the prebuilt static hash-routed frontend at its public AWS URL. Public API and Cognito identifiers at build time. No additional Amplify backend or custom domain.
- I5 — Separate local IMP-04 evidence from live proof. Future IMP-05.1 covers IaC, packaging, synthesis and PO review. IMP-05.2 requires explicit deployment authorization and real end-to-end checks including CORS and HTTPS demo recovery. Stack completion alone cannot establish acceptance. Preserve tables on rollback.
- I6 — Use selective skills and read-only MCP for references and regional data, CLI for operational diagnostics and identity, CDK as infrastructure source of truth. No permission expansion. Next step is the IMP-04.1 specification, with no implementation or cloud authorization.

## IMP-04.1 · Personal specification gate · 2026-12-14 COT

**Approved at f0be9fd for local implementation.** The accepted demo revision is 289b1e6. The PO accepted its evidence in e610500 and the PARTIAL AWS baseline in c008446. A1–A5 and I1–I6 are approved decisions. This draft proposes how to implement them. No code, dependency, provider configuration, live test, deployment or new safety policy is authorized.

- A1 — Custom Vue forms and Amplify Auth, verified email, SRP, recovery by email, Cognito Lite public client without a secret, no Identity Pool or mandatory MFA.
- A2 — Access and ID tokens 60 minutes, refresh seven days, password minimum 12 characters. Match the actual pool policy and review delivery quota.
- A3 — Amplify sessionStorage, personal application data in memory, subject and generation checks, explicit invalidation and safe renewal. No guarantee of independent copied tokens or instant JWT revocation.
- A4 — Separate demo and personal owners with shared presentation, recoverable profile setup, server dates, complete personal history and no demo cap.
- A5 — [OpenAPI 0.2.0](../docs/openapi.json), access tokens only, exact versioned retries, conflict review and conservative safety barriers. No runtime authentication bypass.

[Personal design and proposed commit order](personal-integration.md) · [Local and mandatory live gates](personal-verification.md)

| Scope | Requirements | Tasks | Cases | Criteria |
| --- | --- | --- | --- | --- |
| [F00](F00-authentication-profile/tasks.md) | R09–R18 | T08–T17 | TC16–TC42 | 27 |
| [F01](F01-activity-logging/tasks.md) | R10 | T07 | TC19–TC21 | 3 |
| [F02](F02-recommendation-engine/tasks.md) | R15–R16 | T11–T12 | TC34–TC40 | 7 |
| [F03](F03-activity-history/tasks.md) | R08–R09 | T07–T08 | TC15–TC18 | 4 |
| [F05](F05-demo-mode/tasks.md) | R10 | T09 | TC20–TC21 | 2 |

The draft adds 16 requirements, 43 criteria, 16 pending tasks and 43 cases. Total coverage is 63 requirements, 142 criteria, 53 tasks and 142 cases. The earlier 37 tasks retain their accepted scopes. Documentation checks cover both directions of traceability, sequential IDs, task ordering, local links, Markdown tables, sensitive content, the eight protected operations and unchanged contract blob. The 97 backend and 55 frontend tests are preserved baselines, not rerun results here.

The PO subsequently approved AUTH-A through AUTH-E locally. See IMP-04.2 below. F00-T16 can establish local readiness. F00-T17 requires a separately approved deployment and real services before final acceptance. F02-TC40 exercises the existing B3.3 local date comparison across zone changes. No change to that behavior is included.

### IMP-04.2 · Local implementation authorization · 2026-12-14 COT

PO approved f0be9fd after favorable independent review. Resume verified develop and origin/develop at that revision, clean worktree, 37 accepted and 16 pending tasks. AUTH-A through AUTH-E local work only. Password minimum 12 characters without composition rules, preserve B3.3 including F02-TC40. No cloud operations or production bypass. F00-T17 remains pending separate authorization. First action F00-T08.

### IMP-04.2 · Local gate · 2026-12-14 COT

[Local verification evidence](personal-evidence.md) covers AUTH-A through AUTH-E on develop through application revision ec6e2c2. F00-T08–T16, F01-T07, F02-T11–T12, F03-T07–T08 and F05-T09 are VERIFIED locally. Totals are 37 ACCEPTED, 15 VERIFIED and 1 PENDING. All 41 local case IDs are mapped. The two live-only cases F00-TC41 and F00-TC42 and the live portions of mixed cases remain open.

The 97 backend, 22 contract and 65 browser tests passed without skips. Public preview, safety barriers, civil-day reversal, pagination and synthetic identity isolation were exercised. No cloud, infrastructure, backend or OpenAPI changes. Next action is PO review of local evidence. F00-T17 requires separate authorization for real integration under I1–I6. Personal acceptance remains exclusively with the PO after live verification. Stop here.

## IMP-05.1 · INFRA-A specification gate · 2026-12-14 COT

The advisor independently reviewed published c107aa9 and selected critical sources favorably within local scope. Preserve 37 ACCEPTED, 15 VERIFIED, F00-T17 PENDING and the 184-test local regression baseline. Personal acceptance still requires real integration and the PO.

Infrastructure is a separate delivery workstream. [Requirements](infrastructure/requirements.md) · [Design and cases](infrastructure/design.md) · [Tasks and readiness checkpoint](infrastructure/tasks.md). Draft pending PO approval, 10 requirements, 20 criteria, 10 pending tasks and 20 cases. No implementation or cloud writes. Standard bootstrap absent, custom bootstrap not established. Public demo replay requires a separately approved hosted-origin correction. Next action is PO review before INFRA-T01. Deployment and live verification require separate authorization.

### IMP-05.1 · Local implementation · 2026-12-14 COT

PO approved d783fef and authorized INFRA-T01–08 including the narrow demo transport correction. [Packaging checkpoint](infrastructure/tasks.md) recorded before stack work. INFRA-T01 VERIFIED statically. Next T02 and T04. Live and deployment gates remain closed.

### IMP-05.1 · Local readiness gate · 2026-12-14 COT

Cross-agent continuation. Codex implemented INFRA-T01–T06. Claude Code resumed read-only, reran and committed T02–T06 at f05ff85, implemented INFRA-T07 at 94a3942 and executed the INFRA-T08 gate. INFRA-T01–T08 are VERIFIED locally. The 184 regression identities passed: 97 backend, 22 contract and 65 browser on the second unfiltered run after one pre-existing personal dialog race. Also passed: 6 infrastructure and 3 hosted cases. Follow-up: F05-TC20 dialog race fixed test-only at 6b1b7ea, INFRA-TC16 added and execution policy proposals prepared in [iam](infrastructure/iam/). [Tasks and evidence](infrastructure/tasks.md) · [Readiness, bootstrap and deployment packets](infrastructure/readiness.md). Next action is PO review and the section 4 decisions. Bootstrap, deployment, INFRA-T09–T10 and F00-T17 remain gated.
