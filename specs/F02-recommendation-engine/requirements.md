# F02 — Deterministic next-day guidance

IMP-01.1 · P0 domain slice · Draft for PO review. [Design](design.md) · [Tasks](tasks.md)

As a person considering tomorrow’s activity, I want a consistent suggestion grounded in my history, with caution or a question when the available information is insufficient.

Use F01 records and F03 facts. Cover the agreed model in AI-DEC-001–006 and HC01–07 only. No clinical predictions, text generation, storage or check-in UI.

## Decision boundary

Source IDs identify baseline constraints. All operational refinements below and criteria that use them are conditional on PO approval.

- **E1 — Proposed check-in validity.** Bind each reply to a single context, record ID, revision and local D. Reuse only for that unchanged record on D. Invalidate on change, deletion or day rollover. Evaluate all unresolved signals. Ask about mild discomfort in the immediate window and retain older unresolved reports as uncertainty pending clarification. A favourable moderate or severe reply still yields caution pending an explicitly reviewed release policy. No time-based clearance. Confirm this conservative carry-forward and when a hold can end.
- **E2 — Proposed precedence.** Preserve all flags but return one primary outcome. Alarm first, then unresolved moderate/severe, conflicting or missing safety facts, mild check-in, short history, gap, accumulated effort, ranking. For overlapping short history and gap include the gap question as secondary context. Choose rest for at least two recent intense sessions when otherwise eligible. Suppress duration even on a same-day favourable mild reply and use a gentle focus. These choices avoid interpreting uncertainty as clearance.
- **E3 — Proposed gap policy.** No previous physical date means general guidance without a fictitious elapsed interval. For a gap, scope answers to D and the current snapshot. Missing logs invite correction, then re-evaluation. Do not rank on a verbal claim alone.
- **E4 — Proposed numeric conventions.** Use exact decimal inputs and rational comparisons, half-up for visible half minutes, ascending stable English type IDs for final ties, skip unavailable tie keys. If preference information is missing reject the incomplete profile at F01. An explicit empty set gives every known type the nonpreferred score. Confirm validation and focus mapping in the design.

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
| F02-R02-AC02 | Mild discomfort and a linked check-in | Evaluate each response and invalidation | Ask before activity. Missing, persistent, increased or conflicting reports never unlock exercise. Only a valid resolved mild signal can clear that item |

## F02-R03 — Recent effort and sufficiency

Source — HC04–05, AI-DEC-006

When evaluating recent effort and history, the engine shall apply the 3-day effort gate and 14-day evidence minima before ranking.

| Criterion | Given | When | Then |
|---|---|---|---|
| F02-R03-AC01 | Otherwise eligible history with 0, 1 or 2 intense sessions | Vary effort inside the recent window | Zero permits normal evaluation. One blocks progression and duration. Two trigger the conservative branch, proposed rest. |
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
