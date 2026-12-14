# IMP-04.1 · Personal verification protocol

Approved for local execution at f0be9fd. See [local results and harness setup](personal-evidence.md). Live work requires separate authorization. Use [the shared design](personal-integration.md) with the case tables for [identity](F00-authentication-profile/design.md), [activities](F01-activity-logging/design.md), [guidance](F02-recommendation-engine/design.md), [history](F03-activity-history/design.md) and [demo](F05-demo-mode/design.md). Each ID has a distinct pass condition. Tests may exercise more than one ID. Keep local and cloud results in separate rows, including repeated attempts.

## Local · F00-T16

Use the [approved browser procedure](browser-verification.md) with the [accepted UI evidence](ui-evidence.md) as the minimum regression inventory. Use synthetic accounts A and B with distinct subjects, overlapping version numbers and distinguishable histories. Run in isolated contexts with a fixed test clock where relevant. Bind injected Auth and Fetch doubles only in a dedicated test harness excluded from production builds. Do not add a runtime flag, alternative token issuer, development identity header, public proxy to protected routes or privileged browser switch. Fail local tests on unexpected AWS traffic. Exercise the production public app and real local backend separately. Anonymous personal requests against the existing local app must fail without data access. Existing trusted-event backend tests remain inside the test process.

Proposed future commands from the repository root in PowerShell after implementation approval. Keep the real preview, local API and browser installation steps from the browser procedure. Run one suite at a time. Extend existing scripts or supply the isolated test harness as part of the approved group. Include exact case IDs in test titles and use the ledger grep values to target a group. The final run must be unfiltered.

```powershell
npm --prefix frontend ci --no-audit --no-fund
npm --prefix tests/e2e ci --no-audit --no-fund
npm --prefix frontend run api:check
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix tests/e2e run test:contract
npm --prefix tests/e2e run test:browser
Push-Location backend
uv run --locked --offline --python 3.13 pytest -q
Pop-Location
```

- Preserve the 97 backend, 5 contract and 50 browser tests at 289b1e6, including real public replay, simulations and sensitivity analysis. Compare test identities and assertions. Do not compensate for skipped or removed regressions with new test counts. Inspect generated rules, production dependency graph and bundle for mock providers, example identities, secret values and unintended origins. Confirm the demo build still works without personal configuration.
- Contract tests use typed fixtures from the pinned schemas. Capture safe assertions in memory on methods, query, headers, token class, body sizes and response statuses. Verify actual command equality on retry in memory. Record only pass/fail, never token values, codes, request bodies, cursor values or receipt keys. Exercise every success, unknown status, unexpected null or property, oversized input, wrong ID class and inconsistent version. Fail on partial publication.
- Drive SDK next steps, invalid email, expired code, resend, password rules, enumeration-safe errors, unavailable storage, refresh failure and sign-out through doubles. Model an SDK completion which writes tokens after cancellation. Prove cleanup finishes before B signs in. Release A’s older reads, failed writes and refresh after B starts. Repeat after A signs back in. Check visible content, accessibility tree, storage, pending controls and next request ownership. Exercise pending, failed, successful and abandoned profile setup, including a lost 201 and subsequent 200 GET.
- Replay real demo with personal tokens present in the isolated harness. Assert no auth header, personal key or payload reaches public replay. Reset and exit must leave unrelated storage alone. Check 31/32/33 demo behavior and over 32 personal writes. Exercise independent storage denial, blocked locks and copied-tab ambiguity. No claim of token isolation from sessionStorage alone.
- Exercise a two-writer race at version V, last-receipt replay before/after intervening success and concurrent move/delete. Require one winner, no blind rebase, a current read before resubmission and a new key only for a deliberate new intent. Check list page sizes, ordering and selections after version changes. Cancel a losing request and release it while a newer command is pending.
- For alarm, closure, gap and discomfort, test failures before delivery, after upstream commit and during the following GET. Inspect Inicio, Insights, history, forms, dialogs and announced text for obsolete advice. Check duplicate activation, uncertain hold, explicit retry, prior state refresh and newer active alarms. Assert no silent replay on reauthentication. Verify missing historical fields remain absent.

### F02-TC40 · Closure-day reversal

Use the accepted backend projection as oracle. At 2026-12-14T01:00:00Z, UTC has D = 2026-12-14 and America/Bogota has D = 2026-12-13. Use synthetic history eligible for an activity under the accepted model, plus a separate branch with an independent hold. Inject time at a test boundary only.

1. In UTC report an alarm, then close explicitly on D and read the dashboard. Require closed_today, alarm_notice and, for activity, gentle, post_closure_today, no_progression and omitted duration fields.
2. At that instant replace the profile zone with America/Bogota and fetch again. The stored closure date differs from D. With no new alarm expect inactive and no closure-specific override. Do not assert that exercise or minutes must return. Confirm literal record dates did not move. An old-D check-in against the new version must fail with 409 date_changed.
3. Switch back to UTC at that instant, or remain in Bogotá until 05:00:00Z. Equality restores closed_today. Repeat after a fresh report, which removes the marker and preserves active priority. Check independent restrictions with qualifying records on both sides of the date change. This is civil-day equality, not a rolling 24-hour hold.
4. In the live gate use actual time and supported zones straddling a date boundary. Record the dates and observed transitions without modifying service clocks. If a different duration or monotonic closure policy is desired, stop for PO review before changing B3.3.

### Interaction and visual evidence

At 320×720, 390×844, 1024×768 and 1440×900 drive welcome, registration, verification/resend, sign-in, recovery/reset, expired session, onboarding, profile edit, history pagination, CRUD, questions, closure and exit. At 859/860/861 test cold load and resize with a draft. Test keyboard-only completion, real pointer actions and emulated touch. Check Tab order, Enter/Space, Escape, focus return and first invalid field, live announcements, labels, password visibility, contrast, 44 px targets, reduced motion and sticky controls. Verify scrollWidth ≤ clientWidth and usable controls with narrow reflow. Report native zoom, hardware, readers and duplicated tabs separately.

Inspect desktop and mobile captures for each new form, loading, validation, conflict, empty and retry states, long lists, alarm dialogs and both modes. Compare to [Active Editorial Wellness](DESIGN.md). Keep evidence in ignored scratch by revision, case, environment and width. Use empty secret inputs and fictional, masked values. No raw logs, private screenshots, traces or videos. No forced clicks or synthetic dispatch. Fail on critical clipping, inaccessible interaction, browser exceptions, leaks or stale guidance. Record the reviewer’s observations and rerun corrected cases.

## Mandatory live gate · F00-T17

Deferred to separately authorized cloud integration under I1–I6. No cloud commands in the local gate. Require approved target and revision, explicit deployment and test permissions, verified CLI identity/region per [repository instructions](../AGENTS.md), cost and email-quota review and two controlled test mailboxes. Use approved synthetic data only. No permission expansion, direct table editing or destructive cleanup. Keep live evidence separate from fault injection.

1. Verify deployed Lite pool, public client, SRP, recovery, password settings, validity units and HTTPS build inputs. Exercise delivery, verification, resend, login, reset, renewal and logout with real Cognito. Use actual expiry or an authorized equivalent provider condition. Never log tokens or infer immediate JWT revocation from sign-out.
2. Through the published HTTPS origin and actual HTTP API v2, verify issuer, effective audience/client and access-token enforcement. For each protected operation test missing, expired, ID and wrong-client tokens using authorized fixtures. Require rejection without data access. Test denied origin and successful preflight for allowed methods and Authorization, Content-Type, X-State-Version and Idempotency-Key as applicable. CORS is not authentication. Verify anonymous health and demo still work.
3. Complete independent A/B profiles. Check A’s history on a second device. With B’s valid token and B’s current version try A’s locator on PATCH, DELETE and discomfort confirmation. Expect 404 activity_missing for absent own targets. A foreign cursor cannot expose A’s data. Reject supplied owner fields. Re-read both subjects after each probe. Confirm real DynamoDB persistence through API reads and the deployed ARM64 integration. No admin shortcut.
4. Repeat onboarding recovery, full pagination, stale cursors, concurrent version races, exact idempotent retry, mild corrections, gap, alarms, zone reversal and independent holds through the deployed API. Label any browser-side loss injection. Confirm the stored result on a fresh session. Test secure-context demo recovery with exclusive lock support, fallback without it and no personal transfer.
5. Record tested SHA, COT date, platform, redacted assertions, pass/fail/skips, screenshots, remaining limits and reviewer. A missing environment, untested required provider behavior or unresolved security defect leaves the live gate open. Only the PO accepts personal mode after live evidence review.
