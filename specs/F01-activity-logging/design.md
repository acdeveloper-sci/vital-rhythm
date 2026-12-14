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

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

### F01-R05 — Storage and creation

Apply the [shared write protocol](../F00-authentication-profile/design.md). Activities has user_id = verified sub and activity_key = YYYY-MM-DD#activity_id. Never query an unscoped ID. Store activity_id, activity_date, activity_type, applicable duration_minutes, distance_km, effort and discomfort, revision, created_at and updated_at. The only extra per-record state is the [bounded E1 data](../F02-recommendation-engine/design.md). No redundant counters or persisted derived recommendations.

Map Entry from the [contract](../../docs/openapi.json) to F01-R03. The transport converts activity_type to Activity or Rest, duration_minutes to minutes, distance_km to Decimal km, and perception strings to enums. Keep omitted fields absent. Use a lookahead-free positive decimal pattern plus Decimal checks. Store kilometres as decimal numbers, never binary floats. Emit ordinary decimal strings with insignificant fractional zeros and a trailing point removed. A rest has only activity_type and activity_date inside Entry. Future writes fail 422 in the profile zone. No user-selected upper history cutoff.

Generate a personal activity_id as lowercase a + decimal post-write state_version + hyphen + 32 lowercase random UUID hex digits. Never accept a create ID. The increasing version prevents recycling even if random bytes repeat. IDs survive date changes. Create at revision 1 with conditional Put requiring an absent destination plus conditional Users update in [one TransactWriteItems call](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html). Two records on one date may have identical physical values. Only the request identity deduplicates. Return 201 Mutation, containing the new version and locator. Never use a mutable process-local idempotency store.

### F01-R06 — List and pagination

GET activities defaults to all retained dates, including records now beyond D after travel. These stay available for correction but are excluded from dashboard calculations. Optional from/to bounds are inclusive and ordered. Query the caller partition with descending sort key. For a bounded range use the lower date prefix and an upper suffix sorting after all legal IDs (for example #~). Use one-sided conditions if only one bound is given. Limit defaults to 25 and ranges from 1 through 100. Validate the original local date even when the caller knows the ID.

Approved cursor is unpadded base64url of compact JSON [state_version,from-or-null,to-or-null,limit,last_date,last_id]. It confers no authority. Decode and type-check all six fields, reject changed filters, out-of-range or missing anchor and malformed cursors with 422. Require current version or return stale_state. Verify anchor by scoped strong GetItem. Reconstruct ExclusiveStartKey with the verified sub, never a supplied partition. Unknown foreign anchor is invalid even when the date is valid. Bracket page reads with matching Users versions as for [dashboard](../F03-activity-history/design.md). On drift invalidate the cursor. Restart listing from the first page.

Follow [Query pagination](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.Pagination.html) across service page boundaries even for empty intermediate pages. Fetch up to limit plus one matching record or exhaustion. Return the last emitted locator as cursor only if another item exists. Do not skip the lookahead. Page items carry their current revision and latest effective confirmation if any. Record order is independent of insertion order.

### F01-R07 — Locator and atomic mutation

PATCH and DELETE take the personal ID in the path, original_date and revision in the query and both shared headers. Reject demo IDs. PATCH replaces the editable Entry atomically, so removing km or switching to rest leaves no stale fields. Preserve ID and creation timestamp, increase record revision even for a date-only edit, clear confirmations and refresh updated_at. Any activity change invalidates the gap answer. Apply the domain validation and revision rules before submission.

| Operation | Activities actions in the same transaction as the conditional Users update |
|---|---|
| Same date | Conditional Put at the original key requiring existing ID and matching revision |
| Date move | Conditional Delete of that original item and conditional Put at the absent new key. Never operate twice on one key |
| Delete | Conditional Delete requiring existing ID and revision, returning 200 Removed with the deleted ID and new state version |

Never issue a separate unguarded copy, overwrite or cleanup. A destination collision returns 409 revision_conflict without changing either key. An older request version fails before lookup. A fresh lookup using a moved or deleted original locator returns 404. Deletion removes all embedded check-ins. Never resurrect its ID. Account-scoped commands may resolve just the addressed item and rely on the transaction for uniqueness. Only dashboard evaluation requires complete history.

### Verification cases

Each row uses the setup and expected result in [requirements](requirements.md). See [tasks](tasks.md) for commands.

| Case | Criterion | Setup and procedure |
|---|---|---|
| F01-TC09 | F01-R05-AC01 | HTTP + stub: race two copies at the same version, then submit identical content with a fresh version and key. Expect two distinct sessions in total. Change payload under the latest key and expect 409. |
| F01-TC10 | F01-R05-AC02 | HTTP: freeze 04:59Z and 05:00Z on Dec 14 in UTC−5. Check positive text including 0.001, rejecting zero and >3 decimals without regex lookahead. Check Dec 14 switches from 422 to valid. Exercise rest, both distance types, prohibited fields, nonpositive and excessive precision. |
| F01-TC11 | F01-R06-AC01 | Stub: return three Query pages with a service page smaller than requested. Traverse with limit 2, test an empty page, changed range, stale version and foreign locator. Verify ExclusiveStartKey always uses the caller’s partition. |
| F01-TC12 | F01-R07-AC01 | App + stub: inspect source Delete and destination Put with Users update in one transaction. Inject occupied destination, stale source and transient cancellation. Assert 409 or 503 as specified and unchanged original. |
| F01-TC13 | F01-R07-AC02 | HTTP + stub: check revision mismatch, wrong date and fresh missing locator. Verify confirmation invalidation on edit and removal on delete, then recompute dashboard. |

## IMP-03.1 — Frontend design

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Task ledger](tasks.md) · [OpenAPI 0.2.0](../../docs/openapi.json)

### F01-R08 · ActivityForm

Use the [form composition](../DESIGN.md) with date, Hoy/Ayer shortcuts, ActivityTypePicker, DurationField, optional distance, two segmented radio groups and a read-only preview of the actual draft. Give each group a legend. Provide direct minute input alongside step and preset buttons, never clamping silently. No free text or personal context. No unselected perception becomes a default answer. Edit uses the selected Record. Restore the exact original values including omitted distance.

| Label and wire type | Conditional fields | Validation |
|---|---|---|
| Caminata walk, Trote suave light_jog | Minutes, effort, discomfort, optional distance | Integer 1–999999 minutes. Optional km is positive decimal text up to 999999.999 with at most three fractional digits. Accept a single comma or point then normalize to point, without floating-point conversion. Reject zero, exponent, sign, ambiguous separators and invalid leading zeros. |
| Calistenia calisthenics, Tai-chi tai_chi | Minutes, effort, discomfort | Clear distance on transition. Never submit it. |
| Descanso rest | Only activity_date and activity_type | Remove all physical controls, errors, draft values and wire keys on transition. |

Send Suave, Normal, Intenso as gentle, normal, intense. Map Ninguna, Leve, Moderada, Intensa to none, mild, moderate, severe. Show the precautionary context for moderate or intense discomfort, never an automatic clearance control. Blank optional km is omitted. Validate required fields and [civil dates](../ui-integration.md) before sending. Use “Escribe los minutos como número entero positivo.” or a field-specific equivalent. Server validation remains authoritative.

### F01-R09 · Edit, move and delete

Compose DemoAdd with op add and entry. For DemoEdit use op edit with a full replacement entry and the original locator even when the date changes. DemoRemove uses op delete and the same locator. Parent owns the initial locator until response, never generates IDs or increments revisions. Require explicit “Guardar cambios” for edits and inline “¿Eliminar este registro?” identifying date and type with Cancelar and Eliminar. Cancellation and Escape do not append. Revalidate the locator against the current snapshot before dispatch. Stop and refresh on mismatch.

Delegate each intent to [F05](../F05-demo-mode/design.md). Update Inicio, Historial and Insights together after success. On edit focus the changed day, on deletion focus the surviving day heading. “Actividad guardada”, “Cambios guardados” or “Registro eliminado” appears only after confirmation. Offer “Ver historial”, “Volver al inicio” and, after creation, “Registrar otra”. Remove stale check-in controls when the corresponding entry disappears or changes. Leave all safety decisions to [F02](../F02-recommendation-engine/design.md).

### Frontend verification cases

Use [the browser protocol](../browser-verification.md) and the linked criterion as the observable pass condition. Isolated fault cases supplement actual integrated flows.

| Case | Criterion | Setup and action |
|---|---|---|
| F01-TC14 | F01-R08-AC01 | Submit each physical type and rest. Start with a measured walk, switch to Tai-chi then rest. Inspect last operation and visible fields. Repeat with missing perceptions. |
| F01-TC15 | F01-R08-AC02 | At D=2026-12-13 check Nov 30, Nov 29, Dec 12–14 and shortcuts. Include leap dates and month/year rollover in calendar tests. Reload after simulated midnight. |
| F01-TC16 | F01-R08-AC03 | Try minutes 0, 1, 999999, 1000000, 2.5 and empty. Try km blank, 0, 0,001, 999999.999, 1.0001 and 1e2. Inspect wire and invalid-submit request counts. |
| F01-TC17 | F01-R09-AC01 | Execute Carlos sequence in browser protocol. Separately move a same-day row to D−1 and verify ID, revision, new date, untouched sibling, cancelled delete then confirmed removal. |
| F01-TC18 | F01-R09-AC02 | Delay POST and activate submit twice with pointer/Enter. Interrupt, retry, then provoke invalid_replay with an obsolete revision. Inspect log length, corrected draft and announcements. |

# IMP-04.1 · Personal integration design

Draft awaiting PO review. [Requirements](requirements.md) · [Shared design](../personal-integration.md) · [Tasks](tasks.md)

### F01-R10 · Shared form, personal locator

The caller supplies a personal date policy to ActivityForm. Use the server reference_date D in the profile zone, with no D−13 minimum. “Hoy” and “Ayer” refer to D and D−1 only while current. Display the civil date in Spanish without converting it through an instant. Recheck D on return, rollover, zone change and before a stale submission. Preserve literal dates, including dates temporarily ahead of a changed local D. Do not permit a future entry on write.

Reuse conditional fields and bounds from F01-R08, including integer duration, positive optional distance as decimal text for walk and light_jog only, explicit effort and discomfort for each physical activity, and only activity_type and activity_date for rest. No artificial daily limit. Personal POST and PATCH send Entry directly without a replay envelope. Multiple rows on one day have separate actions and require explicit deletion confirmation. “Cancelar” and Escape make no write.

At edit or delete capture activity_id, revision and entry.activity_date as original_date from the chosen personal Record. Check subject, generation, version and locator before sending. Preserve the old date in the query on moves. A successful Mutation returns state_version, activity_id, revision and activity_date. Verify revision 1 on creation and the same ID with the next revision on edit. Removed returns state_version and activity_id. Drop obsolete confirmations and cursors. On confirmed change refresh both views, select the affected date where visible or return to its history context outside the fortnight. Restore a sensible heading if the last row disappeared. Never generate record IDs, carry answers across revisions or assume an HTTP failure means no change. Apply the [write protocol](../personal-integration.md).

### Personal verification cases

Use the [verification protocol](../personal-verification.md). Each linked criterion supplies the required outcome. Local doubles exercise client transitions. Repeat service-dependent behavior with real boundaries under F00-T17. Isolated fault injection remains labelled separately.

| Case | Criterion | Environment | Setup and action | Required observation |
| --- | --- | --- | --- | --- |
| F01-TC19 | F01-R10-AC01 | Local + live | Add all four types, measured and unmeasured travel, mixed rest and activity at D, D−13, D−14 and earlier. Try D+1 and a 33rd personal write. | Accept past dates beyond the visible fortnight and multiple sessions on D. Reject future dates and inapplicable fields. |
| F01-TC20 | F01-R10-AC02 | Local + live | Move one of two same-day rows across pages, check the sibling and invalidated answer. Cancel then confirm bodyless DELETE and retry after loss. | Only the intended ID changes. A move retains ID, advances revision and uses the old date. Confirm deletion separately. |
| F01-TC21 | F01-R10-AC03 | Local + live | Race edit against move and delete. Check form recovery, selected day, list, dashboard and Insights after reconciliation. | Stop, refresh current data and require a fresh action. No duplicate or stale details persist. |
