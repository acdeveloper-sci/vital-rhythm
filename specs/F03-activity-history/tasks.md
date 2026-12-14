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

Implementation authorized. Acceptance pending. Verify dependencies in order. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F03-T03 — Build a consistent complete history reader

- State — VERIFIED
- Depends on — F01-T04, F03-T02
- Scope — IMP-02.4. Complete when each linked local case passes and evidence is recorded.

## F03-T04 — Expose dashboard aggregates and recommendation

- State — VERIFIED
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

VERIFIED locally in IMP-02.6 on develop. The final `uv run --locked --offline --python 3.13 pytest -q` from backend passed all 97 tests, including every linked local case above. See the [index](../README.md) for group revisions, combined command results, parity and limitations. Live validation remains deferred. No local blockers. Await PO acceptance.
