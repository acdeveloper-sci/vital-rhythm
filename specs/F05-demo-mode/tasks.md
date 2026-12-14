# F05 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Acceptance pending. Dependencies require verification. Include mapped tests with each change.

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

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f05.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F05-R01 | F05-R01-AC01 | F05-T01 | F05-TC01 | Not run |
| F05-R01 | F05-R01-AC02 | F05-T01 | F05-TC02 | Not run |
| F05-R02 | F05-R02-AC01 | F05-T01 | F05-TC03 | Not run |
| F05-R03 | F05-R03-AC01 | F05-T02 | F05-TC04 | Not run |
| F05-R03 | F05-R03-AC02 | F05-T02 | F05-TC05 | Not run |
| F05-R03 | F05-R03-AC03 | F05-T02 | F05-TC06 | Not run |

## Checkpoint — 2026-12-13 (UTC−05:00)

PO approved all listed decisions and tasks on 2026-12-13 following review of `28861a8`, including revised E1. Start in dependency order after baseline commit. No tests run yet.
