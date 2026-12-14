# F01 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Acceptance pending. Dependencies require verification. Include mapped tests with each change.

## F01-T01 — Define the profile projection, local calendar and record validators

- State — PENDING
- Depends on — None
- Review — L1, L2
- Completion — all linked criteria pass and evidence is recorded.

## F01-T02 — Implement immutable history changes and revision checks

- State — PENDING
- Depends on — F01-T01
- Review — L3
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f01.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F01-R01 | F01-R01-AC01 | F01-T01 | F01-TC01 | Not run |
| F01-R01 | F01-R01-AC02 | F01-T01 | F01-TC02 | Not run |
| F01-R02 | F01-R02-AC01 | F01-T01 | F01-TC03 | Not run |
| F01-R02 | F01-R02-AC02 | F01-T01 | F01-TC04 | Not run |
| F01-R03 | F01-R03-AC01 | F01-T01 | F01-TC05 | Not run |
| F01-R03 | F01-R03-AC02 | F01-T01 | F01-TC06 | Not run |
| F01-R04 | F01-R04-AC01 | F01-T02 | F01-TC07 | Not run |
| F01-R04 | F01-R04-AC02 | F01-T02 | F01-TC08 | Not run |

## Checkpoint — 2026-12-13 (UTC−05:00)

PO approved all listed decisions and tasks on 2026-12-13 following review of `28861a8`, including revised E1. Start in dependency order after baseline commit. No tests run yet.
