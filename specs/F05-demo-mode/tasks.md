# F05 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation gate and acceptance pending PO decision for every task. Resolve listed proposals first. Dependencies refer to verified tasks. Include the mapped tests with each change.

## F05-T01 — Create versioned fictional input data, validation and independent copies

- State — PENDING
- Depends on — F01-T02
- Review — M1, M2
- Completion — all linked criteria pass and evidence is recorded.

## F05-T02 — Verify scenario outcomes, edits and restoration through the shared domain

- State — PENDING
- Depends on — F05-T01, F02-T04
- Review — M1, M2 and F02 decisions
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f05.py` (planned). Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F05-R01 | F05-R01-AC01 | F05-T01 | F05-TC01 | Not run |
| F05-R01 | F05-R01-AC02 | F05-T01 | F05-TC02 | Not run |
| F05-R02 | F05-R02-AC01 | F05-T01 | F05-TC03 | Not run |
| F05-R03 | F05-R03-AC01 | F05-T02 | F05-TC04 | Not run |
| F05-R03 | F05-R03-AC02 | F05-T02 | F05-TC05 | Not run |
| F05-R03 | F05-R03-AC03 | F05-T02 | F05-TC06 | Not run |

## Checkpoint — 2026-12-13 (UTC−05:00)

Draft prepared for review. All tasks PENDING. No domain code or test runs. See the [index](../README.md) for document checks. Obtain PO decisions and implementation approval before starting F05-T01 once its dependencies pass.
