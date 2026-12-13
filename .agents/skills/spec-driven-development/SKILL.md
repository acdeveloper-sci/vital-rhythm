---
name: spec-driven-development
description: Guide Ritmo Vital increments from requirements through design, tasks, verification and PO acceptance. Use when planning, implementing, reviewing, checkpointing or resuming feature work.
---

# Requirements-first development

Apply this procedure manually whenever automatic discovery is unavailable. Use repository files as durable context. Keep private material out of public artifacts.

## Resume

1. Read [AGENTS.md](../../../AGENTS.md), this skill and the [feature index](../../../specs/README.md). Inspect `git status --short --branch --untracked-files=all` and relevant diffs, including new file contents.
2. Open the active feature's latest checkpoint in tasks.md, then the referenced requirements, design sections and dependency records only. For new work confirm the requested slice and planned path in the index.
3. Reconcile actual files, evidence and PO decisions. Flag conflicts or missing approval. Preserve unrelated edits and continue from the first unblocked authorized action.

## Specify one increment

1. Select the smallest coherent slice. Preserve approved feature IDs, priorities and source IDs. Load only applicable approved constraints. Defer unrelated features.
2. Write requirements.md from the [requirements template](references/requirements-template.md). Capture user value, boundaries, observable EARS behavior and measurable pass/fail criteria. Resolve ambiguities with the PO before designing affected behavior.
3. Write design.md from the [design template](references/design-template.md). Map requirements to contracts, dependencies, failure handling and test cases. Link existing contracts instead of copying them.
4. Write tasks.md from the [tasks template](references/tasks-template.md). Assign bounded actions in dependency order. Map each criterion to tasks, test cases and evidence rows. Update the feature index. Record PO review and approval of the spec or task group before implementation.
5. Allocate sequential two-digit numbers per feature for requirements (Fxx-Rnn), tasks (Fxx-Tnn) and tests (Fxx-TCnn), and per requirement for criteria (Fxx-Rnn-ACnn). Replace placeholders consistently. Never renumber or reuse IDs. Keep superseded IDs with replacement links.

## Execute and verify

- Select a PENDING task with satisfied dependencies. Mark it IN_PROGRESS before editing. Mark BLOCKED when a dependency, decision or failure stops progress. Record the cause and unblock condition. Resume when resolved.
- Implement the bounded change and tests. Mark IMPLEMENTED when the change is complete and verification remains. Run the specified checks and inspect results. Record failures and reruns. Return affected work to IN_PROGRESS for fixes.
- Mark VERIFIED only when every linked criterion has passing evidence for the current change. Check both directions of the trace table for missing or orphaned links. Record skipped checks as gaps. Only the PO can grant ACCEPTED after verification. Record the decision, date and scope.
- For scope or contract changes, obtain PO approval first, revise affected records and rerun impacted checks. Preserve earlier decisions and invalidate stale verification for changed behavior.

## Checkpoint

Before context compaction, session termination or handoff, and after meaningful progress, update tasks.md with task states, completed work, commands, outcomes and evidence paths, decisions, blockers and the next concrete action. Persist changed requirements and contracts in their respective files. Refresh the index for changed coverage. For setup without a feature, keep the checkpoint in the index. Inspect Git status and review changes for omissions and sensitive data. Report remaining gaps and uncommitted work. Respect commit permissions.
