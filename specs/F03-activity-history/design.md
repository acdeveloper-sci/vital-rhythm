# F03 — History and rhythm indicators design

[Requirements](requirements.md) · [Task and evidence ledger](tasks.md) · [Shared boundary](../README.md#domain-boundary)

PO approved this design on 2026-12-13 with the decisions in requirements.md.

## One projection, two consumers

Use [F01 entries](../F01-activity-logging/design.md) from one validated snapshot. `summarize(entries, D) → Timeline` and `facts(entries, D, windows) → HistoryFacts` are pure. Invalid snapshots return validation errors. Empty history is valid. Windows are inclusive local dates [D−(k−1), D]. Future records cannot influence any output. Display length is always 14, independent of engine experiments.

### F03-R01 — Days

Emit exactly one Day per date, oldest first. Each carries the date, all details in canonical order, a physical session count and a rest count. Classify as active if any physical entry exists, otherwise rest if there is an explicit rest, otherwise unknown. Keep rest entries visible even on active dates.

### F03-R02 — Totals

For every physical type collect session count, duration sum and known distance subtotal where applicable. The distribution is counts by type including zeros. Sum these counts and minutes, count nonzero types and retain the set of those types. Track applicable and measured session counts alongside kilometres. Add using decimal arithmetic. No measurements means absent distance even if other totals are zero. Sum rest entries independently of the three disjoint day counts. All totals are over displayed days only.

### F03-R03 — Facts for the engine

Regularity follows H2. Count each active date once per run. Empty histories have run lengths zero. For the [engine](../F02-recommendation-engine/design.md), return physical session counts per type and distinct active dates per requested window, recent intense count, qualifying duration samples by type and dated discomfort records for safety review. Keep the latest recorded day with all its entries, latest physical day with all its types and latest physical date per type through D, including older history. No last date means absent, never zero days elapsed. Unknown dates do not provide recovery evidence.

A caller must supply complete as-of history or demonstrably equivalent facts. Reject a snapshot declared truncated rather than interpreting unseen history as absence. Recompute after each change without cached totals.

## Test cases

Use synthetic inputs and the linked acceptance criteria as pass conditions.

| Case | Criterion | Exercise |
|---|---|---|
| F03-TC01 | F03-R01-AC01 | Use two sessions and rest on D, two rests on D−1 and no other records. Expect 1 active, 1 rest-only, 12 unknown and all five details. |
| F03-TC02 | F03-R01-AC02 | Test empty history, then one session each at D−14, D−13, D and D+1 in an as-of snapshot. Only D−13 and D contribute. |
| F03-TC03 | F03-R02-AC01 | Run the example on one date. Remove the two measured distances and require absent km. Check rest-only and empty totals. |
| F03-TC04 | F03-R02-AC02 | Edit 20 to 25 in the example, expect 50 minutes. Delete the jog, expect 35 and only walking. Compare to rebuilding from scratch. |
| F03-TC05 | F03-R03-AC01 | Remove the D entry. Trailing becomes 0, last recorded date D−1 differs from last physical date D−3. |
| F03-TC06 | F03-R03-AC02 | Use only tai chi at −14, otherwise walks. Verify last dates per type and missing days. Reverse input order and compare complete results. |
