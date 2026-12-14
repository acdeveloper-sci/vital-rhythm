# F01 — Activity records and local dates

IMP-01.1 · P0 domain slice · Draft for PO review. [Design](design.md) · [Tasks](tasks.md)

As a person keeping a log, I want to correct individual sessions without losing other entries or turning gaps into rest.

Own the in-memory record model and the minimum F00 projection needed by F02. Exclude account fields, access control, storage, transport and forms.

## Decision boundary

Source IDs identify baseline constraints. All operational refinements below and criteria that use them are conditional on PO approval.

- **L1 — Proposed validation.** Use positive whole years and minutes, positive finite decimal kilometres, no implicit conversion from strings or booleans, no invented clinical cutoffs. Require both perceptions on physical sessions to avoid guessing safety facts. Allow an explicitly empty preference set (no favourites), reject missing preferences, duplicates and rest. Reject present but inapplicable fields, including nulls. Confirm these policies and whether product maxima are needed.
- **L2 — Proposed date policy.** Use an injected aware instant and a validated IANA zone. Preserve recorded civil dates on zone changes. A record now beyond the reference stays in history but is excluded from as-of calculations. Reject writes beyond local today. This avoids rewriting history during travel.
- **L3 — Proposed identity.** Allow several explicit rest entries with distinct IDs, preserving corrections and mixed days. Count rest-only dates separately from rest records. Require original date plus ID and matching revision for edits and removals to prevent stale changes.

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
| F01-R03-AC02 | A rest entry or invalid fields | Validate the proposed change | Accept bare rest only. Reject invalid values with field errors and unchanged history |

## F01-R04 — Independent changes

Source — F01.03–06, TDD §3

When history changes, the domain shall retain other entries and expose the revised snapshot to all derived calculations.

| Criterion | Given | When | Then |
|---|---|---|---|
| F01-R04-AC01 | Two identical sessions with different IDs and a rest on one day | Read, move one session across the window boundary and delete another | Three distinct entries initially, one copy of the moved ID and only rest left on the original date |
| F01-R04-AC02 | Duplicate identity, stale locator or invalid replacement | Attempt a change | Report conflict, missing entry or validation error without partial change |
