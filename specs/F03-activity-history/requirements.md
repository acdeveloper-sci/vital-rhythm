# F03 — History and rhythm indicators

IMP-01.1 · P0 domain slice · PO approved. [Design](design.md) · [Tasks](tasks.md)

As a reader of my log, I want to distinguish activity, recorded rest and missing days and see what contributed to my totals.

Provide pure daily detail, distribution, indicators and facts for F02. Chart layout, navigation and data retrieval are deferred.

## Decision boundary

PO approved these constraints and decisions on 2026-12-13 after review of 28861a8.

- **H1 — Approved indicator conventions.** Report both rest entry count and rest-only day count. Expose partial distance as a known subtotal plus recorded and applicable counts. Show no distance value if none was supplied. This keeps omitted distances distinct from zero.
- **H2 — Approved regularity.** Return the active day count, the trailing active run through D and the longest active run inside the display window. An unknown date interrupts observed continuity without implying actual inactivity. Use session counts for distribution and distinct physical types for variety. Descriptive only. No health index, rewards or incentive to avoid rest.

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

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

As a reader of my history, I want one dashboard consistent with my complete log and current answers.

## F03-R04 — Complete evaluation

Source — F03.01–06, F02, HC01–07 · IMP-02.1

When preparing the dashboard, the service shall evaluate one coherent version using all eligible past records.

| Criterion | Given | When | Then |
|---|---|---|---|
| F03-R04-AC01 | A type and unresolved report older than 14 days | Follow paginated history through D | Old type remains known and unresolved report blocks scoring. Neither is counted in the displayed fortnight |
| F03-R04-AC02 | Write between pages, missing page or read budget exhausted | Assemble facts | Retry from the beginning once on version drift. Otherwise return a typed error and no partial decision |

## F03-R05 — Dashboard shape

Source — F03.01–06, H1–H2, F01.06 · IMP-02.1

When a valid snapshot is available, the service shall return exactly fourteen local days, domain totals and next-day guidance.

| Criterion | Given | When | Then |
|---|---|---|---|
| F03-R05-AC01 | Mixed, empty and partially measured histories | GET dashboard before and after corrections | Expose alarm state, closure notice when applicable and B3.3 suppression. Daily and aggregate values match the accepted domain for the same version and local date |

## IMP-03.1 — Frontend increment

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

As a visitor, I want to inspect a fortnight at a glance and open the exact day behind each mark.

[Shared visual specification](../DESIGN.md) · [Integration](../ui-integration.md) · [Browser gate](../browser-verification.md)

## F03-R06 — Mi ritmo de actividad

Source — F03.01–02, F03.05–06, UX-01, UX-02, UX-03, UX-04, UX-05, UX-07, RNF01, RNF02, RNF03

When a timeline is supplied, the rhythm shall expose fourteen chronological, selectable civil days on two seven-day staffs.

| Criterion | Given | When | Then |
|---|---|---|---|
| F03-R06-AC01 | Mixed dates, multiple sessions, rest and missing dates | Inspect both weeks and legend | Shapes, labels and colours identify sessions. Mixed remains active, moon denotes explicit rest, dotted empty mark means missing. All entries are reachable. |
| F03-R06-AC02 | Pointer and keyboard at narrow and wide widths | Select any day including a crowded day and a missing day | Selected state, full date and exact details agree. All fourteen controls are usable without horizontal scrolling or relying on colour. |

## F03-R07 — Home and activity history

Source — F01.06, F03.01–06, F05.03, UX-02, UX-07, UX-08, UX-09, RNF03, RNF04, RNF07, RNF08

When the session changes, Inicio and Historial shall expose the same server timeline and its indicators.

| Criterion | Given | When | Then |
|---|---|---|---|
| F03-R07-AC01 | Three baseline profiles | Inspect headline, totals and distribution | Minutes, sessions, active days, rest days, rest entries, unknown dates and observed types agree with the API. All four distribution rows and descriptive continuity are available. |
| F03-R07-AC02 | Partly measured travel and a date with rest and exercise | Select a row and inspect measurements | Show known km with measured/applicable coverage. Omitted km is never zero. Each record maps to its own actions. |
| F03-R07-AC03 | No records or a changed selected date | Delete entries, reload, switch scenario | Empty, unknown and unavailable are distinct. No stale details or invented totals. Adding from a selected day uses that day. |

# IMP-04.1 · Personal integration

As a visitor, I want to inspect my full activity history and recent rhythm. The PO approved decisions A1–A5 and I1–I6 on 2026-12-14 COT. This incremental specification awaits PO review. Earlier exclusions describe their original increments. Infrastructure changes, P1, advanced account management and changes to the accepted API or safety rules remain outside scope.

[Integration boundaries](../personal-integration.md) · [Design and tests](design.md) · [Tasks](tasks.md)

## F03-R08 — Shared personal dashboard

Source — A4–A5, F03.01–06 · AUTH-D

When a valid profile loads the UI shall present the complete personal dashboard independently of list pagination.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F03-R08-AC01 | Complete dashboard | Open Inicio, select days and navigate | The same chronological 14 days, individual sessions and supplied indicators appear in both views. |
| F03-R08-AC02 | Failed or superseded read | Retry or finish a mutation | No mixed-version analytics or fabricated empty result. Refresh invalidated views from the server. |

## F03-R09 — Complete personal history

Source — A4–A5, F00.07–08, F03.06 · AUTH-D

When users browse their history they shall be able to reach every retained record through bounded pages.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F03-R09-AC01 | Long history | Load successive pages | Display each row once in returned order through the final page, independently of the fortnight. |
| F03-R09-AC02 | Stale or rejected cursor | Retry or change the range | Discard invalid chains. Never append mixed versions or leak cursors across users. |
