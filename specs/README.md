# Feature index

Read [repository instructions](../AGENTS.md) and the [SDD skill](../.agents/skills/spec-driven-development/SKILL.md) before work. Paths below are relative to this index. Create only the files needed for the next approved increment. Update the index as coverage changes and link existing task records for partial work.

| ID | Feature | Priority | Planned directory | Specification | Implementation |
| --- | --- | --- | --- | --- | --- |
| F00 | Identity, authentication and personal profile | P0 | `F00-authentication-profile/` | Planned | Not started |
| F01 | Physical activity logging | P0 | `F01-activity-logging/` | Planned | Not started |
| F02 | Personalized recommendation engine | P0 | `F02-recommendation-engine/` | Planned | Not started |
| F03 | Activity history and rhythm visualization | P0 | `F03-activity-history/` | Planned | Not started |
| F04 | Contextual AI assistance | P1 | `F04-ai-insights/` | Planned | Not started |
| F05 | Demo mode | P0 | `F05-demo-mode/` | Planned | Not started |

Each directory will contain `requirements.md`, `design.md` and `tasks.md`. Feature coverage is a summary. Individual task states and PO acceptance belong in the corresponding task record.

## Setup checkpoint — 2026-12-13

**IMP-00 — VERIFIED (configuration).** Configuration verification is complete. The initial environment inspection and SDD configuration report were reviewed. Repository instructions, the skill, three templates, ignore rules and this index are in place.

- **Static verification completed.** In-memory checks with `python -B -` passed for file inventory, links, front matter structure, task states, traceability IDs, priorities and common secret patterns. `git check-ignore -v --no-index` matched sample private inputs and credential paths. No application tests apply yet.
- **Cross-session validation passed.** A fresh session discovered the repository skill in the native catalog. Explicit invocation of `$spec-driven-development` loaded the skill successfully. The required direct read of `SKILL.md` was a separate check. Read-only Resume recovered the previous session's Checkpoint, including the IMPLEMENTED state, pending approvals and seven untracked files on an unborn `main`, confirmed by `git --no-optional-locks status -sbuall`. The advisor reviewed the Resume report and found runtime validation and context recovery satisfactory.
- **Git decision.** Under [Lightweight GitFlow](../AGENTS.md#lightweight-gitflow), the PO authorized the initial seven-file configuration commit on `main` and creation of `develop` at that same commit. The PO handles remote publication over interactive SSH.
- **Next action.** Submit the configuration for independent review, then request final IMP-00 acceptance from the PO. Both remain pending. Technical project scaffolding has not started.
