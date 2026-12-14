# F02 — Domain tasks

IMP-01.1 · [Requirements](requirements.md) · [Design](design.md) · [Execution order](../README.md#domain-boundary)

Implementation gate and acceptance pending PO decision for every task. Resolve listed proposals first. Dependencies refer to verified tasks. Include the mapped tests with each change.

## F02-T01 — Define a validated immutable parameter set and evaluation context

- State — PENDING
- Depends on — F03-T02
- Review — E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T02 — Implement safety, check-in and evidence gates

- State — PENDING
- Depends on — F02-T01
- Review — E1–E3
- Completion — all linked criteria pass and evidence is recorded.

## F02-T03 — Implement eligibility, scoring, selection and duration

- State — PENDING
- Depends on — F02-T02
- Review — E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T04 — Assemble explanations and deterministic results

- State — PENDING
- Depends on — F02-T03
- Review — E2, E4
- Completion — all linked criteria pass and evidence is recorded.

## F02-T05 — Run longitudinal and sensitivity experiments and report results

- State — PENDING
- Depends on — F02-T04, F05-T02
- Review — Experiment protocol
- Completion — all linked criteria pass and evidence is recorded.

## Trace and execution history

From backend run `uv run --locked --python 3.13 pytest -q tests/domain/test_f02.py` (planned). Use case IDs in test names or parametrization. Append a row per run with command, environment, date, revision, outcome and sanitized evidence. Keep failures.

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F02-R01 | F02-R01-AC01 | F02-T01 | F02-TC01 | Not run |
| F02-R01 | F02-R01-AC02 | F02-T01 | F02-TC02 | Not run |
| F02-R02 | F02-R02-AC01 | F02-T02 | F02-TC03 | Not run |
| F02-R02 | F02-R02-AC02 | F02-T02 | F02-TC04 | Not run |
| F02-R03 | F02-R03-AC01 | F02-T02 | F02-TC05 | Not run |
| F02-R03 | F02-R03-AC02 | F02-T02 | F02-TC06 | Not run |
| F02-R04 | F02-R04-AC01 | F02-T02 | F02-TC07 | Not run |
| F02-R04 | F02-R04-AC02 | F02-T02 | F02-TC08 | Not run |
| F02-R05 | F02-R05-AC01 | F02-T03 | F02-TC09 | Not run |
| F02-R05 | F02-R05-AC02 | F02-T03 | F02-TC10 | Not run |
| F02-R06 | F02-R06-AC01 | F02-T03 | F02-TC11 | Not run |
| F02-R07 | F02-R07-AC01 | F02-T03 | F02-TC12 | Not run |
| F02-R07 | F02-R07-AC02 | F02-T03 | F02-TC13 | Not run |
| F02-R08 | F02-R08-AC01 | F02-T04 | F02-TC14 | Not run |
| F02-R08 | F02-R08-AC02 | F02-T04 | F02-TC15 | Not run |
| F02-R09 | F02-R09-AC01 | F02-T05 | F02-TC16 | Not run |
| F02-R09 | F02-R09-AC02 | F02-T05 | F02-TC17 | Not run |

## Checkpoint — 2026-12-13 (UTC−05:00)

Draft prepared for review. All tasks PENDING. No domain code or test runs. See the [index](../README.md) for document checks. Obtain PO decisions and implementation approval before starting F02-T01 once its dependencies pass.
