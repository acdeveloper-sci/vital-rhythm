# Feature index

Read [repository instructions](../AGENTS.md) and the [SDD skill](../.agents/skills/spec-driven-development/SKILL.md) before work. Paths below are relative to this index. Create only the files needed for the next approved increment. Update the index as coverage changes and link existing task records for partial work.

| ID | Feature | Priority | Planned directory | Specification | Implementation |
| --- | --- | --- | --- | --- | --- |
| F00 | Identity, authentication and personal profile | P0 | `F00-authentication-profile/` | Planned | Not started |
| F01 | Physical activity logging | P0 | `F01-activity-logging/` | Planned | Not started |
| F02 | Personalized recommendation engine | P0 | `F02-recommendation-engine/` | Planned | Not started |
| F03 | Activity history and rhythm visualization | P0 | `F03-activity-history/` | Planned | Not started |
| F04 | Contextual AI assistance | P1 | `F04-ai-insights/` | Planned | Not started |
| F05 | Demo mode | P0 | `F05-demo-mode/` | Planned | Not started |

Each directory will contain `requirements.md`, `design.md` and `tasks.md`. Feature coverage is a summary. Individual task states and PO acceptance belong in the corresponding task record.

## Setup checkpoint — 2026-12-13

**IMP-00 — VERIFIED (configuration).** Configuration verification is complete. The initial environment inspection and SDD configuration report were reviewed. Repository instructions, the skill, three templates, ignore rules and this index are in place.

- **Static verification completed.** In-memory checks with `python -B -` passed for file inventory, links, front matter structure, task states, traceability IDs, priorities and common secret patterns. `git check-ignore -v --no-index` matched sample private inputs and credential paths. No application tests apply yet.
- **Cross-session validation passed.** A fresh session discovered the repository skill in the native catalog. Explicit invocation of `$spec-driven-development` loaded the skill successfully. The required direct read of `SKILL.md` was a separate check. Read-only Resume recovered the previous session's Checkpoint, including the IMPLEMENTED state, pending approvals and seven untracked files on an unborn `main`, confirmed by `git --no-optional-locks status -sbuall`. The advisor reviewed the Resume report and found runtime validation and context recovery satisfactory.
- **Git decision.** Under [Lightweight GitFlow](../AGENTS.md#lightweight-gitflow), the PO authorized the initial seven-file configuration commit on `main` and creation of `develop` at that same commit. The PO handles remote publication over interactive SSH.
- **Independent review.** The advisor reviewed all seven published files at `a0dc232`, confirmed identical branches and reported no blocking findings. Final IMP-00 acceptance remains with the PO.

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
- **Limits and next action.** Windows checks do not establish Linux ARM64 packaging or Lambda compatibility. No feature tests apply. The PO handles publication of `develop`. Independent source review follows publication. Final IMP-00 acceptance remains pending with the PO.
