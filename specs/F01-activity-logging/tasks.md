# F01 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Acceptance pending. Dependencies require verification. Include mapped tests with each change.

## F01-T01 — Define the profile projection, local calendar and record validators

- State — VERIFIED
- Depends on — None
- Review — L1, L2
- Completion — all linked criteria pass and evidence is recorded.

## F01-T02 — Implement immutable history changes and revision checks

- State — VERIFIED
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

Implementation approved. PO acceptance pending.

- **F01-T01** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f01.py` → 6 passed. TC01–06. ZoneInfo initially found zero zones and failed for America/Bogota. Added tzdata 2026.6 on Windows only using uv add --python 3.13. Midnight and DST passed.

- **F01-T02** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f01.py` → 8 passed. TC07–08 and TC04 as-of regression passed. Next: analytics and demo templates.

### Final review gate

All listed tasks VERIFIED. The [locked regression](../README.md) passed on this revision. No remaining implementation blocker. Await PO review and acceptance of IMP-01.
