# Frontend integration · IMP-03.1

PO approved a018de3 with U1–U5 on 2026-12-14. [Visual direction](DESIGN.md) · [Browser protocol](browser-verification.md) · [Gate](README.md)

## Contract boundary

Pin [OpenAPI 0.2.0](../docs/openapi.json) from `16ecb2a`, Git blob `909470ef4a1b15b6504c652c89b576739d9569d4`. This supersedes provisional API references. Use only operation demoDashboard, POST /api/v1/demo/dashboard. No personal endpoints, identity adapters, generative client or prototype algorithm. Health is for the test harness only. The frontend can format supplied values, map labels and manage interaction state. Ranking, safety decisions, timelines, durations, counts, totals and continuity remain backend-owned.

### Approved stack and ownership

Keep the existing static Vue 3, strict TypeScript, Vite, CSS and Fetch foundation. Use Composition API and single-file components with script setup. Retain Vite feature flags as applicable. No SSR, component framework or global state package. Approved additions, selected for compatibility with existing lockfiles, then pinned and verified with npm ci.

| Location | Responsibility and reason |
|---|---|
| frontend/package.json and package-lock.json | Development dependencies @vitejs/plugin-vue for SFC compilation, vue-tsc for template and TypeScript checks, openapi-typescript for reproducible local type derivation. Runtime lucide-vue-next for named icon imports. No CDN. |
| tests/e2e/package.json and package-lock.json | Separate development-only @playwright/test and matching browser binaries. Keep runner imports resolvable from the suite and exclude tests from production. Use its runner also for isolated client tests. |
| frontend/src/api/ | Generated contract.d.ts, small checked decoder and demo client. Generate from the local file via npm run api:types. Fail npm run api:check if clean regeneration differs, including optionality and tagged unions. No generated HTTP framework. |
| frontend/src/app/ and App.vue | One root owns navigation, focus, session lifetime and notices. Inject fetch, base URL, zone provider, request timer, session storage, lock provider and ID factory. No production override for identity or decision data. |
| frontend/src/demo/ and composables/ | useDemoSession owns one confirmed snapshot and request state, useCivilDate owns formatting and date offsets, useNavigation owns bounded route changes. Provide a read-only snapshot plus intents. No mutable module singleton. |
| frontend/src/views/ and components/ | Route views map response fields and own form drafts. Presentational children receive props and emit intents. Styles in src/styles/ and licensed assets in frontend/public/fonts/. |
| frontend/vite.config.ts | Local dev and preview proxy only /api/v1/demo/dashboard to the loopback API. No browser CORS bypass. Use a public configured API base for future hosting. No secrets or machine paths in bundles. |

### Navigation contract

Static hash routes avoid hosting rewrites. Welcome #/ and selector #/demo are public. #/inicio, #/historial, #/insights and #/perfil require one validated demo. #/registrar and #/editar open the form with a memory-only return target, date and optional current locator. Missing edit context returns to Historial after session validation. Direct entry with no valid instance returns to the selector. Normalize unknown fragments to welcome. Never put records, answers, session keys or credentials in URLs or history state.

Use links for destinations, buttons for commands. On navigation update document title, scroll and focus the main heading. Confirm discard of a dirty form before leaving within the app, including Back. Restore focus to the invoking control on cancellation. History changes never resubmit. On commit replace the edit route with confirmation and a safe return action. Exit invalidates the instance before changing the route. Recheck guards on history traversal including restored documents. A preview request has its own abort handle and can never publish to the active session.

### Interfaces to freeze before parallel work

Names below denote TypeScript contracts. Resolve wire symbols from components.schemas and operations.demoDashboard, preserving strict discriminants, integer bounds, literal true and absence without null. Dates are validated strings. Keep the app ID distinct from wire activity_id.

| Boundary | Read-only input | Output or event |
|---|---|---|
| demoDashboard(request, signal) | DemoRequest, AbortSignal | Promise of validated DemoResult or typed failure with status, safe code and field issues |
| useDemoSession | Injected ports above | phase, confirmed, pending, failure, atLimit and select(scenario), submit(operation), retry(), reset(), exit(), recover() |
| AppShell / DemoTag | route, session label, busy, alert | navigate(destination), register(), reportAlarm(), exit() |
| ScenarioSelector / DemoProfile | fixed scenario choices / response profile, zone, operations used | select(scenario), reset(), exit() |
| RhythmStrip | readonly Timeline.days, selectedDate optional, compactPreview boolean | selectDay(date) only. No writes, routing, fetching or storage |
| DayMark / ActivityGlyph | Day and selected / Entry.activity_type and size | One selectable day / decorative shape with external label |
| DayDetail / HistoryDay / RecordRow | Day, Record and write availability | add(date), edit(locator), remove(locator) after confirmation |
| ActivityForm | optional Record, reference date, allowed date range, pending, field errors | save(Entry), cancel(). Parent captures locator before editing |
| SuggestionPanel / InsightsView | same validated Decision, alarm_state, alarm_notice, pending safety status | requestAnswer(question), reportAlarm(), requestClosure(). Insights links to the same action owner |
| SafetyDialog | explicit mode, D, optional question, previous confirmation and busy | answer(CheckIn) or cancel(). No inferred values |

A locator contains activity_id, original_date from entry.activity_date and current revision. For a question, take all three from the server question. Never bind by list index, type or date alone.

## F05-R07–R09 · Request and session protocol

1. **Select.** Use a new random local instance and epoch. Offer only the three known scenario IDs. Read a valid IANA zone from the browser. If unavailable, show a zone choice with a labelled example such as “Bogotá” and require confirmation. Send scenario, version 1, timezone and operations=[] without reference_date. The first valid response supplies D. Keep zone and D stable for this instance across midnight. Never post an initial profile, inline fixture, arbitrary text or real personal information.
2. **Prepare.** For a single add, edit, delete or answer, build a new immutable array from the last confirmed log plus that one operation. Answers wrap CheckIn in an answer operation. Retain order, including intentional duplicates. Reference dates always equal D. Use JSON UTF-8, Content-Type application/json, credentials omit, no user identity, authorization, mutation headers or extra fields. Check encoded size ≤32768 bytes and at most 32 actions. No secrets, raw replies or payload logging.
3. **Send.** Acquire the single-write guard synchronously before the first await. Disable other writers, announce “Guardando cambios…” and keep the last valid view labelled. Capture epoch, instance, request sequence, scenario, zone, anchor and base snapshot. Use AbortController and a bounded timeout (15 seconds). On reset, exit, new instance or owner teardown invalidate prior ownership and abort. Ordinary route changes read the same session. Compare ownership on success, failure and finally. An ignored response cannot release another operation’s guard. Never issue an automatic retry or speculative recommendation.
4. **Validate.** Require 200 and valid JSON. Check closed shapes, enum tags, fictional=true, scenario, version, zone, anchor, operation count equal to dashboard.state_version, coherent dates and exactly 14 ordered days, demo-only locators, conditional entry fields, required factors, questions, alarm state and notices. Check all decision invariants in [F02](F02-recommendation-engine/design.md). Treat missing or unsafe content as one failed response. Type generation alone supplies no runtime checks.
5. **Commit.** Publish the validated profile, dashboard and corresponding successful request as one snapshot. Refresh every view from it. On successful mutation the response already contains the new dashboard. Demo does not return the personal Acknowledgement and needs no personal GET. A replay at 32 remains readable. Show “Llegaste al límite de 32 cambios. Restablece la demostración para continuar.” Block further appends including answers while preserving precautions, reset and exit. Display remaining capacity before the last change. If a report is attempted at capacity, retain the safety notice and suppress stale advice locally, never indicate that a report was recorded.
6. **Recover.** A failed request preserves the prior log and recoverable form state. Retain the exact candidate in memory for a deliberate retry. Retry sends the same full log, without appending again. Discarding a failed ordinary edit returns to the confirmed snapshot. For conflicts, replay the last good request before offering a fresh action, discard stale locators and require new confirmation. Never rebase a command automatically. See F02 for the stricter safety barrier.
7. **Reset or exit.** Confirm destructive actions in Spanish. Reset sends the original scenario, version, zone, D and [] using an independent request generation. Publish a pristine result only on success. Failed reset leaves the previous session recoverable. Exit clears only this instance, cancels work and replaces the route with welcome. New selection always starts a fresh log and fresh D.

### Recovery across documents · approved U3

Persist one versioned, instance-keyed sessionStorage envelope with scenario, fixture version, timezone, D and successful operations only. Keep at most one active instance per document. Never store the dashboard, form drafts, auth data, clinical notes or raw network errors. The only closure flags retained are the two required fictional booleans inside a successful replay command. They are needed to reproduce the scenario. Do not keep a separate declaration history. Scope cleanup to the app namespace.

Treat inherited storage as untrusted, including opener copies. Prefer same-tab navigation and use noopener on intentional new windows. Never auto-attach a stored log on fresh navigation. Explicit reload recovery requires all of the following.

- A reload of the same app, no opener, valid envelope and a nonblocking exclusive origin lock for its random instance ID. Hold the Web Lock throughout active ownership. Release on exit/pagehide. On pageshow from back-forward cache recheck ownership and invalidate stale memory before displaying data. Never rely on navigation type or a copied key alone.
- Ask “¿Quieres retomar esta demostración?” before replay. Revalidate only allowlisted fields, the anchored date, operation union and limits before sending. Rebuild via a successful API replay before showing history or advice. No automatic retries of unsaved commands.
- New tabs, an active lock holder, duplicate candidates, unknown navigation, ambiguous ownership or missing lock support must never silently inherit history. Always offer an isolated fresh instance. Denied storage requires an in-memory session with a visible Spanish notice. Discard the local copy and offer a clean selection. If the browser presents an indistinguishable reload after the original is gone, explicit recovery is the user boundary. Never claim a browser can prove tab lineage. Do not notify, reset or clear another tab.
- On corrupt state or unavailable storage use an explicit fresh in-memory demo with “Los cambios se perderán al recargar.” If saving fails, invalidate the old recovery handle and do not silently restore an older snapshot. No localStorage fallback. For safety intents, first move the last successful envelope out of the reload path into a non-resumable key for this instance, retaining its in-memory snapshot. No candidate data goes into storage. On interruption show a conservative notice and only offer a clean start. Restore eligibility only after a valid safety response. A failed closure must still show the prior active hold. Never reactivate an older exercise suggestion by discarding a pending adverse report. If eligibility cannot be cleared, block that submission and direct the visitor to exit safely. Never persist unconfirmed answers.

### Errors and civil dates

| Condition | Response |
|---|---|
| 400, 415, 422 invalid_input | Preserve edits. Map known JSON Pointer paths including the candidate operation index to labelled controls. Otherwise “Revisa los datos e inténtalo de nuevo.” |
| 409 invalid_replay | “Este cambio ya no coincide con la demostración.” Offer reload of the confirmed replay or reset. Never silently submit a modified answer. |
| 413 or 422 demo_operation_limit | Explain size or operation limit separately. Offer reset and exit. Do not prune the log. |
| 429, timeout, offline, 5xx | “No pudimos confirmar el cambio.” Show retry when available and keep the previous valid view subject to the safety barrier. Respect throttling. |
| Invalid body, unexpected status, gateway HTML or unknown code | Generic Spanish error, no raw detail or invented login prompt. Stale aborts are silent. |

Use real Gregorian YYYY-MM-DD strings as keys and in form controls. Validate calendar components by round trip, including leap years. Use date-only arithmetic for offsets. For display, construct an isolated calendar surrogate with explicit year/month/day and format with es-CO and an explicitly matching calendar zone. Never parse a bare ISO string as a local instant, slice an instant’s ISO output for today, or add 24 hours to a local timestamp. Handle years 1–99 without a 1900 offset. “Hoy” and “Ayer” refer to D and D−1. When D differs from actual local today, label them “Fecha de la demostración” and “Día anterior” with explicit dates. Show target_date with the actual Spanish date. Keep a localized text value beside browser-dependent native date inputs. The demo edit window is D−13 through D only. Personal recording has no such lower bound.

## Conditional delegation under U5

PO authorization covers one optional assignment. Only after a frozen UI-A token/brand contract and UI-B generated types, one UI implementer may own **F03-T05 only** while the lead completes F05-T07 and F05-T08. If parallelism no longer helps, the lead executes sequentially. Remain on develop without a new branch or worktree.

- **Exclusive writes.** frontend/src/components/rhythm/ including RhythmStrip.vue, DayMark.vue, private legend and scoped CSS, plus .scratch/ui-rhythm/ for a temporary isolated mounting page, checks and screenshots. Never stage scratch. The lead owns every other path, including ActivityGlyph, token files, shared types, package files, routes, integrated tests, evidence and ledgers. No overlapping edits or shared build output. Lead scratch is .scratch/ui-lead/.
- **Read-only inputs.** [Visual guide](DESIGN.md), [F03 requirements](F03-activity-history/requirements.md), [F03 design](F03-activity-history/design.md), public contract, frozen Timeline/Day types, ActivityGlyph, date formatting helper and tokens. Use synthetic snapshots provided by the lead. No access to private documents, credentials, personal data or remote systems.
- **Interface.** RhythmStrip receives days, selectedDate and compactPreview as above, emits selectDay with the original date. Lead supplies formatDay(date) for visible and accessible Spanish labels, ActivityGlyph(type,size) and owns DayDetail. A requested interface change goes to the lead before editing. No component computes aggregates.
- **Checks and return.** Mount locally with synthetic mixed, empty and crowded fixtures using the lead-provided tools. Exercise keyboard and pointer, inspect 320/390/1024/1440 captures and report F03-TC10–11 results, file inventory, commands, warnings, screenshots and gaps. No dependency changes, backend work, Git writes, nested delegation, push or deployment.
- **Integration.** Lead reviews all files, rejects drift, wires the component into both views, reruns checks against live local replay and reviews images, then records evidence and commits. A component fixture cannot close the integrated cases.

Record actual start, end, concurrent work, integration effort and rework. Never infer sequential duration or speedup. No other branch, worktree or delegate. Supply frozen public inputs only.
