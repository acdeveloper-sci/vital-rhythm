# IMP-03 browser verification protocol

Approved protocol · 2026-12-14 · F00-T07 integrates the [feature cases](README.md). No browser result is claimed for IMP-03.1. This protocol defines future executable scenarios, selector conventions and the scripts to supply after approval.

## Reproduction

Use the repository runtime baseline and installed lockfiles. Approved scripts below run from the repository root in PowerShell after the respective groups supply the tooling. Keep the runner, config and tests in tests/e2e, separated from the frontend package. Pin one local Chromium revision initially and record the exact browser and OS. Install its matching binary once with the approved runner. No AWS profile, credentials, hosted service or external fonts.

```powershell
npm --prefix frontend ci --no-audit --no-fund
npm --prefix tests/e2e ci --no-audit --no-fund
npm --prefix tests/e2e run browser:install
npm --prefix frontend run api:check
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix tests/e2e run test:contract
```

Define browser:install as playwright install chromium, typecheck as vue-tsc --noEmit against SFC-inclusive config, build as vite build. test:contract runs isolated Playwright runner tests under contract/ without a running app. From UI-B compare generated types using a temporary output outside the tracked tree. Start each service in a separate terminal from root.

```powershell
Set-Location backend
uv run --locked --offline --python 3.13 uvicorn main:app --app-dir src --host 127.0.0.1 --port 8000 --no-access-log
```

```powershell
npm --prefix frontend run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Require the preview script to run vite preview with the narrow local proxy. Confirm GET /health on port 8000 and a real public replay through port 4173 before integrated runs. Fail the run on a missing API or a mock-only suite. In a third terminal use the scripts below.

```powershell
npm --prefix tests/e2e run test:browser -- --grep "F03-TC10"
npm --prefix tests/e2e run test:browser
```

test:browser runs playwright test under browser/ with baseURL http://127.0.0.1:4173 and the matrix below. Include exact case IDs in titles. Substitute a task's case alternation for the grep value. For UI-A run typecheck/build and its available shell cases, keeping unintegrated assertions pending. For UI-B run the contract suite and applicable integrated cases. UI-C and UI-D run typecheck/build and targeted Playwright plus earlier regressions. All pending integrated checks must pass against the final build before VERIFIED. Do not count an excluded or skipped case as evidence.

## Real browser procedure

- Start fresh contexts with es-CO and America/Bogota, capturing operation names, status, sizes and counts, never raw personal data. Register response waits **before** actions. Use getByRole with Spanish names, getByLabel, click, tap, fill, check and actual keyboard Tab, arrows, Space, Enter and Escape. Assert visible results and matching network effects. Never use forced clicks, script-triggered event dispatch, DOM patches or static screenshots as proof of interaction.
- First run unmodified welcome → selector → each scenario against the local server. Distinguish any illustrative preview request from the selected instance. Check the hit point by elementFromPoint including descendants. Verify the button works even over the preview boundary. The prototype’s welcome interaction was only demonstrated by synthetic dispatch. Reproduce with actual mouse and touch, and repeat with keyboard alone.
- Validate normal dynamic D from the first response. For repeatable calendar checks acquire a real pristine reply with D=2026-12-13 using the same local API in test setup, provided the server day permits it. Seed only the approved successful envelope in a controlled reload fixture and explicitly resume. Do not override the backend clock, add test URLs or hardcode D in production. Also run a second zone, simulated browser midnight and an anchored reload. Native date widget chrome may differ. Assert actual input value and adjacent Spanish date.
- Use response comparisons for every committed replay. No stubbed happy path. Validate errors with a real invalid revision and excessive replay sent via the local API. Where a safe client prevents malformed submission, use a separately marked fault test to alter only the outbound request on the test runner side. Never weaken production checks. Use offline mode, abort after upstream processing, delayed pass-through and isolated bad-body tests for hard-to-trigger branches. Label each injection and repeat cleanly against the real API.
- Fail if the browser calls a personal endpoint, sends credential headers or changes state from a stale response. Test fresh, pending, successful, empty, blocked, conflict, failed, retry and cancellation states. Revisit both Inicio and Historial after each change. Assert no page errors or uncaught promise rejections.

### Fixture oracles

The accepted [F05 vectors](F05-demo-mode/design.md) and the real API are independent checks on rendering. Values below are expected outputs for tests only. Use fresh branches via reset between incompatible sequences.

| Choice | Minutes / sessions / active / rest-only / unknown / types | Actions and assertions |
|---|---|---|
| Carlos | 425 / 12 / 11 / 2 / 1 / 4 | Tai-chi, historical 20. Add 10-minute normal walk at D without discomfort → 435. Edit the D−6 tai-chi from 20 to 30 → 445 and historical 20. Confirm deletion of that revised row → 415 and no suggested minutes. Reset → 425 and original decision. |
| Elena | 225 / 7 / 7 / 1 / 6 / 4 | Rest without minutes. Edit the D session to moderate discomfort, expect discomfort_hold and professional precaution even after alarm closure. Repeat with severe. |
| Luis | 70 / 3 / 3 / 1 / 10 / 2 | Gap question after eight days. Test return and missing_logs separately. Remove the oldest walk → 45 and insufficient history. Delete remaining records including rest → all unknown. |

### Safety, isolation and recovery

1. On Carlos, add mild discomfort. Select “Todavía las siento”, check the associated record and active question. Decline then confirm replacement with “Ya no las siento”. Verify no historical duration on D. Replace with “Han aumentado” from the record. Edit the record, check revision invalidation and delete. Repeat with two reports. Observe the full log at each step without saving its contents in reports.
2. Report prior → current → severe → prior. Inspect alert priority before closure. Reload with explicit recovery, edit unrelated entries and check the hold. Test both declarations individually, cancellation, successful closure, new alarm, independent restrictions and interruption before and after server response. Inspect for residual minutes in explanation, panel, Insights and accessibility tree. Confirm no urgency is hidden by an overlay.
3. Change one instance, then open another context, same-context page, opener child and noopener child. Simulate a duplicate by copying only the session envelope into a new page before app initialization. Check that neither copied storage nor a reused ID auto-resumes or changes the original. Exercise lock contention, Back/Forward cache restoration, denied/quota-limited storage and reset of only one tab. Separately perform the browser’s native Duplicate Tab command if available. Label simulated duplication honestly and leave native coverage open if unavailable.
4. At 31 operations commit the last addition, inspect the 32 limit and try another. Verify no extra app request, real API rejection of 33 with demo_operation_limit, and successful reset to zero. Test a delayed response after switching cases and a lost response after an add. The retry must carry an identical prefix and candidate. Compare against the real server result, without duplicated rows.

## Visual acceptance

| Matrix | Required inspection |
|---|---|
| 320 × 720 and 390 × 844 | Touch and keyboard. Inspect small labels, form actions, selection, sticky bars and virtual-keyboard risk. Repeat with reduced motion. |
| 1024 × 768 and 1440 × 900 | Pointer and keyboard. Check header fit, welcome hit testing, column hierarchy, staff alignment and distribution. |
| 859, 860 and 861 px | Resize in place and cold load. Exactly one navigation and register control in the navigation landmark, same route, selection and draft. Repeat around any adjusted threshold. |
| 200% zoom and narrow reflow | Check tab order, visible focus, text wrapping, reachability and interaction after resizing. Record actual zoom separately from viewport emulation. |

At every required width assert document scrollWidth ≤ clientWidth and inspect control bounds, overflow inside children and active-element visibility after scrolling. Explicitly revisit prototype overflow at 320 and 1024. Inspect welcome, selector, all three homes, rhythm/detail, history, form errors and success, confirmations, Insights, profile, alarm, closure, missing-data and retry screens. Exercise the core journey at all four widths. Include representative desktop and mobile capture pairs for each state, plus breakpoint images. Record viewport and full-page views where sticky controls differ. Wait for fonts and stable data.

Review each captured image visually against [the design](DESIGN.md) and approved reference. Record hierarchy, logo, colour and typography, alignment, clipping, interaction obstructions, legibility, correction and rerun. Inspect actual CSS contrast, non-colour cues, accessible names and descriptions, landmarks, headings, aria-current, keyboard-only completion, focus return, announcement regions, 44 px targets and reduced motion. WCAG 2.2 AA is a target. Record screen-reader, high-zoom, device or browser gaps if untested. A screenshot or automated assertion alone cannot demonstrate accessibility.

### Evidence and stop condition

Use ignored .scratch/ui-lead/<revision>/<case>/<browser>-<width>-<state>.png paths, sanitized screenshots and a case-by-case review log. Disable unredacted request dumps, video and traces. In each ledger append COT date, SHA, environment, command, exit status, pass/fail/skips, warnings, screen/route, evidence location or sanitized excerpt, actual reviewer observation and unresolved risk. Distinguish isolated, injected, integrated, emulated and physical checks. Preserve failed attempts and link reruns. Block verification for a broken P0 path, unsafe guidance, lost state, isolation defect, inaccessible interaction or unresolved critical overflow. Only the PO accepts completed work.
