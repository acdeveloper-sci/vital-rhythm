# F03 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Acceptance pending. Dependencies require verification. Include mapped tests with each change.

## F03-T01 — Build daily classification, detail and totals

- State — PENDING
- Depends on — F01-T02
- Review — H1
- Completion — all linked criteria pass and evidence is recorded.

## F03-T02 — Derive continuity and engine facts from the same snapshot

- State — PENDING
- Depends on — F03-T01
- Review — H2
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f03.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F03-R01 | F03-R01-AC01 | F03-T01 | F03-TC01 | Not run |
| F03-R01 | F03-R01-AC02 | F03-T01 | F03-TC02 | Not run |
| F03-R02 | F03-R02-AC01 | F03-T01 | F03-TC03 | Not run |
| F03-R02 | F03-R02-AC02 | F03-T01 | F03-TC04 | Not run |
| F03-R03 | F03-R03-AC01 | F03-T02 | F03-TC05 | Not run |
| F03-R03 | F03-R03-AC02 | F03-T02 | F03-TC06 | Not run |

## Checkpoint — 2026-12-13 (UTC−05:00)

PO approved all listed decisions and tasks on 2026-12-13 following review of `28861a8`, including revised E1. Start in dependency order after baseline commit. No tests run yet.
