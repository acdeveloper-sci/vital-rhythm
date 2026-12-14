# F01 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Domain acceptance recorded below. Dependencies require verification. Include mapped tests with each change.

## F01-T01 — Define the profile projection, local calendar and record validators

- State — ACCEPTED
- Depends on — None
- Review — L1, L2
- Completion — all linked criteria pass and evidence is recorded.

## F01-T02 — Implement immutable history changes and revision checks

- State — ACCEPTED
- Depends on — F01-T01
- Review — L3
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f01.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F01-R01 | F01-R01-AC01 | F01-T01 | F01-TC01 | See F01-T01 below |
| F01-R01 | F01-R01-AC02 | F01-T01 | F01-TC02 | See F01-T01 below |
| F01-R02 | F01-R02-AC01 | F01-T01 | F01-TC03 | See F01-T01 below |
| F01-R02 | F01-R02-AC02 | F01-T01 | F01-TC04 | See F01-T01 below |
| F01-R03 | F01-R03-AC01 | F01-T01 | F01-TC05 | See F01-T01 below |
| F01-R03 | F01-R03-AC02 | F01-T01 | F01-TC06 | See F01-T01 below |
| F01-R04 | F01-R04-AC01 | F01-T02 | F01-TC07 | See F01-T02 below |
| F01-R04 | F01-R04-AC02 | F01-T02 | F01-TC08 | See F01-T02 below |

## Checkpoint — 2026-12-13 (UTC−05:00)

Implementation approved. See domain acceptance below.

- **F01-T01** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f01.py` → 6 passed. TC01–06. ZoneInfo initially found zero zones and failed for America/Bogota. Added tzdata 2026.6 on Windows only using uv add --python 3.13. Midnight and DST passed.

- **F01-T02** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f01.py` → 8 passed. TC07–08 and TC04 as-of regression passed. Next: analytics and demo templates.

### Final review gate

The [locked regression](../README.md) passed for the domain scope.

**PO acceptance — 2026-12-13.** Following favourable independent review of the published domain and E1 correction at `b8a2cea`, the PO accepted all IMP-01 tasks above within their verified pure-domain scope only. The recorded warnings and limitations remain.

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Implementation authorized. Acceptance pending. Verify dependencies in order. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F01-T03 — Implement versioned creation and owner-scoped pages

- State — VERIFIED
- Depends on — F00-T02, F01-T02
- Scope — IMP-02.3. Complete when each linked local case passes and evidence is recorded.

## F01-T04 — Implement conditional edits, atomic moves and deletes

- State — VERIFIED
- Depends on — F01-T03
- Scope — IMP-02.3. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Target path from backend on Python 3.13 with external network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f01.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F01-R05 | F01-R05-AC01 | F01-T03 | F01-TC09 | IMP-02.3 local evidence below |
| F01-R05 | F01-R05-AC02 | F01-T03 | F01-TC10 | IMP-02.3 local evidence below |
| F01-R06 | F01-R06-AC01 | F01-T03 | F01-TC11 | IMP-02.3 local evidence below |
| F01-R07 | F01-R07-AC01 | F01-T04 | F01-TC12 | IMP-02.3 local evidence below |
| F01-R07 | F01-R07-AC02 | F01-T04 | F01-TC13 | IMP-02.3 local evidence below |

### IMP-02.1 checkpoint — 2026-12-13 (UTC−05:00)

Specification only. No application, storage or live verification performed. See index for document checks. B1–B5 approved. Proceed after the baseline commit.

### IMP-02.3 local verification · 2026-12-13

On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f01.py`. 6 passed. Based on eaabed4. HTTP and memory races, three stub Query pages and exact transaction members passed, including conflict retry, move collision, deletion replay and ID non-reuse. Same two deprecations as A. Next F03-T03.

### Final backend checkpoint · 2026-12-13

VERIFIED locally in IMP-02.6 on develop. The final `uv run --locked --offline --python 3.13 pytest -q` from backend passed all 97 tests, including every linked local case above. See the [index](../README.md) for group revisions, combined command results, parity and limitations. Live validation remains deferred. No local blockers. Await PO acceptance.
