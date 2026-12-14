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

**Draft pending PO review.** [OpenAPI proposal](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Implementation and acceptance pending. Start only after approval and verification of the listed dependencies. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F05-T03 — Serve and replay bounded fictional scenarios

- State — PENDING
- Depends on — F03-T04, F05-T02
- Scope — IMP-02.5. Complete when each linked local case passes and evidence is recorded.

## F05-T04 — Exercise isolation, reset and public limits

- State — PENDING
- Depends on — F05-T03
- Scope — IMP-02.5. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Planned from backend on Python 3.13 with network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f05.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F05-R04 | F05-R04-AC01 | F05-T03 | F05-TC07 | Not run |
| F05-R05 | F05-R05-AC01 | F05-T04 | F05-TC08 | Not run |
| F05-R05 | F05-R05-AC02 | F05-T04 | F05-TC09 | Not run |

### IMP-02.1 checkpoint — 2026-12-13 (UTC−05:00)

Specification only. No application, storage or live verification performed. See index for document checks. Await PO decisions and task approval before implementation.
