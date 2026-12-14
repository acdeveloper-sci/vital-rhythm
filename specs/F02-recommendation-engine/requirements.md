# F02 — Deterministic next-day guidance

IMP-01.1 · P0 domain slice · PO approved. [Design](design.md) · [Tasks](tasks.md)

As a person considering tomorrow’s activity, I want a consistent suggestion grounded in my history, with caution or a question when the available information is insufficient.

Use F01 records and F03 facts. Cover the agreed model in AI-DEC-001–006 and HC01–07 only. No clinical predictions, text generation, storage or check-in UI.

## Decision boundary

PO approved these constraints and decisions on 2026-12-13 after review of 28861a8.

- **E1 — Persistent mild resolution.** Bind a dated answer to owner or demo instance, record ID and revision. Only the latest valid confirmation date for each mild report determines its status. Resolution persists across days until a newer valid response changes the status. Different answers on the latest date conflict unless a validated replacement explicitly supersedes an answer. Input order never breaks ties. New or revised reports require independent answers. Deletion removes that item. Missing records, elapsed time and later sessions never establish recovery. Persistent, increased or conflicting signals require caution. Moderate and severe reports remain on hold even after self-reported resolution. Future release rules require separate review. Explicit alarms take precedence.
- **E2 — Approved precedence.** Preserve all flags but return one primary outcome. Alarm first, then unresolved moderate/severe, conflicting or missing safety facts, mild check-in, short history, gap, accumulated effort, ranking. For overlapping short history and gap include the gap question as secondary context. Choose rest for at least two recent intense sessions when otherwise eligible. Suppress duration even on a same-day favourable mild reply and use a gentle focus. These choices avoid interpreting uncertainty as clearance.
- **E3 — Approved gap policy.** No previous physical date means general guidance without a fictitious elapsed interval. For a gap, scope answers to D and the current snapshot. Missing logs invite correction, then re-evaluation. Do not rank on a verbal claim alone.
- **E4 — Approved numeric conventions.** Use exact decimal inputs and rational comparisons, half-up for visible half minutes, ascending stable English type IDs for final ties, skip unavailable tie keys. If preference information is missing reject the incomplete profile at F01. An explicit empty set gives every known type the nonpreferred score. Use the approved focus mapping.

## F02-R01 — Versioned parameters

Source — AI-DEC-002–003, AI-DEC-006

When parameters are supplied, the engine shall validate one complete version before evaluation and prevent calibration from relaxing safety.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R01-AC01 | The agreed defaults and an engine version | Load the catalogue | All 16 values have metadata, valid domains and unit weight sum. Outputs identify both versions |
| F02-R01-AC02 | Invalid or unauthorized parameter changes | Validate | Return configuration error before ranking |

## F02-R02 — Safety first

Source — HC01–03, HC07, AI-DEC-006

If an alarm, unresolved discomfort or contradictory safety signal is communicated, the engine shall resolve the applicable safety gate before any score can influence guidance.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R02-AC01 | Reported alarm or unresolved moderate or severe discomfort | Evaluate against an otherwise strong favourite | No exercise, duration or scoring. Preserve applicable attention flags |
| F02-R02-AC02 | Mild discomfort with zero or more dated answers | Evaluate valid answers per report in any order | Ask if unanswered. A unique latest resolution clears earlier replies across rollover. Later present or increased replies restore caution. Disagreement on the latest valid day blocks activity. New or edited items remain independent and deletion removes the signal |

## F02-R03 — Recent effort and sufficiency

Source — HC04–05, AI-DEC-006

When evaluating recent effort and history, the engine shall apply the 3-day effort gate and 14-day evidence minima before ranking.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R03-AC01 | Otherwise eligible history with 0, 1 or 2 intense sessions | Vary effort inside the recent window | Zero permits normal evaluation. One blocks progression and duration. Two trigger the conservative branch, approved rest. |
| F02-R03-AC02 | History near both minimums | Evaluate sufficiency | Fewer than 3 sessions or fewer than 2 active days gives general guidance without ranking or duration |

## F02-R04 — Interrupted records

Source — HC05, AI-DEC-006

When the last physical session was at least seven calendar days ago, the engine shall distinguish a break from unlogged activity.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R04-AC01 | Otherwise sufficient history ending at D−6, −7 or −8 | Evaluate with and without a reply | Ask at 7 and 8, never infer inactivity. A confirmed return gives gradual guidance without duration |
| F02-R04-AC02 | Empty, rest-only or short history with a gap | Evaluate | No fictitious date or ranking. General guidance plus a question only for a known qualifying gap under E3 |

## F02-R05 — Historical eligibility and scoring

Source — HC06, AI-DEC-001, AI-DEC-006

When all gates allow selection, the engine shall score eligible previously performed physical types using the agreed normalized criteria.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R05-AC01 | A preferred unseen type, rest and an old type | Form candidates | Exclude rest and unseen types. Include the eligible old type even outside 14 days |
| F02-R05-AC02 | Known counts and last dates | Evaluate each criterion and the weighted score | Match exact formula results before rounding. Omit unavailable criteria and normalize positive remaining weight |

## F02-R06 — Stable near ties

Source — AI-DEC-001, AI-DEC-006

When several candidates score within the inclusive margin of the maximum, the engine shall apply the agreed tie keys in order.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R06-AC01 | Near ties, exact ties and permutations | Select a winner | Compare to the unrounded maximum only. Resolve by preference, elapsed days, affinity then ID |

## F02-R07 — Descriptive duration

Source — HC01–06, AI-DEC-006

When an activity is selected without an active restriction, the engine shall use only qualifying same-type durations in fourteen days and require at least three.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R07-AC01 | A mix of durations | Compute a historical reference | Median of eligible minutes only. No multiplier or extrapolation |
| F02-R07-AC02 | Insufficient samples or a hold | Attempt duration | No personalized minutes |

## F02-R08 — Faithful decision

Source — F02, RNF08–09, AI-DEC-001

When evaluated twice on equivalent inputs, the engine shall return identical structured guidance for D+1 with reasons supported by the facts.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R08-AC01 | Fixed inputs, reordered records and a year boundary | Replay and inspect results | Identical decision and factors, correct next date, no scores or invented observations in public reasons |
| F02-R08-AC02 | Same history with different preferences or corrected sessions | Recalculate | Only current evidence contributes to explanations and results |

## F02-R09 — Evaluation protocol

Source — AI-DEC-004–005, RNF12

When evaluating a candidate version, the team shall report reproducibility, safety, stability and sensitivity without treating heuristic scores as clinical evidence.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R09-AC01 | Balanced and repetitive synthetic routines | Simulate 30 successive targets per scenario | Report counts, consecutive repeats, cycles and every gate violation. Zero violations and identical reruns required |
| F02-R09-AC02 | Frozen daily inputs | Vary each weight by ±10 percent and renormalize | Report eight paired comparison sets, changed decisions over all cases and separate safety violations |

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

As a person reporting current discomfort, I want my latest answer applied to the correct session and guidance I can understand.

## F02-R10 — Persisted check-ins

Source — F02, E1–E3, HC01–07 · IMP-02.1

When a check-in is submitted, the service shall apply only a valid answer for the caller’s snapshot and preserve every domain safety gate.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R10-AC01 | Mild report and dated answers | Submit present then resolved on different dates, reopen later | Correct E1 status across rollover. No activity on present or increased. Same-day resolution retains its precaution |
| F02-R10-AC02 | Two answers on one date or a competing edit | Race writes and attempt replacement | One winner. Differing same-day answer needs explicit replacement and matching versions. No old answer reattaches |
| F02-R10-AC03 | Gap, moderate/severe report or explicit alarm | Answer or refresh dashboard | Gap response expires on snapshot/date change. Holds suppress exercise and minutes. Alarms remain primary |
| F02-R10-AC04 | Active signal | Refresh, escalate, attempt downgrade, roll date and change other data | Strongest active state remains primary across unrelated actions and subjects stay isolated |
| F02-R10-AC05 | Current active episode | Submit closure and retry or race | Both affirmative declarations required. Only one fresh write succeeds. No declarations retained. Unknown outcomes require reconciliation |
| F02-R10-AC06 | Confirmed closure | Refresh, change day and report a new signal | Independent gates persist. Activity on closure day is gentle without minutes. New signal restores the hold |

## F02-R11 — Deterministic delivery

Source — F02, RNF08, AI-DEC-001 · IMP-02.1

When guidance is delivered, the adapter shall expose facts, stable reason codes and deterministic Spanish text without scores.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R11-AC01 | Each gate, tie and duration case | Serialize twice with the same inputs | Identical recommendation, factual Spanish explanation and precautions. Historical and visible minutes paired or both omitted. No internal weights or diagnostic claims |

## IMP-03.1 — Frontend increment

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

As a visitor, I want tomorrow’s suggestion explained and any reported restriction respected across all demo views.

[Shared visual specification](../DESIGN.md) · [Integration](../ui-integration.md) · [Browser gate](../browser-verification.md)

## F02-R12 — Guidance and deterministic Insights

Source — F02, HC01–HC07, F05.03, UX-07, UX-08, UX-09, RNF04, RNF08

When a dashboard is available, Inicio and Insights shall present the same server decision without creating advice.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R12-AC01 | Activity, rest and caution | Inspect both views before and after replay | Target date, focus, explanation, precautions, factors and questions agree with the response. No generated copy, scoring or chat controls. |
| F02-R12-AC02 | Paired, absent or malformed duration | Refresh and change scenarios | Use only returned visible minutes as a historical reference when eligible. Both fields absent means no duration. Invalid pairs or unsafe decisions fail closed. |

## F02-R13 — E1 and gap answers

Source — F02, F02-R10, HC01, HC03, HC05, HC07, UX-04, UX-08, UX-09, RNF02, RNF04, RNF08

When clarification is required, the UI shall submit the explicit reply for the correct question and current anchor.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R13-AC01 | Mild questions including multiple records | Reply, edit and remove a report | Original date, ID, revision and D match the addressed question. Silence never resolves it. A changed revision never reuses the answer. |
| F02-R13-AC02 | An existing answer on D | Attempt a different answer, cancel then confirm | No implicit replacement. Only explicit confirmation sends replace_today true. A conflict or stale identity cannot unblock advice. |
| F02-R13-AC03 | Gap or independent moderate/severe restriction | Choose each gap branch or revisit a restricted record | Return and missing logs stay distinct. No invented recovery, automatic duration or release action for moderate/severe reports. |

## F02-R14 — Explicit alarm lifecycle

Source — F02, F02-R10, HC01, HC02, HC07, B3.3, UX-04, UX-08, UX-09, RNF02, RNF04, RNF06, RNF08

When a fictional alarm is reported or closed, the UI shall preserve server precedence and conservative guidance until confirmation.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R14-AC01 | Inactive or active episode | Report prior, current, severe, lower severity and unrelated changes | The active state and precautions remain visible across routes and reload. No exercise or duration. Urgent guidance precedes closure controls. |
| F02-R14-AC02 | Active alarm | Open, cancel, try zero or one declaration, then affirm both | Two initially unchecked declarations and separate submit. Only both true can send closure. Explain the absence of medical authorization. |
| F02-R14-AC03 | Closure accepted | Inspect activity and independent holds, then report again | Only a matching closed_today response confirms closure. Gentle activity has no duration. Other restrictions persist. A new alarm restores priority. |
| F02-R14-AC04 | Report or closure pending, rejected, interrupted or stale | Navigate, retry or receive late data | Do not claim success or display stale exercise. Keep precautions and explicit recovery until the matching outcome is established. |

# IMP-04.1 · Personal integration

As a visitor, I want to receive prudent guidance based on my own history. The PO approved decisions A1–A5 and I1–I6 on 2026-12-14 COT. This incremental specification awaits PO review. Earlier exclusions describe their original increments. Infrastructure changes, P1, advanced account management and changes to the accepted API or safety rules remain outside scope.

[Integration boundaries](../personal-integration.md) · [Design and tests](design.md) · [Tasks](tasks.md)

## F02-R15 — Personal guidance and questions

Source — A4–A5, E1, F02-R12, F02-R13 · AUTH-D

When guidance is requested the UI shall render the current decision and submit only explicit answers for its subject and day.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F02-R15-AC01 | Confirmed dashboard | Open Inicio and Insights | Both present the same target, explanation, factors and restrictions. Historical duration appears only as permitted. |
| F02-R15-AC02 | Mild reports across dates | Reply or correct | Use exact personal locator and current D. Replace only by explicit confirmation for D. Preserve effective earlier resolution. |
| F02-R15-AC03 | Gap or changed day | Clarify the absence | Return and missing logs are distinct. No assumptions after history or date changes. |

## F02-R16 — Personal alarm lifecycle

Source — A3–A5, B3.3, F02-R14 · AUTH-D

While an alarm or uncertain safety change exists the UI shall prioritize precautions until the authoritative outcome is established.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F02-R16-AC01 | Active or escalating episode | Report and navigate | Urgency remains first. A lower signal, unrelated edit, day change or another device cannot silently close it. |
| F02-R16-AC02 | Explicit closure | Affirm both independent declarations | Only a matching alarm_closed response and refreshed state support a success claim. Independent gates survive. |
| F02-R16-AC03 | Uncertain or racing safety write | Lose transport, retry or receive conflict | No stale advice or invented closure. A new active report wins over an older response. |
| F02-R16-AC04 | Closure followed by zone change | D leaves and returns to the stored local date | Show the backend state for each D. Do not add a client timer or imply medical clearance. |
