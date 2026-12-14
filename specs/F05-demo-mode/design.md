# F05 — Fictional domain scenarios design

[Requirements](requirements.md) · [Task and evidence ledger](tasks.md) · [Shared boundary](../README.md#domain-boundary)

Draft only. Proposed choices inherit the decision gate in requirements.md.

## F05-R01–R02 — Proposed fixture contract

Supply immutable versioned JSON data to a pure `materialize(template, D) → DemoSnapshot` boundary. Parsing and file access belong outside the calculation. Each template has a version, scenario ID, fictional marker, display alias, age, preferences and ordered rows with a stable row ID, integer day offset and [F01](../F01-activity-logging/design.md) fields. Use scenario ID plus original row ordinal as a stable baseline ID, never renumber on edits or shift IDs with D. Derive dates by calendar addition in the supplied valid local zone. D is 2026-12-13 for reproducible tests.

Validate the template against the supported version and scenario set before expanding. Require baseline offsets from −13 to 0, unique IDs and exactly the permitted fields. Validate expanded entries through F01. Fail the whole scenario on error. Never consume a personal snapshot, accept a caller's label as proof of origin or share mutable histories between visitors. Use a separate fictional context per instance. Reset returns a fresh expansion of the pristine template at the original D. No writes, session management or cross-context lookup here.

## Proposed inputs for approval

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

Elena has two intense sessions in [D−2,D]. Expect conservative guidance without minutes before scoring, specifically rest only if E2 is approved. Editing the latest discomfort to moderate invokes HC01 ahead of effort. Luis has three physical sessions on three dates but his last walk was eight days ago. The later rest cannot shorten that gap. Ask about missing records versus return, with no automatic duration. Removing the oldest walk leaves 45 minutes and two sessions, below the global minimum.

## Test cases

Use synthetic inputs and the linked acceptance criteria as pass conditions.

| Case | Criterion | Exercise |
|---|---|---|
| F05-TC01 | F05-R01-AC01 | Compare every row to the proposed vectors. Use a second D crossing a month boundary. |
| F05-TC02 | F05-R01-AC02 | Try unknown ID or version, duplicate ID, nonintegral or positive baseline offset, extra personal fields and a rest with duration. |
| F05-TC03 | F05-R02-AC01 | Alternate actions on two copies of Carlos. Reset twice across simulated midnight. Reject any attempt to mix personal and demo contexts. |
| F05-TC04 | F05-R03-AC01 | Add a walk at D, edit a qualifying tai chi duration and remove that session. Compare to the derived changes, then reset. |
| F05-TC05 | F05-R03-AC02 | Change the last record from none to moderate. Check that scoring and duration are absent before and after. |
| F05-TC06 | F05-R03-AC03 | Branch from clean copies for break and missing logs. Remove the oldest walk and verify the evidence threshold fails. |
