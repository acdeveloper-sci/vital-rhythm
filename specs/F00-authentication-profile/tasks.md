# F00 — Identity and profile tasks

**Draft pending PO review.** [OpenAPI proposal](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Implementation and acceptance pending. Start only after approval and verification of the listed dependencies. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F00-T01 — Define HTTP validation, error mapping and the trusted principal dependency

- State — PENDING
- Depends on — None
- Scope — IMP-02.2. Complete when each linked local case passes and evidence is recorded.

## F00-T02 — Implement conditional profile service and Users adapter

- State — PENDING
- Depends on — F00-T01
- Scope — IMP-02.2. Complete when each linked local case passes and evidence is recorded.

## F00-T03 — Check contract parity, isolation and backend regression

- State — PENDING
- Depends on — F01-T04, F02-T07, F03-T04, F05-T04
- Scope — IMP-02.6. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Planned from backend on Python 3.13 with network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f00.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F00-R01 | F00-R01-AC01 | F00-T01 | F00-TC01 | Not run |
| F00-R01 | F00-R01-AC02 | F00-T03 | F00-TC02 | Not run |
| F00-R02 | F00-R02-AC01 | F00-T01 | F00-TC03 | Not run |
| F00-R02 | F00-R02-AC02 | F00-T01 | F00-TC04 | Not run |
| F00-R03 | F00-R03-AC01 | F00-T02 | F00-TC05 | Not run |
| F00-R03 | F00-R03-AC02 | F00-T02 | F00-TC06 | Not run |
| F00-R04 | F00-R04-AC01 | F00-T03 | F00-TC07 | Not run |

### IMP-02.1 checkpoint — 2026-12-13 (UTC−05:00)

Specification only. No application, storage or live verification performed. See index for document checks. Await PO decisions and task approval before implementation.
