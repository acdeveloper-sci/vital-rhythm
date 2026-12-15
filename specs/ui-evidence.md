# IMP-03.2–03.6 verification record

2026-12-14 COT · develop · VERIFIED locally · PO acceptance pending

Scope covers the public Spanish demo against the accepted local API. Start with the [index](README.md) and [browser protocol](browser-verification.md). The five feature ledgers map 15 UI requirements to 37 criteria, 15 tasks and 37 named cases. Titles reuse case IDs across widths and complementary tests. Counts of executable tests differ from counts of criteria.

## Recovery and integration

The PO authorized U1–U5 on a018de3. Baseline f5430af preceded UI-A bd926e1 and UI-B a4b87ca. [F03 delivery record](F03-activity-history/tasks.md) preserves the isolated file and test inventory. One allowed implementer worked on bd926e1 from 00:53:41 to 00:58:08 COT (267 seconds). Session and storage work by the lead overlapped that interval. The exact fraction of concurrent work was not measured. No speedup estimate.

The usage limit interrupted work after the return. At 05:53 the lead compared Git, ledgers, partial files and isolated evidence before continuing. The valid installation, three untracked components and two changed task ledgers were retained. No reset, repeat delegation or reimplementation. The lead reviewed the three controlled components and eight isolated images and checked local server availability. Lead integration through the UI-C checks spanned 05:53:50–06:00:11 including form work and waits. No component rewrites. The shared staff in both routes passed against real data after recovery. The 320 px wrapper consumes six pixels of the original gutter on each side and remains six pixels inside the viewport. UI-C 0c9b836 and UI-D db95cce followed. UI-E tested the working tree based on db95cce, including the corrections below. The commit containing this record identifies the final revision.

## Reproduction and outcomes

Windows NT 10.0.26300, PowerShell, Node 24.18.0, npm 11.16.0, uv 0.12.3, Python 3.13, Playwright 1.66.0, Chromium 160.0.8195.19. The two dependency trees are separate. Vue 3.5.47, Vite 8.4.2, plugin-vue 6.1.1, vue-tsc 3.4.1, TypeScript 5.9.3, openapi-typescript 7.13.0 and lucide-vue-next 1.0.0. TypeScript 5.9.3 satisfies the generator peer dependency. npm warns about deprecation of the approved Lucide package. Local variable font licenses accompany both files.

PowerShell from repository root, each block in its own terminal as needed. Use the protocol's browser install step once on a new machine. The matching browser was already present on resumption. The clean installs below were for final reproducibility.

```powershell
$env:npm_config_cache=Join-Path $PWD '.scratch/npm'
$env:PLAYWRIGHT_BROWSERS_PATH=Join-Path $PWD '.scratch/browsers'
npm --prefix frontend ci --no-audit --no-fund
npm --prefix tests/e2e ci --no-audit --no-fund
npm --prefix frontend run api:types
npm --prefix frontend run api:check
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix tests/e2e run test:contract -- --output=../../.scratch/ui-lead/contract-output
```

Both installations exited 0 (82 and 3 packages). Regeneration and byte consistency passed without changes to the generated contract or schema rules. Typecheck passed. Production bundle built in 1.26 s, JS 136.14 kB and CSS 18.09 kB before gzip. Isolated contract tests passed 5/5 in 16.3 s, including a 15-second stalled transport. No skips.

```powershell
$env:UV_CACHE_DIR=Join-Path $PWD '.scratch/uv-cache'
Set-Location backend
uv run --locked --offline --python 3.13 pytest -q
uv run --locked --offline --python 3.13 uvicorn main:app --app-dir src --host 127.0.0.1 --port 8000 --no-access-log
```

Backend passed 97/97 in 11.01 s with the existing Starlette TestClient/httpx and Mangum event-loop deprecation warnings. No change to the accepted backend, OpenAPI 0.2.0 or infrastructure. Health returned ok. Use a separate terminal for preview.

```powershell
npm --prefix frontend run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH=Join-Path $PWD '.scratch/browsers'
npm --prefix tests/e2e run test:browser
git diff --check a018de3
```

Chromium passed 50/50 in 40.3 s with two workers, exit 0 and no skips. Local log in `.scratch/ui-lead/final2.txt`. All integrated successes came from the real loopback POST through the preview proxy. No unexpected personal endpoints, credential-bearing calls, page exceptions or unhandled rejections observed. Faults are identified separately. No forced clicks, synthetic event dispatch or test-only app routes. The contract tests do not count as browser interactions.

## Case review

| Cases | Evidence and observation |
| --- | --- |
| F00-TC08–10 | layout and entry. Wave and crest dot beside the two-weight name. Green panel, ruled measures and terracotta action visible. CDP reported a custom font for all 16 Spanish sample glyphs in each isolated specimen. Computed family and heading weight checked. Withheld both fonts at 320 and 1024. Grayscale retains distinct glyphs, moon and dashed gap. Rendered button, hover, panel and four mark contrast checks passed. |
| F00-TC11–12 | Real centre hit testing, mouse, Tab/Enter, Space with preview failure and touch emulation. One selector. One navigation and register link at cold 859/860/861 and during resize. Route, selected day, unsaved draft and Back/Forward guarded. |
| F00-TC13–15 | Compared all profile fields and exercised reset/exit. Keyboard-only creation including arrows, focus hit testing, headings, current link, labels, status, reduced motion and control bounds. Verified locked build and reviewed captures below. |
| F01-TC14–16 | All physical types and rest. Validated omission, decimal comma and point, limits 1 and 999999, positive distance through 999999.999, invalid inputs and absent perceptions with zero POSTs. Calendar checks include leap/year edges, Nov 29–30 and Dec 12–14 at anchored Dec 13, simulated midnight, Bogotá and Madrid. |
| F01-TC17–18 | Carlos changed 425 → 435 → 445 → 415 → 425. Moved one of two records with original locator and increased revision. Cancelled and confirmed deletion. Lost successful add, duplicate activation, identical retry, injected stale revision with real 409 and refresh. Real 422 from an altered duration preserved the draft and focused minutes. |
| F02-TC25–26 | Inicio and Insights display the same returned explanation. Carlos starts with Tai-chi and historical 20, still 20 after edit and omitted after deletion. Elena starts with rest. Luis starts with the eight-day gap. Isolated 27.5/28 and invalid duration pairs checked. |
| F02-TC27–29 | Two mild records, unanswered question, present, declined and confirmed replacement, correction to increased, edit invalidation and deletion. Both gap branches, Luis 45 and insufficient history, moderate and severe Elena holds. |
| F02-TC30–33 | Prior, current, severe and lower severity, explicit reload and unrelated logging. Urgency precedes closure and remains in the dialog. Escape restores focus. Two independent declarations start unchecked and neither suffices. Gentle closure without minutes, reactivation, mild, effort, moderate, severe and gap restrictions checked. Offline before send, loss after upstream success, conflict, exit during delay and deliberate retry suppressed stale advice. |
| F03-TC10–11 | Both routes traverse 14 days via Tab, Enter and Space with retained focus, selected state and announced date. Two values 30 and 35, distinct rest and unknown, mixed day and Ver with exact 999999 detail. |
| F03-TC12–14 | Minutes/sessions/active/rest-only/unknown/types matched Carlos 425/12/11/2/1/4, Elena 225/7/7/1/6/4 and Luis 70/3/3/1/10/2. Four distribution rows, coverage, continuity, no invented distance, empty history, add from a day and fresh selection checked. |
| F05-TC10–13 | Three choices and matching public IDs. Anchored zone and bounded request. Contract faults, real stale revision and invalid entry via outbound fault injection, injected 413/429/503 and malformed body. No raw error detail. |
| F05-TC14–16 | Delayed upstream response after changing instance with same count, lost response with one exact retry. Real accepted 31-entry prefix, final append, blocked next write and local safety hold at capacity. Direct 33-operation replay returned 422 demo_operation_limit. Reset restored zero. |
| F05-TC17–19 | Explicit reload, independent contexts and tabs, opener/noopener, copied envelope with competing lock, denied/quota-limited storage, no locks and corrupt data. Confirmed memory fallback. Interrupted alarm log could not resume. Cancelled, failed and retried reset. Exit, history traversal and document return could not reattach old records. |

## Visual log and corrections

Lead inspected local Chromium captures by screen in contact sheets including scrolled details. The ignored archive `.scratch/ui-lead/db95cce-ui-e/<case>/chromium-<width>-<state>.png` holds 148 images (75 full page, 46 viewport and 27 scrolled details). The protocol rerun writes the working copies to `.scratch/ui-lead/review/`. Width counts are 33 at 320, 42 at 390, 22 at 1024, 42 at 1440, one each at 859/860/861 and six at 1280. The eight isolated v2 images are separate.

- Welcome and selector retain one clear action, uninterrupted logo, aligned preview and legible rows. No horizontal scroll at 320 or 1024. At 861 the desktop navigation occupies a second line below the brand and demo badge.
- Carlos, Elena, Luis and detail pairs retain the ruled summaries and deep green guidance, with two chronological weeks below the desktop columns. On narrow screens the shortcut precedes the staff. History, exact multi-session values, missing days, empty state and the four activity rows remain distinguishable. Insights and profile use simple rows.
- Form, errors, success, retry, delete, discomfort and alarm captures show readable labels, focus, confirmations and alerts. Fixed navigation and sticky save actions cross content in full-page composites. Viewport and scrolled checks plus actual interaction confirmed reachability. No critical clipping or blocked action remained.
- Initial layout run passed 4/10. Inicio and Perfil were narrower than 44 px on desktop. Added minimum width and corrected the compact desktop header order. Rerun 10/10. Initial midnight test encountered the conservative recovery fallback when the test clock replaced navigation timing. Limited simulation to Date, updated civil-day refresh and verified the anchor. The first combined run passed 45/47. A real 422 exposed competing focus and irrelevant validation errors from alternative entry shapes. The first focus fix alone did not suffice. Scoped errors to the candidate and applicable fields. Targeted rerun 2/2. Expanded final run 50/50. Earlier group findings are retained in the task ledgers.

## Remaining limits

Chromium on Windows with emulated touch and smaller reflow viewports down to 160 px. No native Duplicate Tab command, guaranteed back-forward cache hit, physical device or virtual keyboard, real browser zoom, assistive reader, cross-browser or full WCAG certification. Multi-day safety remains covered by backend tests outside the anchored demo. Server-authored Spanish text is preserved, including the singular agreement issue in the Carlos explanation. No deployment or cloud compatibility claim. IMP-04 retains personal sign-in, real profile and full personal history. The next action is PO visual and functional review and an explicit acceptance decision.
