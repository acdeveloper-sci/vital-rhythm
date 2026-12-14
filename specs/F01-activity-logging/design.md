# F01 — Activity records and local dates design

[Requirements](requirements.md) · [Task and evidence ledger](tasks.md) · [Shared boundary](../README.md#domain-boundary)

PO approved this design on 2026-12-13 with the decisions in requirements.md.

## Values and validation

F01-R01 — project a validated F00 profile into `ProfileFacts(age_years, preferred_types, timezone)`. A set of physical type IDs carries no implied preference order. The caller supplies a context already isolated to one owner or fictional instance. Neither an account identifier nor an email or display name is required by the engine.

F01-R02 — `local_day(aware_instant, zone) → date` resolves D once at the boundary using supplied time-zone rules. Reject an unknown zone or unavailable rules explicitly. Domain calculations receive dates only. Use Gregorian ISO YYYY-MM-DD at input and date arithmetic internally. Validate writes against local today, independently of an earlier as-of evaluation. The zone database on Windows must be verified before choosing a provider. No dependency is assumed.

F01-R03 — `validate(record, today) → Entry or errors`. Entry has an opaque nonempty stable ID, revision token, local date and one of the following exact type IDs. Approved strict field rules follow L1.

| Type | duration_minutes | distance_km | effort and discomfort |
|---|---|---|---|
| walk, light_jog | Required integer > 0 | Optional finite decimal > 0 | Both required |
| calisthenics, tai_chi | Required integer > 0 | Absent | Both required |
| rest | Absent | Absent | Both absent |

Effort is one of gentle, normal, intense. Discomfort is one of none, mild, moderate, severe. Never coerce a missing value to none. Reject unknown types, extra fields and missing required fields. Return stable field and reason codes without echoing personal values. An invalid snapshot cannot reach scoring.

## Changes

F01-R04 — `apply(snapshot, command, today) → new snapshot or error`. Add receives a fresh ID. Get, replace and remove locate by original date and ID within the supplied snapshot. Mutations also compare the expected revision. Replacement keeps the ID and supplies a fresh revision even on a date change. Validate the entire change before producing the new value. Distinguish absent locator, duplicate ID, revision conflict and invalid fields. Do not deduplicate based on date or content.

Keep all dates. Canonical detail order is date then stable ID, never an assertion about time of day. Recompute [F03](../F03-activity-history/design.md) and [F02](../F02-recommendation-engine/design.md) from the new snapshot. A removed or replaced record cannot carry its old confirmation into a new decision. The pure transition does not guarantee concurrent storage writes.

## Test cases

Use synthetic inputs and the linked acceptance criteria as pass conditions.

| Case | Criterion | Exercise |
|---|---|---|
| F01-TC01 | F01-R01-AC01 | Use age 68 and America/Bogota with walk and tai chi, then no favourites. Inspect the projection for identity fields. |
| F01-TC02 | F01-R01-AC02 | Parameterize zero, negative, boolean or fractional years, repeated or unknown favourites, rest, absent fields and an unknown zone. |
| F01-TC03 | F01-R02-AC01 | At 2026-12-14T04:59Z in America/Bogota accept Dec 13 and reject Dec 14. At 05:00Z accept Dec 14. Try 2024-02-29 and invalid 2025-02-29. |
| F01-TC04 | F01-R02-AC02 | Cross the New York spring transition from 2026-03-08 to Mar 9. Check one calendar day despite 23 elapsed hours. Move D behind an existing entry and check exclusion only. |
| F01-TC05 | F01-R03-AC01 | Cross every physical type with all three efforts and four discomfort levels. Check absent distance, then 1.25 km. |
| F01-TC06 | F01-R03-AC02 | Try every physical field on rest, missing effort or discomfort, unknown enums, nulls, 0, negatives, true, nonfinite values, numeric strings and fractional minutes. |
| F01-TC07 | F01-R04-AC01 | Add separately at D, move the first to D−14, remove the second. Compare before and after snapshots by ID. |
| F01-TC08 | F01-R04-AC02 | Reuse an ID across dates. Replay an old revision after a successful edit. Try a missing ID, wrong original date and a move to tomorrow. |
