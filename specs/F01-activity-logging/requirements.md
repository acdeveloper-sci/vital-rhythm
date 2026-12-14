# F01 — Activity records and local dates

IMP-01.1 · P0 domain slice · PO approved. [Design](design.md) · [Tasks](tasks.md)

As a person keeping a log, I want to correct individual sessions without losing other entries or turning gaps into rest.

Own the in-memory record model and the minimum F00 projection needed by F02. Exclude account fields, access control, storage, transport and forms.

## Decision boundary

PO approved these constraints and decisions on 2026-12-13 after review of 28861a8.

- **L1 — Approved validation.** Use positive whole years and minutes, positive finite decimal kilometres, no implicit conversion from strings or booleans, no invented clinical cutoffs. Require both perceptions on physical sessions to avoid guessing safety facts. Allow an explicitly empty preference set (no favourites), reject missing preferences, duplicates and rest. Reject present but inapplicable fields, including nulls. Explicit conversion and technical limits belong at the future HTTP boundary.
- **L2 — Approved date policy.** Use an injected aware instant and a validated IANA zone. Preserve recorded civil dates on zone changes. A record now beyond the reference stays in history but is excluded from as-of calculations. Reject writes beyond local today. This avoids rewriting history during travel.
- **L3 — Approved identity.** Allow several explicit rest entries with distinct IDs, preserving corrections and mixed days. Count rest-only dates separately from rest records. Require original date plus ID and matching revision for edits and removals to prevent stale changes.

## F01-R01 — Minimal context

Source — F00.05–06, F02, TDD §§2–3, RNF06

When given a profile, the domain shall use only age in years, physical preferences and local zone. Age shall never prescribe effort or duration.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R01-AC01 | An age, zone and physical favourites | Project a profile | Keep exactly these fields and accept an explicit empty set under L1 |
| F01-R01-AC02 | Missing or invalid context | Validate before evaluation | Return a field error with no inferred defaults |

## F01-R02 — Civil dates

Source — F01.01–04, TDD §3, AI-DEC-006

When recording a session, the domain shall accept valid local calendar dates through today, including dates older than fourteen days.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R02-AC01 | An aware instant and zone | Resolve local today and validate dates | Accept today and earlier dates, reject tomorrow, malformed dates and a naive clock input |
| F01-R02-AC02 | A date near a clock or zone change | Re-evaluate as of another local day | Calendar offsets stay integral and stored dates remain unchanged under L2 |

## F01-R03 — Conditional session data

Source — F01.01–02, PRD §10

When a record is supplied, the domain shall enforce the activity-specific field contract before accepting it.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R03-AC01 | Each physical type | Validate with complete perceptions and minutes | Accept all four physical types. Only walking and light jogging allow optional kilometres |
| F01-R03-AC02 | A rest entry or invalid fields | Validate the approved change | Accept bare rest only. Reject invalid values with field errors and unchanged history |

## F01-R04 — Independent changes

Source — F01.03–06, TDD §3

When history changes, the domain shall retain other entries and expose the revised snapshot to all derived calculations.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R04-AC01 | Two identical sessions with different IDs and a rest on one day | Read, move one session across the window boundary and delete another | Three distinct entries initially, one copy of the moved ID and only rest left on the original date |
| F01-R04-AC02 | Duplicate identity, stale locator or invalid replacement | Attempt a change | Report conflict, missing entry or validation error without partial change |

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

As a person maintaining my history, I want reliable retries, corrections and a way to browse earlier records.

## F01-R05 — Creation and retries

Source — F01.01–04, RNF05, TDD §§3–5 · IMP-02.1

When an activity is added, the service shall validate it against local today and commit it at most once per submitted state version.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R05-AC01 | One valid submission sent twice | Race identical POSTs, retry after another write | Exactly one new ID. Immediate duplicate returns the original receipt. Old version cannot insert again |
| F01-R05-AC02 | Activity type matrix and timezone boundary | Submit valid and invalid examples | Only applicable fields accepted, including positive decimal text to three places. Tomorrow rejected, past dates allowed |

## F01-R06 — History pages

Source — F01.05, F03.06, TDD §3 · IMP-02.1

When listing personal activity, the service shall return stable reverse key order with bounded pages and complete locators.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R06-AC01 | Same-date rows plus older records | Follow every cursor with a fixed version | Each ID returned once, inclusive range respected, no cursor on final page |

## F01-R07 — Revision-safe changes

Source — F01.05–06, L3, TDD §3 · IMP-02.1

When a mutation targets an existing record, the service shall match its original locator and revision and atomically publish a new state or leave the old state intact.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R07-AC01 | Concurrent edit, date move and deletion | Submit with identical starting version and revision | One winner. A move preserves ID, increments revision and leaves exactly one key. A cancelled transaction changes neither table |
| F01-R07-AC02 | Deletion, stale retry and recreation | Correct same-day fields, delete and re-add identical content | Receipt replay never repeats the write. Fresh record has a different ID and no inherited answer |

## IMP-03.1 — Frontend increment

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

As a visitor, I want to record and correct fictional activities without losing an earlier entry or accidentally entering real personal information.

[Shared visual specification](../DESIGN.md) · [Integration](../ui-integration.md) · [Browser gate](../browser-verification.md)

## F01-R08 — Conditional demo entry

Source — F01.01–04, F05.04, UX-04, UX-07, UX-09, RNF02, RNF04, RNF06

When a visitor prepares a fictional record, the form shall submit only applicable, valid Entry fields.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R08-AC01 | Each activity and explicit rest | Switch types before saving | Physical types require duration, effort and discomfort. Only walking and jogging allow optional distance. Rest sends date and type alone. Hidden inputs never leak. |
| F01-R08-AC02 | Anchored session near midnight | Pick Hoy, Ayer, D−13, D−14, invalid leap day and D+1 | Only real dates D−13 through D pass in demo. Spanish labels retain the same civil day across reload and zone differences. |
| F01-R08-AC03 | Duration and optional distance | Exercise valid boundaries and malformed numbers | Positive whole minutes and positive decimal text respect wire bounds. Inline Spanish errors identify fields and prevent requests. Valid omission sends no null. |

## F01-R09 — Activity revisions and feedback

Source — F01.04–06, F05.04, UX-07, UX-08, UX-09, RNF04, RNF07, RNF08

When a visitor commits a change, the UI shall update every dependent view from the same successful replay.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R09-AC01 | Two sessions on one day | Add, edit one, move it and remove it after confirmation | Stable ID and current original date/revision target one row. Both views, totals and guidance update once. Cancel and declined delete do nothing. |
| F01-R09-AC02 | Pending or rejected write | Double submit, disconnect, retry or return a conflict | One candidate per intent. Preserve valid log, field draft and actionable error. No early success, silent retarget or duplicate entry. |

# IMP-04.1 · Personal integration

As a visitor, I want to maintain my records across days and devices. The PO approved decisions A1–A5 and I1–I6 on 2026-12-14 COT. This incremental specification awaits PO review. Earlier exclusions describe their original increments. Infrastructure changes, P1, advanced account management and changes to the accepted API or safety rules remain outside scope.

[Integration boundaries](../personal-integration.md) · [Design and tests](design.md) · [Tasks](tasks.md)

## F01-R10 — Personal activity changes

Source — A4–A5, F01.01–06 · AUTH-D

When a profile owner records or corrects activity the UI shall use personal civil dates and exact versioned locators.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F01-R10-AC01 | Existing profile | Submit sessions and rest | Accept past dates beyond the visible fortnight and multiple sessions on D. Reject future dates and inapplicable fields. |
| F01-R10-AC02 | Own record | Edit, move and remove it | Only the intended ID changes. A move retains ID, advances revision and uses the old date. Confirm deletion separately. |
| F01-R10-AC03 | Changed or missing target | Receive 404 or 409 | Stop, refresh current data and require a fresh action. No duplicate or stale details persist. |
