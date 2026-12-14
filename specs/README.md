# Feature index

Read [repository instructions](../AGENTS.md) and the [SDD skill](../.agents/skills/spec-driven-development/SKILL.md) before work. Paths below are relative to this index. Create only the files needed for the next approved increment. Update the index as coverage changes and link existing task records for partial work.

| ID | Feature | Priority | Planned directory | Specification | Implementation |
| --- | --- | --- | --- | --- | --- |
| F00 | Identity, authentication and personal profile | P0 | `F00-authentication-profile/` | Backend approved · [Requirements](F00-authentication-profile/requirements.md) · [Design](F00-authentication-profile/design.md) · [Tasks](F00-authentication-profile/tasks.md) | Backend VERIFIED locally |
| F01 | Physical activity logging | P0 | `F01-activity-logging/` | Backend approved · [Requirements](F01-activity-logging/requirements.md) · [Design](F01-activity-logging/design.md) · [Tasks](F01-activity-logging/tasks.md) | Domain ACCEPTED, backend VERIFIED locally |
| F02 | Personalized recommendation engine | P0 | `F02-recommendation-engine/` | Backend approved · [Requirements](F02-recommendation-engine/requirements.md) · [Design](F02-recommendation-engine/design.md) · [Tasks](F02-recommendation-engine/tasks.md) | Domain ACCEPTED, backend VERIFIED locally |
| F03 | Activity history and rhythm visualization | P0 | `F03-activity-history/` | Backend approved · [Requirements](F03-activity-history/requirements.md) · [Design](F03-activity-history/design.md) · [Tasks](F03-activity-history/tasks.md) | Domain ACCEPTED, backend VERIFIED locally |
| F04 | Contextual AI assistance | P1 | `F04-ai-insights/` | Planned | Not started |
| F05 | Demo mode | P0 | `F05-demo-mode/` | Backend approved · [Requirements](F05-demo-mode/requirements.md) · [Design](F05-demo-mode/design.md) · [Tasks](F05-demo-mode/tasks.md) | Domain ACCEPTED, backend VERIFIED locally |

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

**VERIFIED locally. Pending PO acceptance.** Backend additions cover 13 requirements, 25 criteria, 11 tasks and 25 linked cases. The complete trace covers 32 requirements, 62 criteria, 22 tasks and 62 cases. The accepted domain source and tests remain unchanged. Local revisions on develop follow the gate, with A at `eaabed4`, B at `11402bb`, C at `db5c4f4`, D at `ff64a25` and E in the commit containing this checkpoint.

- **Reproduction.** From backend with CPython 3.13.13 on Windows, `uv lock --check --offline --python 3.13` resolved 33 packages. The full locked command above exited 0 with 44 existing tests (including F02-TC16 longitudinal and F02-TC17 sensitivity) plus 53 application tests. The network guard denies external socket connections and DNS in the tests, allowing Windows asyncio loopback. The authorized `uv add --python 3.13 boto3` used public package sources and fell back from hard links to copies. No new warning in the final suite.
- **HTTP and OpenAPI.** [Contract checks](../backend/tests/application/test_contract.py) resolved local references in both schemas, normalized documentation and ordering, and checked disjoint union alternatives before treating anyOf as oneOf. All ten operations, seven paths, request limits, required parameters, security, media types, response codes and error schemas matched. All 13 published example payloads validated. The empty dashboard and stale-state error were also compared to HTTP results. Synthetic v2 events covered all eight protected operations. No additional scope is required in this version. The 403 response remains reserved for future policy or edge rejection. Disable infrastructure and local server access logs that expose concrete URLs. The application disables Mangum path logging.
- **State and safety.** Boto3 Stubber validated scoped strong reads, continuation, exact transaction members, revision and confirmation conditions, retries and receipt reread. In-memory barriers exercised competing writes and injected failures including lost closure responses. Older receipts do not override new alarms. E1 assumes nondecreasing UTC, at most two dates of local reversal and no historical evaluation endpoint. Idempotency is limited to the latest successful write. No live transaction or authorizer claims.
- **Consumer handoff.** The [contract](../docs/openapi.json) and [HTTP tests](../backend/tests/application/test_f00.py) are ready for a separately authorized frontend increment. Configure explicit method and route template keys at Gateway during future provisioning. Clients must never supply authorizer context. Future verified configuration must bind JWT_ISSUER, JWT_CLIENT_ID, JWT_AUDIENCE when aud is present, USERS_TABLE and ACTIVITIES_TABLE. Anonymous demo replay has no personal dependency. Refresh on successful writes and reconcile unknown outcomes before treating an alarm as closed.
- **Remaining gate.** No local blocker. PO review and acceptance are next. Live JWT signature, invocation restriction, IAM, real DynamoDB isolation, capacity and concurrency, CORS, throttling, actual sessionStorage isolation and Linux ARM64 packaging remain unverified. No deployment or frontend implementation is included.
