# F02 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation approved by the PO on 2026-12-13. Acceptance pending. Dependencies require verification. Include mapped tests with each change.

## F02-T01 — Define a validated immutable parameter set and evaluation context

- State — VERIFIED
- Depends on — F03-T02
- Review — E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T02 — Implement safety, check-in and evidence gates

- State — VERIFIED
- Depends on — F02-T01
- Review — E1–E3
- Completion — all linked criteria pass and evidence is recorded.

## F02-T03 — Implement eligibility, scoring, selection and duration

- State — VERIFIED
- Depends on — F02-T02
- Review — E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T04 — Assemble explanations and deterministic results

- State — VERIFIED
- Depends on — F02-T03
- Review — E2, E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T05 — Run longitudinal and sensitivity experiments and report results

- State — PENDING
- Depends on — F02-T04, F05-T02
- Review — Experiment protocol
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f02.py`. Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F02-R01 | F02-R01-AC01 | F02-T01 | F02-TC01 | See F02-T01 below |
| F02-R01 | F02-R01-AC02 | F02-T01 | F02-TC02 | See F02-T01 below |
| F02-R02 | F02-R02-AC01 | F02-T02 | F02-TC03 | See F02-T02 below |
| F02-R02 | F02-R02-AC02 | F02-T02 | F02-TC04 | See F02-T02 below |
| F02-R03 | F02-R03-AC01 | F02-T02 | F02-TC05 | See F02-T02 below |
| F02-R03 | F02-R03-AC02 | F02-T02 | F02-TC06 | See F02-T02 below |
| F02-R04 | F02-R04-AC01 | F02-T02 | F02-TC07 | See F02-T02 below |
| F02-R04 | F02-R04-AC02 | F02-T02 | F02-TC08 | See F02-T02 below |
| F02-R05 | F02-R05-AC01 | F02-T03 | F02-TC09 | See F02-T03 below |
| F02-R05 | F02-R05-AC02 | F02-T03 | F02-TC10 | See F02-T03 below |
| F02-R06 | F02-R06-AC01 | F02-T03 | F02-TC11 | See F02-T03 below |
| F02-R07 | F02-R07-AC01 | F02-T03 | F02-TC12 | See F02-T03 below |
| F02-R07 | F02-R07-AC02 | F02-T03 | F02-TC13 | See F02-T03 below |
| F02-R08 | F02-R08-AC01 | F02-T04 | F02-TC14 | See F02-T04 below |
| F02-R08 | F02-R08-AC02 | F02-T04 | F02-TC15 | See F02-T04 below |
| F02-R09 | F02-R09-AC01 | F02-T05 | F02-TC16 | Not run |
| F02-R09 | F02-R09-AC02 | F02-T05 | F02-TC17 | Not run |

## Checkpoint — 2026-12-13 (UTC−05:00)

Implementation approved. PO acceptance pending.

- **F02-T01** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 2 passed. TC01–02 checked all metadata, protected thresholds and invalid variants.

- **F02-T02** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 8 passed. TC03–08 passed, including E1 rollover, separate reports, revision invalidation, conflicts, holds and alarm precedence.

- **F02-T03** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 13 passed. TC09–13 checked exact scores, missing terms, tie keys and median references including half minutes.

- **F02-T04** — Windows x64, CPython 3.13.13, 2026-12-13, task commit. From backend: `.venv/Scripts/python.exe -m pytest -q tests/domain/test_f02.py` → 16 passed. TC13–15 confirmed holds bypass ranking, 100 permutations, preference changes and corrections. All 33 current domain tests passed via .venv/Scripts/python.exe -m pytest -q tests/domain. Next: F05-T02.
