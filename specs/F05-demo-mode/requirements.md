# F05 — Fictional domain scenarios

IMP-01.1 · P0 domain slice · PO approved. [Design](design.md) · [Tasks](tasks.md)

As a visitor, I want to compare three routines, try changes and restore the original example without affecting anybody else.

Specify validated synthetic inputs and outcomes for the shared domain. Transport, browser storage and personal data access are outside this increment.

## Decision boundary

PO approved these constraints and decisions on 2026-12-13 after review of 28861a8.

- **M1 — Approved fixture version 1.** The three scenario identities and purposes are the product baseline. Ages, preferences, offsets, measurements and resulting test expectations below are approved examples based on DEMO-01–03 v0.1. Pin the test date to avoid calendar drift. A visitor supplies a local D through the boundary.
- **M2 — Approved reset.** Anchor D for one scenario instance, retain it for reset and discard changes and answers for that instance. Start a new instance to rebase dates. This makes reset reproducible across midnight.

## F05-R01 — Reproducible examples

Source — F05.02–03, F05.06, TDD §5

When given a scenario ID, version and D, the domain shall materialize a clearly fictional validated history using stable identities.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R01-AC01 | Three supported IDs and a fixed local day | Instantiate twice, then shift D by one | Same inputs reproduce all records. Shifting D moves dates by one day with unchanged offsets and IDs |
| F05-R01-AC02 | Malformed scenario or invalid record | Validate before use | Reject the complete input without a partial scenario |

## F05-R02 — Isolated changes

Source — F05.04–06, RNF06

When a visitor changes or resets one example, only that instance shall change.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R02-AC01 | Two independent copies and another scenario | Interleave add, edit, delete, check-in and reset | Other snapshots and the original template remain identical. Reset returns the exact baseline with no answers |

## F05-R03 — Shared computation

Source — F05.03–05, DEMO-01–03 (approved data)

When a valid example changes, the same F01, F03 and F02 contracts shall determine its new result.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R03-AC01 | Carlos | Aggregate, score and edit | Match the independent totals, exact scores, winner and historical duration in design |
| F05-R03-AC02 | Elena | Aggregate, then edit discomfort | Match totals and conservative effort gate. Moderate discomfort takes priority |
| F05-R03-AC03 | Luis | Aggregate, answer and reduce history | Match totals and gap, exercise both replies, then require general guidance after deletion |
