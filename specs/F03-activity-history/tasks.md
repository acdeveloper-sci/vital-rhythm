# F03 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Acceptance pending. Dependencies require verification. Include mapped tests with each change.

## F03-T01 — Build daily classification, detail and totals

- State — VERIFIED
- Depends on — F01-T02
- Review — H1
- Completion — all linked criteria pass and evidence is recorded.

## F03-T02 — Derive continuity and engine facts from the same snapshot

- State — VERIFIED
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

Implementation approved. PO acceptance pending.

- **F03-T01** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f03.py` → 4 passed. TC01–04 covered mixed dates, boundaries, distance and edits.

- **F03-T02** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f03.py` → 6 passed. Initial 5 passed, TC06 failed on duplicate test ID. Assigned the older record a distinct ID and reran successfully. Next: F02-T01.

### Final review gate

All listed tasks VERIFIED. The [locked regression](../README.md) passed on this revision. No remaining implementation blocker. Await PO review and acceptance of IMP-01.
