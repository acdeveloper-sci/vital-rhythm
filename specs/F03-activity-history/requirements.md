# F03 — History and rhythm indicators

IMP-01.1 · P0 domain slice · Draft for PO review. [Design](design.md) · [Tasks](tasks.md)

As a reader of my log, I want to distinguish activity, recorded rest and missing days and see what contributed to my totals.

Provide pure daily detail, distribution, indicators and facts for F02. Chart layout, navigation and data retrieval are deferred.

## Decision boundary

Source IDs identify baseline constraints. All operational refinements below and criteria that use them are conditional on PO approval.

- **H1 — Proposed indicator conventions.** Report both rest entry count and rest-only day count. Expose partial distance as a known subtotal plus recorded and applicable counts. Show no distance value if none was supplied. This keeps omitted distances distinct from zero.
- **H2 — Proposed regularity.** Return the active day count, the trailing active run through D and the longest active run inside the display window. An unknown date interrupts observed continuity without implying actual inactivity. Use session counts for distribution and distinct physical types for variety. No health index.

## F03-R01 — Daily timeline

Source — F03.01–02, F03.06, AI-DEC-006

When supplied with reference D, the domain shall return fourteen chronological days D−13 through D with every included record.

| Criterion | Given | When | Then |
|---|---|---|---|
| F03-R01-AC01 | Active, rest-only, mixed and empty dates | Classify each day | Physical beats rest, rest beats unknown. The three day counts sum to 14 |
| F03-R01-AC02 | No data or entries outside the window | Request detail | Produce all 14 buckets, retaining older history separately |

## F03-R02 — Measured totals

Source — F03.03–06, F01.06

When aggregating, the domain shall sum physical sessions and their minutes individually and distinguish missing distance from measured distance.

| Criterion | Given | When | Then |
|---|---|---|---|
| F03-R02-AC01 | A walk of 20 min with 1.2 km, a walk of 10 without km, a jog of 15 with 0.8 and rest | Aggregate the period | 45 min, 3 sessions, 2 types, walk 2 and jog 1, 2.0 km known for 2 of 3 applicable sessions, 1 rest entry |
| F03-R02-AC02 | A revised snapshot | Recompute | Only current records contribute to detail, counts and totals |

## F03-R03 — Observed continuity and history

Source — F03.05, F02, AI-DEC-006

When deriving context, the domain shall distinguish recent frequencies from last known activity across the full available past.

| Criterion | Given | When | Then |
|---|---|---|---|
| F03-R03-AC01 | Activity on D−4, D−3 and D, rest D−1, unknown D−2 | Compute regularity | 3 active days, longest run 2, trailing run 1 under H2 |
| F03-R03-AC02 | Sessions at D−14, −13, −7, −6, −3, −2 and 0 | Build the 3, 7 and 14 day facts | 2, 4 and 6 physical sessions respectively. The D−14 type remains historically known |
