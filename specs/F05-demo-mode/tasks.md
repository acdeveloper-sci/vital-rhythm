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

Implementation authorized. Acceptance pending. Verify dependencies in order. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F05-T03 — Serve and replay bounded fictional scenarios

- State — VERIFIED
- Depends on — F03-T04, F05-T02
- Scope — IMP-02.5. Complete when each linked local case passes and evidence is recorded.

## F05-T04 — Exercise isolation, reset and public limits

- State — VERIFIED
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

VERIFIED locally in IMP-02.6 on develop. The final `uv run --locked --offline --python 3.13 pytest -q` from backend passed all 97 tests, including every linked local case above. See the [index](../README.md) for group revisions, combined command results, parity and limitations. Live validation remains deferred. No local blockers. Await PO acceptance.
