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

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

### F03-R04 — One coherent personal snapshot

Use [F00](../F00-authentication-profile/design.md) for subject and clock. Strongly read Users with its version, timezone, preferences, age, gap and alarm state. Capture the request instant once. Compute D in that zone. Strongly Query Activities by verified partition from the earliest retained record through D inclusive (upper key D#~). Do not stop at 14 days, the latest rest date, an empty intermediate page or a client cursor. Follow every LastEvaluatedKey, keeping the same subject and upper bound. Never scan, use a public-page limit for analysis or persist recommendations.

Read Users again strongly. All participating writes must update its version transactionally. If the versions differ, discard all pages and retry from the first read once with the same instant. A second drift returns 409 stale_state. Multiple Query pages alone do not constitute an atomic snapshot. Prevent mixed reads by rejecting incomplete or invalid records, mismatched partition or keys, duplicate IDs and nonadvancing cursors. Return 503 unavailable on corruption, read failure or insufficient time to finish. Approved operational guard is at most 100 service pages per attempt with a one-second remaining execution reserve. Exceeding the guard requires review of a future exact projection strategy. Never silently shorten history. Do not cache or mutate data across invocations.

Build History from every valid entry through D. Project all effective [E1 confirmations and answers](../F02-recommendation-engine/design.md), including older records and answered items. Supply the same immutable snapshot to summarize, continuity and recommend. Derive indicators and decisions on demand. No approximation of lifetime eligibility, no missing-data defaults and no inference of recovery.

### F03-R05 — Dashboard response

[Dashboard](../../docs/openapi.json) returns the snapshot version, timezone, local reference date and exactly one Timeline and Decision. The decision repeats the same reference date and targets the next calendar day. Timeline.days has 14 entries from D−13 through D, each with all its Record details in ascending ID order, physical sessions, rests and active/rest/unknown state. An empty date has an empty entries array. Mixed dates are active. Omit records outside these dates here, but include older actionable question locators in the recommendation.

Use accepted F03-R01–03 totals. Return all four keys in by_type including zero counts. types lists observed physical types sorted by identifier. Distinguish rest_days from rest_entries. applicable and measured count sessions, km is a known subtotal serialized as decimal text and omitted when measured is zero. A missing distance never becomes zero. Use the same rule on each type and the total. Include both descriptive runs through continuity. No ratio, score or personal identity is added.

An empty log returns 200 with fourteen unknown days, zero counts and runs, absent distances, no observed types and insufficient_history. Never return a partial dashboard, including on estimated serialized output above the approved 2 MiB limit (503). Refresh after writes and at local day changes. A later independent GET can observe a newer version than the mutation receipt.

### Verification cases

Each row uses the setup and expected result in [requirements](requirements.md). See [tasks](tasks.md) for commands.

| Case | Criterion | Setup and procedure |
|---|---|---|
| F03-TC07 | F03-R04-AC01 | Stub: place the only old tai chi and a mild report on the final Query page. Resolve the report and verify eligibility. Assert no scan, range truncation or cross-user key. |
| F03-TC08 | F03-R04-AC02 | Stub: change Users version between reads twice, simulate a failed page, malformed record and exhausted budget. Check 409 or 503 with no dashboard. |
| F03-TC09 | F03-R05-AC01 | HTTP: reuse F03-TC01–06, compare all fields including measured versus applicable counts, absent distance, last-day details and day order. Recheck after edit, move and delete. |

## IMP-03.1 — Frontend design

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Task ledger](tasks.md) · [OpenAPI 0.2.0](../../docs/openapi.json)

### F03-R06 · RhythmStrip and DayDetail

Implement the [signature component](../DESIGN.md) with the [shared props and event](../ui-integration.md). Each Day is keyed by date. Preserve server order, state, sessions, rests and all entries including mixed days. Controlled selectedDate belongs to the parent. Selecting a day updates the in-page region without a fetch or navigation. Show “Descanso registrado” for each rest, “Sin información” only for an unknown day, session minutes per entry and all supplied perceptions. “Añadir un registro” opens [F01](../F01-activity-logging/design.md) at the selected date. A preview is explicitly illustrative and has no inert button semantics.

### F03-R07 · Consistent projections

Inicio shows the server range, greeting with fictional alias, latest recorded date with all its entries, total.minutes, total.sessions, active_days and types as supplied. The number of observed types may be rendered as the length of the returned distinct list. No order within a date implies a time of day. Put [the safety panel](../F02-recommendation-engine/design.md) in the reserved column or accessible mobile position.

Historial uses exactly the same version. Expose total time, sessions, active_days, rest_days and unknown_days. Label rest_entries separately from days. List all four by_type totals, including zeros, observed types and descriptive trailing_run and longest_run without targets or rewards. Use server minutes as labelled values, not a new score. Where measured is positive show km and “Distancia registrada en … de … sesiones” with measured and applicable. Missing means “Sin distancia registrada” for applicable sessions, otherwise omit. Render km with Spanish decimal separator without losing digits.

Show groups newest day first with stable actions per Record. Keep selection on refresh only if the same instance and day remain. Do not merge entries from earlier versions. Empty means no entries in the returned fortnight, including rests. Explain “No hay registros en estas dos semanas.” Offer registration. Keep the fourteen unknown dates and the actual guidance. Failed loading has its own retry state. No personal history pagination until IMP-04.

### Frontend verification cases

Use [the browser protocol](../browser-verification.md) and the linked criterion as the observable pass condition. Isolated fault cases supplement actual integrated flows.

| Case | Criterion | Setup and action |
|---|---|---|
| F03-TC10 | F03-R06-AC01 | Inspect Carlos’s two sessions on Dec 2, rests on Dec 3 and 9 and missing Dec 6. Add rest to an active day and verify all entries, active state and legend. |
| F03-TC11 | F03-R06-AC02 | Click or tab through all 14 buttons and select via Space/Enter. Test dense stacks and six-digit minutes at 320. Inspect labels, highlighted date, selection and full detail. |
| F03-TC12 | F03-R07-AC01 | Assert all fixture numbers against the oracle and API, including the four rows and continuity fields. Compare home and history after every mutation. |
| F03-TC13 | F03-R07-AC02 | Add a 1.25 km walk to an unmeasured walking day and one rest. Check km and measured/applicable against response, mixed state and separate edit/delete targets. |
| F03-TC14 | F03-R07-AC03 | Remove all four Luis rows, inspect 14 unknown days, use add from one day, move it and change profile by new selection. Compare with a failed initial load. |

# IMP-04.1 · Personal integration design

Draft awaiting PO review. [Requirements](requirements.md) · [Shared design](../personal-integration.md) · [Tasks](tasks.md)

### F03-R08 · Coherent dashboard

Map Profile and Dashboard to the same overview and rhythm inputs used by demo. Verify matching owner context, state_version, timezone and reference_date, timeline days D−13 through D and recommendation for D+1. Reload on drift. Activity details retain individual minutes, rest, gaps and confirmation context. Use the complete server projection for the two-week indicators and guidance even before loading any history page. Dashboard may include questions based on older history. Do not reconstruct it from the listing. Preserve alarm priority on slow, failed and empty views.

### F03-R09 · Full personal history

Place “Todos los registros” after the recent rhythm with a distinct scope and “Cargar más” action. Start without bounds for all retained history. Optional inclusive from and to must be real civil dates in order. Send limit from 1 through 100 (default 25). Preserve the server’s descending activity_date then activity_id order. Use Page.state_version, items and optional next_cursor. Record contains activity_id, revision, entry and optional confirmation. Use the opaque, URL-encoded cursor only with the identical subject, generation, version, range and limit. Omit absent parameters. Never infer completion from a short page. Stop when next_cursor is absent.

Prevent duplicate loads. Reject duplicate records, nonadvancing cursors, malformed pages and mixed-version appends. On a transport error retain validated same-chain rows, label partial loading and retry that page only. Reset from the first page after 409, invalid cursor, filter change, mutation or owner change. Drop obsolete details. Keep empty, unavailable and exhausted states distinct. Announce new rows, preserve keyboard position and expose each record’s edit, delete and applicable correction commands, including outside the visible fortnight. Never use a demo replay limit or treat an unloaded record as a rest.

### Personal verification cases

Use the [verification protocol](../personal-verification.md). Each linked criterion supplies the required outcome. Local doubles exercise client transitions. Repeat service-dependent behavior with real boundaries under F00-T17. Isolated fault injection remains labelled separately.

| Case | Criterion | Environment | Setup and action | Required observation |
| --- | --- | --- | --- | --- |
| F03-TC15 | F03-R08-AC01 | Local + live | Compare server totals, mixed days, rest, gaps, long values and selected detail in both modes. Include empty history and old data outside D−13. | The same chronological 14 days, individual sessions and supplied indicators appear in both views. |
| F03-TC16 | F03-R08-AC02 | Local + live | Deliver malformed and out-of-order snapshots, 409 and 503. Verify accessible recovery and coherent version, date and zone. | No mixed-version analytics or fabricated empty result. Refresh invalidated views from the server. |
| F03-TC17 | F03-R09-AC01 | Local + live | Traverse 101 records with limits 1, 25 and 100. Split same-date records, test inclusive ranges, empty and final pages. | Display each row once in returned order through the final page, independently of the fortnight. |
| F03-TC18 | F03-R09-AC02 | Local + live | Change version between pages, change filters, inject a repeated cursor, 422 and transport loss. Verify safe restart and focus. | Discard invalid chains. Never append mixed versions or leak cursors across users. |
