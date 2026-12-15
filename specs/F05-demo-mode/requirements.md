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

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

As a visitor, I want to try a fictional scenario in my tab and restore it without using a personal account.

## F05-R04 — Stateless replay

Source — F05.01–06, M1–M2, TDD §5 · IMP-02.1

When a visitor selects or revisits a scenario, the service shall expand the trusted fixture and replay only valid operations at its anchored date.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R04-AC01 | Three scenarios and a fixed D | Load with empty operations, then replay edits and answers | Baselines and changes match F05-TC04–06 and E1. Same request gives identical data |

## F05-R05 — Isolation and limits

Source — F05.04–06, RNF05–06 · IMP-02.1

When anonymous requests interleave, the service shall isolate changes and reject malformed or excessive inputs without reading personal storage.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R05-AC01 | Two sessions on one baseline | Interleave edits then reset one | Other responses unchanged, original restored at anchored D. Zero personal adapter calls |
| F05-R05-AC02 | Untrusted payloads | Exceed each limit or inject a fixture, owner, unknown operation or stale locator | 413 for excess bytes, 422 demo_operation_limit above 32 operations, 422 for invalid structure, 409 for invalid replay state. No partial success. Demo follows B3.3 including explicit closure and reset |

## IMP-03.1 — Frontend increment

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

As a visitor, I want to explore each fictional scenario, retry safely and start over without affecting another tab.

[Shared visual specification](../DESIGN.md) · [Integration](../ui-integration.md) · [Browser gate](../browser-verification.md)

## F05-R06 — Scenario selection

Source — F05.01–03, F05.06, UX-01, UX-04, UX-09, RNF04, RNF06

When demo entry opens, the selector shall offer exactly the three approved fictional scenarios without authentication.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R06-AC01 | Welcome or new selection | Choose each profile and return | Carlos, Elena and Luis select DEMO-01, DEMO-02 and DEMO-03 respectively. Only fictional inputs are requested. Active screens identify demo mode. |

## F05-R07 — Typed replay boundary

Source — F05.02–04, F05-R04, UX-07, UX-08, RNF05, RNF06, RNF08, RNF09, RNF11

When the UI loads or changes a demo, the client shall send a bounded public request and validate the response against the pinned contract.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R07-AC01 | Initial selection and subsequent replay | Inspect requests and dates over midnight | Use public POST, version 1, IANA zone and ordered log. Capture server D once, then send it unchanged. No credential or personal data. |
| F05-R07-AC02 | Malformed, mismatched or incomplete response | Resolve a request | Reject the whole candidate. Keep confirmed state, show safe Spanish feedback and protect pending restrictions. |
| F05-R07-AC03 | HTTP failure, network interruption or timeout | Inspect feedback and retry | Distinguish actionable field, replay conflict, size/limit, transient and unknown errors. Never echo unsafe details or auto-append. |

## F05-R08 — Last successful state

Source — F05.03–05, F05-R04, UX-08, UX-09, RNF04, RNF07, RNF08, RNF11

When operations compete or fail, the session shall publish only the latest valid result for the active instance.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R08-AC01 | Concurrent intentions | Submit twice, cancel or switch while delayed | One outstanding change. A late success or failure cannot mutate a newer instance or clear its pending status. |
| F05-R08-AC02 | Unsuccessful candidate | Retry after failure and inspect stored history | Replay identical ordered candidate once. No speculative write to confirmed storage. A successful retry advances exactly one operation. |
| F05-R08-AC03 | 31, 32 or more changes | Commit last allowed change and attempt another | Show limit feedback, preserve reading, reset and exit. No 33rd submission. Recognize demo_operation_limit independently of local checks. |

## F05-R09 — Instance lifecycle

Source — F05.01, F05.05–06, F05-R05, UX-04, UX-09, RNF04, RNF05, RNF06, RNF07

When browser contexts or scenarios change, the UI shall isolate fictional histories and make recovery explicit.

| Criterion | Given | When | Then |
|---|---|---|---|
| F05-R09-AC01 | Valid, missing, copied or inaccessible storage | Reload, duplicate, open another tab or deny storage | Only an eligible same-session recovery can restore after validation. Independent opens start clean. Unavailable recovery never blocks a fresh demo. No automatic use of inherited edits or cross-tab effects. |
| F05-R09-AC02 | Edited session | Cancel reset, fail reset, then successfully reset | Preserve the confirmed state until success. Empty log at original D restores pristine scenario, including alarm state and operation budget. |
| F05-R09-AC03 | Active or pending session | Exit, use Back and reselect | Drop local session, transient answers and prior responses. New selection starts unanchored and pristine. No personal storage or identity access. |

# IMP-04.1 · Personal integration

As a visitor, I want to explore fictional examples without exposing my account. The PO approved decisions A1–A5 and I1–I6 on 2026-12-14 COT. This incremental specification awaits PO review. Earlier exclusions describe their original increments. Infrastructure changes, P1, advanced account management and changes to the accepted API or safety rules remain outside scope.

[Integration boundaries](../personal-integration.md) · [Design and tests](design.md) · [Tasks](tasks.md)

## F05-R10 — Explicit mode boundaries

Source — A3–A5, F05.01–06 · AUTH-D

When visitors switch contexts the shell shall isolate public replay, personal sessions and their side effects.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F05-R10-AC01 | Anonymous or authenticated visitor | Choose either mode and return | Public preview and replay have no bearer, personal locator or personal field. Demo state never seeds personal data. |
| F05-R10-AC02 | Isolated or ambiguous storage | Reload or duplicate a tab | Keep explicit demo recovery and memory fallback independent of Auth token storage. No implicit personal entry from demo. |
