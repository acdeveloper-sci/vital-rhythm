# F05 — Fictional domain scenarios design

[Requirements](requirements.md) · [Task and evidence ledger](tasks.md) · [Shared boundary](../README.md#domain-boundary)

PO approved this design on 2026-12-13 with the decisions in requirements.md.

## F05-R01–R02 — Approved fixture contract

Supply immutable versioned JSON data to a pure `materialize(template, D) → DemoSnapshot` boundary. Parsing and file access belong outside the calculation. Each template has a version, scenario ID, fictional marker, display alias, age, preferences and ordered rows with a stable row ID, integer day offset and [F01](../F01-activity-logging/design.md) fields. Use scenario ID plus original row ordinal as a stable baseline ID, never renumber on edits or shift IDs with D. Derive dates by calendar addition in the supplied valid local zone. D is 2026-12-13 for reproducible tests.

Validate the template against the supported version and scenario set before expanding. Require baseline offsets from −13 to 0, unique IDs and exactly the permitted fields. Validate expanded entries through F01. Fail the whole scenario on error. Never consume a personal snapshot, accept a caller's label as proof of origin or share mutable histories between visitors. Use a separate fictional context per instance. Reset returns a fresh expansion of the pristine template at the original D. No writes, session management or cross-context lookup here.

## Approved inputs

Each token below gives offset, type and minutes. W = walk, J = light_jog, C = calisthenics, T = tai_chi. R = rest without physical fields. Physical sessions default to normal effort and no discomfort. A suffix g means gentle, i means intense. No distances. Omitted dates have no records. The order fixes baseline ordinals only.

| ID | Fictional profile | Preferred | Rows |
|---|---|---|---|
| DEMO-01 | Carlos, 68 | W C T | −13 W45, −12 T20, −11 C30, −11 W35, −10 R, −9 T20, −8 J30, −6 T20, −5 W55, −4 R, −3 C40, −2 J35, −1 W55, 0 C40 |
| DEMO-02 | Elena, 65 | W C | −13 W35, −11 C25, −9 T20g, −7 W40, −5 R, −4 C30, −2 J35i, 0 C40i |
| DEMO-03 | Luis, 72 | W T | −13 W25, −11 T15, −8 W30, −7 R |

## F05-R03 — Independent expected results

Use [F03](../F03-activity-history/design.md) and [F02](../F02-recommendation-engine/design.md) unchanged. The following are arithmetic expectations for M1, not observed engine outputs. Test data must not contain precomputed recommendations. Keep expected results in tests, independent of the engine.

| ID | Minutes by W, J, C, T | Total | Sessions | Active dates | Rest-only dates | Unknown dates | Types |
|---|---|---:|---:|---:|---:|---:|---:|
| DEMO-01 | 190 + 65 + 110 + 60 | 425 | 12 | 11 | 2 | 1 | 4 |
| DEMO-02 | 75 + 35 + 95 + 20 | 225 | 7 | 7 | 1 | 6 | 4 |
| DEMO-03 | 55 + 0 + 0 + 15 | 70 | 3 | 3 | 1 | 10 | 2 |

Carlos has two sessions at −11. Count that active date once. His six weekly sessions and maximum four fortnightly sessions per type yield these exact default scores using the F02 formula.

| Type | Days since last | Weekly | Fortnight | A | Dv | P | H | S |
|---|---:|---:|---:|---|---|---|---|---|
| W | 1 | 2 | 4 | 1/4 | 2/3 | 1 | 1 | 157/240 |
| J | 2 | 1 | 2 | 1/2 | 5/6 | 1/2 | 1/2 | 7/12 |
| C | 0 | 2 | 3 | 0 | 2/3 | 1 | 3/4 | 127/240 |
| T | 6 | 1 | 3 | 1 | 5/6 | 1 | 3/4 | 221/240 |

Tai chi leads by 64/240 over walking, beyond the margin. Its three eligible 20-minute sessions give a 20-minute reference. Add a normal 10-minute walk without discomfort on D to reach 435 minutes and 13 sessions on 11 days. Change T20 at −6 to T30 to reach 445, still median 20. Delete that T30 to reach 415. Tai chi remains first (last at −9, zero weekly, two fortnightly against five walks) but loses its duration reference. Reset restores 425 and the original decision.

Elena has two intense sessions in [D−2,D]. Expect conservative guidance without minutes before scoring, specifically rest under E2. Editing the latest discomfort to moderate invokes HC01 ahead of effort. Luis has three physical sessions on three dates but his last walk was eight days ago. The later rest cannot shorten that gap. Ask about missing records versus return, with no automatic duration. Removing the oldest walk leaves 45 minutes and two sessions, below the global minimum.

## Test cases

Use synthetic inputs and the linked acceptance criteria as pass conditions.

| Case | Criterion | Exercise |
|---|---|---|
| F05-TC01 | F05-R01-AC01 | Compare every row to the approved vectors. Use a second D crossing a month boundary. |
| F05-TC02 | F05-R01-AC02 | Try unknown ID or version, duplicate ID, nonintegral or positive baseline offset, extra personal fields and a rest with duration. |
| F05-TC03 | F05-R02-AC01 | Alternate actions on two copies of Carlos. Reset twice across simulated midnight. Reject any attempt to mix personal and demo contexts. |
| F05-TC04 | F05-R03-AC01 | Add a walk at D, edit a qualifying tai chi duration and remove that session. Compare to the derived changes, then reset. |
| F05-TC05 | F05-R03-AC02 | Change the last record from none to moderate. Check that scoring and duration are absent before and after. |
| F05-TC06 | F05-R03-AC03 | Branch from clean copies for break and missing logs. Remove the oldest walk and verify the evidence threshold fails. |

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

### F05-R04 — Baseline and bounded replay

POST demo/dashboard is public. Its only source of initial data is the server-owned [version 1 fixture](../../backend/src/domain/scenarios.v1.json) validated through materialize. The three fixed IDs DEMO-01, DEMO-02 and DEMO-03 select Carlos, Elena and Luis. No sign-in, personalized adapter, remote API, credentials or AI dependency. Ignore any authorization header for this route. Never treat client-supplied content as trusted synthetic data.

1. For initial selection send scenario, version 1, IANA timezone and operations=[]. Without a reference_date derive D from the request instant in that zone. For a subsequent request send the returned date with the same zone, version and scenario and the complete ordered operations log. Permit anchored dates from 0001-01-14 through local today, excluding dates without a representable tomorrow. An explicit D selects fictional context only. If operations is nonempty require D. The caller retains D across midnight.
2. Materialize a pristine instance with an internal request-local demo identity. Never accept a profile, owner, raw history, answers array or fictional label. Return DemoResult with fictional=true, fixed profile and a [shared dashboard](../F03-activity-history/design.md). Its state_version equals operation count. Timeline includes all current rows because edits and additions must stay within D−13 through D. Stable baseline IDs are scenario ID, hyphen and two-digit original one-based ordinal.
3. Apply each action once in list order to a fresh copy. Add assigns new- followed by the one-based position in the entire operations log, revision 1. Edit uses original_date, activity_id, revision and a complete editable Entry. Increment revision and invalidate old answers. Delete requires the same locator, removes answers and never recycles an ID. Preserve the anchor. Never reuse personal identifiers. Do not sort, deduplicate or merge logs. To retry, resend the identical log without appending twice.
4. Answer wraps one CheckIn with reference_date equal to the anchor. Use [F02](../F02-recommendation-engine/design.md) validity, explicit same-day replacement and precedence, confined to this replay. Gap state clears after record changes. Replay B3.3 including active severity, dual declarations, explicit closure, reevaluation, conservative same-day delivery and reactivation. Reset clears the fictional episode. No personal mutation headers. Return 409 invalid_replay for missing or stale replay targets, duplicate identity, invalid replacement or inconsistent operation order. Structural and domain input errors including out-of-window additions return 422. Fail the whole replay without a partial result.

### F05-R05 — Isolation and reset

Store only the selected scenario, version, zone, anchor and successful log in per-tab sessionStorage, never in personal storage. Scope each log to a scenario instance. Replace local state only after a complete successful response. Reset sends the original scenario/version, zone and D with [] and discards prior edits and check-ins. A new selection can omit D to start again. No server-side session identifier or mutable instance survives a request. Results derived from public inputs are never trusted as personal or eligible for generation.

Approved bounds are 32 operations total, maximum 14 baseline rows plus 32 additions, no arbitrary text or fixture uploads, and the [shared public limits](../F00-authentication-profile/design.md). Enforce byte limits before parsing, then validate all shapes before domain evaluation. Oversize body returns 413, excess actions 422 demo_operation_limit. A failed replay leaves the last good session intact. Later browser tests must separately verify actual tab isolation.

### Verification cases

Each row uses the setup and expected result in [requirements](requirements.md). See [tasks](tasks.md) for commands.

| Case | Criterion | Setup and procedure |
|---|---|---|
| F05-TC07 | F05-R04-AC01 | HTTP: load each v1 scenario at 2026-12-13, verify every locator, then replay add, replace, remove, mild and gap actions. Repeat without credentials after simulated midnight. |
| F05-TC08 | F05-R05-AC01 | App: fail on any storage or credential lookup. Send two independent logs in alternating order, include a bearer header and repeat in a fresh process. |
| F05-TC09 | F05-R05-AC02 | HTTP: probe 32 and 33 actions (demo_operation_limit), alarm report, closure, reactivation and reset, wrong scenario/version, foreign row, duplicate add, malformed decimal, personal fields and forged fictional label. Verify sanitized responses. |

## IMP-03.1 — Frontend design

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Task ledger](tasks.md) · [OpenAPI 0.2.0](../../docs/openapi.json)

### F05-R06 · Welcome and selection

Use [the shell](../F00-authentication-profile/design.md). Label choices “Carlos · Rutina variada”, “Elena · Prudencia” and “Luis · Pausa en los registros” in order for DEMO-01 through DEMO-03. These are navigation labels only. The backend supplies the profiles and rows. Show “Modo demostración” throughout, “Usa solo datos ficticios” on entry and forms, and a clear exit. No personal forms or account simulation.

### F05-R07–R09 · Session transitions

Implement the [request protocol, storage policy and interfaces](../ui-integration.md) as one root-owned state machine. A selected fixture and a logged change are never fetched independently. Use phase idle → loading → ready, ready → submitting → ready and any current request → failed. Changing scenario is explicit and invalidates old ownership. A failed selection may retry or return. Failed writes retain the committed snapshot and the unsaved candidate separately. Report safety uncertainty above all other content. Do not restore stale guidance when the old log is reread. Retry has no automatic side effects.

| Intent | Request | Success |
|---|---|---|
| Select or resume | Unanchored empty log for new selection, validated anchored log for explicit recovery | Commit D, profile and dashboard, open requested valid view |
| Add, edit, delete | One [F01 intent](../F01-activity-logging/design.md) appended to the successful prefix | Replace all views. Use server locators exactly. |
| Clarify, report or close | One [F02 answer](../F02-recommendation-engine/design.md) appended | Check returned state before showing success. Acknowledgement belongs to personal mode. |
| Reset | Confirm “¿Restablecer la demostración? Se perderán los cambios de este ejemplo.” Send [] at same anchor | Clear transient inputs, selection, guards and prior operations. Return to Inicio. |
| Exit | Confirm loss of edits, no API call | Clear local instance, focus welcome and reject late completions. |

Use state_version only as a count check alongside request identity. Two branches of a fictional log can have identical lengths. At 32 operations permit reset, exit and read-only inspection. Never remove earlier answers to make space. Privacy and isolation include independent empty starts for new tabs and an explicit recovery policy for copied storage. If no exclusive recovery is possible, offer a clean instance. Storage failure leaves the fictional demo usable in memory with a Spanish notice. All browser proofs belong to [UI-E](../browser-verification.md).

### Frontend verification cases

Use [the browser protocol](../browser-verification.md) and the linked criterion as the observable pass condition. Isolated fault cases supplement actual integrated flows.

| Case | Criterion | Setup and action |
|---|---|---|
| F05-TC10 | F05-R06-AC01 | Enter without credentials, use all three labelled choices with pointer and keyboard and verify matching real scenario ID, badge, return and exit. |
| F05-TC11 | F05-R07-AC01 | Observe initial POST and subsequent replay including a simulated midnight. Check request field allowlist, actual encoded size, fixed zone and unchanged anchor. |
| F05-TC12 | F05-R07-AC02 | Run isolated consumer cases for wrong fixture/version, fictional=false, personal ID, partial timeline, unsafe decision, wrong count, bad date and stale epoch. Verify no publication. |
| F05-TC13 | F05-R07-AC03 | Separate actual 409 and 422 from injected HTTP and transport failures. Inspect safe alert, retry, field association and absence of raw payloads. |
| F05-TC14 | F05-R08-AC01 | Delay a response, submit twice, then exit and select a new instance. Release the old response after the new one, including equal log lengths. Check busy state and storage. |
| F05-TC15 | F05-R08-AC02 | Drop a successful upstream reply. Compare confirmed prefix before and after retry and captured request bytes. One appended operation only. |
| F05-TC16 | F05-R08-AC03 | Perform 32 valid additions. Inspect state at 31 and 32. Test blocked action, direct excessive API replay, reset and restored controls. |
| F05-TC17 | F05-R09-AC01 | Run same-tab reload, opener, noopener, duplicate-copy, competing lock, corrupted envelope and denied storage branches. Check independence after changes in both contexts. |
| F05-TC18 | F05-R09-AC02 | Cancel reset, fail a reset after edits and an alarm, then confirm successfully. Compare pristine dashboard, original D and empty log with the initial response. |
| F05-TC19 | F05-R09-AC03 | Exit with a pending change, revisit via Back and start the same and another scenario. Verify no inherited operations, no late flash and no personal endpoint calls. |

# IMP-04.1 · Personal integration design

Draft awaiting PO review. [Requirements](requirements.md) · [Shared design](../personal-integration.md) · [Tasks](tasks.md)

### F05-R10 · Mode ownership

Follow AUTH-D in the [shared integration design](../personal-integration.md). Generalize ActivityOverview from DemoResult to profile and dashboard inputs. Parameterize date limits, wording, history controls and action handlers. Shared children never choose an API, attach tokens or manage storage. Keep demo validation, anchored replay, fictional IDs and 32-change budget in the demo owner. Personal API calls, real IDs, full history and revisions belong exclusively to the personal owner.

Keep “Explorar demostración” available on welcome and signed-out failures. “Salir de la demostración” retains existing confirmation and returns to welcome. Entering personal mode requires a separate deliberate action. Cancel and invalidate work before a transition. Never hydrate personal forms from preview, copy demo rows on sign-up or include a bearer in a demo request. No live personal reminders or personalized guidance in a fictional scenario. Clean only owned keys. Explicitly distinguish leaving the personal view from signing out. A demo lock cannot establish who owns an authenticated token. Verify the previously observed memory-only fallback separately from reload recovery under HTTPS.

### Personal verification cases

Use the [verification protocol](../personal-verification.md). Each linked criterion supplies the required outcome. Local doubles exercise client transitions. Repeat service-dependent behavior with real boundaries under F00-T17. Isolated fault injection remains labelled separately.

| Case | Criterion | Environment | Setup and action | Required observation |
| --- | --- | --- | --- | --- |
| F05-TC20 | F05-R10-AC01 | Local + live | Mutate all three fictional scenarios, check reset and limit, switch to A then B, use Back and release delayed results across transitions. | Public preview and replay have no bearer, personal locator or personal field. Demo state never seeds personal data. |
| F05-TC21 | F05-R10-AC02 | Local + live | Test storage denial, copied opener storage, locks, sign-out and reset. Compare insecure LAN fallback with a separate live HTTPS recovery run. | Keep explicit demo recovery and memory fallback independent of Auth token storage. No implicit personal entry from demo. |
