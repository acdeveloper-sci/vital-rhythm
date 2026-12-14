# Feature index

Read [repository instructions](../AGENTS.md) and the [SDD skill](../.agents/skills/spec-driven-development/SKILL.md) before work. Paths below are relative to this index. Create only the files needed for the next approved increment. Update the index as coverage changes and link existing task records for partial work.

| ID | Feature | Priority | Planned directory | Specification | Implementation |
| --- | --- | --- | --- | --- | --- |
| F00 | Identity, authentication and personal profile | P0 | `F00-authentication-profile/` | Planned | Not started |
| F01 | Physical activity logging | P0 | `F01-activity-logging/` | Domain approved · [Requirements](F01-activity-logging/requirements.md) · [Design](F01-activity-logging/design.md) · [Tasks](F01-activity-logging/tasks.md) | Domain VERIFIED |
| F02 | Personalized recommendation engine | P0 | `F02-recommendation-engine/` | Domain approved · [Requirements](F02-recommendation-engine/requirements.md) · [Design](F02-recommendation-engine/design.md) · [Tasks](F02-recommendation-engine/tasks.md) | Domain VERIFIED |
| F03 | Activity history and rhythm visualization | P0 | `F03-activity-history/` | Domain approved · [Requirements](F03-activity-history/requirements.md) · [Design](F03-activity-history/design.md) · [Tasks](F03-activity-history/tasks.md) | Domain VERIFIED |
| F04 | Contextual AI assistance | P1 | `F04-ai-insights/` | Planned | Not started |
| F05 | Demo mode | P0 | `F05-demo-mode/` | Domain approved · [Requirements](F05-demo-mode/requirements.md) · [Design](F05-demo-mode/design.md) · [Tasks](F05-demo-mode/tasks.md) | Domain VERIFIED |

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

**PO approved 2026-12-13.** Following review of `28861a8`, the PO authorized IMP-01.2–01.6, all eleven domain tasks and both experiment protocols. E1 below supersedes daily expiry. Baseline trace check passed for 19 requirements, 37 criteria and 37 cases with acyclic dependencies. Acceptance pending.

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

**VERIFIED for PO review.** All 11 domain tasks mapped to 37 criteria passed. Acceptance remains pending. Baseline 9b10c5f, activity records 9967a27, analytics and templates 668b2fe, engine 2cf207f. The commit containing this checkpoint adds integrated demo verification and [experiment results](F02-recommendation-engine/tasks.md).

From backend on Windows x64 with CPython 3.13.13 and uv 0.12.3, using a project-local ignored cache, `uv lock --check --offline --python 3.13` resolved 26 packages. `uv run --locked --offline --python 3.13 pytest -q tests/domain` passed 38 tests (two functions cover TC13 in F02). `uv run --locked --offline --python 3.13 pytest -q` passed all 39 including health, with the two setup warnings unchanged. Windows needed tzdata 2026.6. No new dependency on other platforms.

No clinical or deployment validation. Callers must supply complete histories, fresh IDs, isolated contexts and dated confirmations. No persistence is implemented. Review the observed four-day pattern and sensitivity results with the PO before accepting IMP-01. No further increment authorized.

### Independent review follow-up (2026-12-13)

The reviewer identified one E1 defect at `c52767a`. [F02-T02 correction and evidence](F02-recommendation-engine/tasks.md#independent-review-correction) supersede the original confirmation results. Only the latest valid date per mild report determines its status. The locked backend suite passed all 44 tests. IMP-01 remains VERIFIED pending PO acceptance.
