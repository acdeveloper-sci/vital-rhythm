# IMP-04.2 · Local verification · 2026-12-14 COT

Lead Codex reviewed the develop changes from f0be9fd, including AUTH-A fdb8e45, AUTH-B 1d8e136, AUTH-C 68f5ff6 and AUTH-D e96480b. The verification revision includes the final UI fixes and test sources. See the [protocol](personal-verification.md) and [task index](README.md). PO approval covers the specification and local execution only.

## Reproduction

Windows x64, Python 3.13.13, uv 0.12.3, Node 24.18.0, npm 11.16.0, Playwright 1.66.0, Chromium 160.0.8195.19. From the repository root, with populated local caches and the matching browser installed, run the commands below. Use separate terminals for the three loopback servers. Run tests sequentially. Use the same ignored npm and uv caches and browser path throughout. Online package resolution is unnecessary with populated caches.

```powershell
npm --prefix frontend ci --no-audit --no-fund --offline
npm --prefix tests/e2e ci --no-audit --no-fund --offline
Push-Location backend
uv run --locked --offline --python 3.13 pytest -q
Pop-Location
npm --prefix frontend run api:check
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix tests/e2e run test:contract

backend/.venv/Scripts/python.exe -B -m uvicorn main:app --app-dir backend/src --host 127.0.0.1 --port 8000 --no-access-log
npm --prefix frontend run preview -- --host 127.0.0.1 --port 4173 --strictPort
node tests/e2e/harness/serve.mjs
npm --prefix tests/e2e run test:browser
```

The final run launched the local Vite CLI directly from frontend and split the harness command into --build and --serve. Verified all three local listeners before browser execution. The extra preview uses a separate HTML entry, synthetic Auth and Fetch bindings and an offline Python child per test. Only the test process uses the accepted Memory store, fixed instant and principal override. No test listener exposes a protected API. Browser requests outside the local harness fail personal tests. Public replay goes through the narrow proxy to the real local app. Anonymous profile requests to the app are denied. The production entry has no test selector.

## Results and trace

- Offline installs completed in 201.32 s and 14.19 s. Exact aws-amplify 6.22.2 supplies SRP and session APIs. Its configure call resets singleton storage. The subsequent override was verified with the installed SDK. A scoped sessionStorage implementation prevents fallback and avoids clearing demo data. Existing lucide-vue-next deprecation remains outside this change.
- pytest passed 97/97 in 8.50 s including simulations and sensitivity. Two warnings concern Starlette TestClient and Mangum event-loop handling. API check passed in 2.52 s, typecheck in 5.02 s and build in 6.48 s including npm (Vite 1.61 s).
- F00-TC39 compares all 30 original test and runner files against 289b1e6, including parameterized cases and assertion bodies. Backend, infrastructure and OpenAPI are unchanged. The contract blob is 909470ef4a1b15b6504c652c89b576739d9569d4. Scans of release scripts and direct dependencies found no harness, synthetic identity, injected provider, personal proxy, private key or runtime test switch. Public demo works without personal configuration.
- [Auth](../tests/e2e/contract/auth.spec.ts), [forms](../tests/e2e/contract/forms.spec.ts), [session](../tests/e2e/contract/session.spec.ts), [personal contracts](../tests/e2e/contract/personal.spec.ts), [baseline](../tests/e2e/contract/baseline.spec.ts) and [browser journeys](../tests/e2e/browser/personal.spec.ts) include exact case IDs. F00-TC16–40, F01-TC19–21, F02-TC34–40, F03-TC15–18 and F05-TC20–21 have local coverage. Live columns remain open.
- Fault injection covers delayed SDK writes and cleanup, subject changes, A to B and A to A, refused cleanup, duplicate activation, single renewal, lost responses, exact retries, receipt eviction, conditional races, stale locators and read-only recovery. The 101-record traversal exercised limits 1, 25 and 100. The original 31/32/33 demo boundary and lock tests remain independent. Personal credentials and commands do not enter replay.
- All four check-in classes were interrupted before delivery, after commit and on refresh. The barrier persisted until reconciliation. A newer alarm overrode closure. F02-TC40 used 2026-12-14T01:00Z, the accepted backend and four walks of 20, 25, 30 and 35 minutes on December 10–13. The initial projection gave 27.5 and 28. UTC closure yielded closed_today with gentle activity, no_progression and no durations. Bogotá on December 13 yielded inactive. UTC and the Bogotá 05:00Z rollover restored closed_today. Record dates stayed literal, stale D was rejected, independent discomfort restrictions survived and a fresh alarm took priority. No client-side closure timer.

## Corrections and boundaries

Intermediate runs exposed an ESM test import, a harness build attempted before offline installation finished, isolated server lifetimes, ambiguous status and radio locators, an incorrect seed version and a missing async annotation. Scoped selectors, actual state reads and a single local server lifecycle resolved them. The first full browser run passed 64/65 in 1.4 minutes. At 390 px the recovery action raced the previous email input. Wait for the destination heading before interacting. Visual review prompted clearing stale notices and limiting the demo badge to the appropriate routes. Rechecked selection restoration, rollover, conflict notices, SDK retirement and safe resubmission.

No real email, pool issuance or revocation, Gateway token checks or CORS, DynamoDB durability, ARM64, second device, native tab duplication, nonsecure LAN, hardware touch, native zoom or assistive technology certification is inferred. Storage may be copied between tabs. Local sign-out cannot guarantee server revocation. A discarded uncertain change may need to be reported again. F00-T17 requires separate PO authorization and the full [live protocol](personal-verification.md). No release, deployment or acceptance is implied.

## AUTH-E · Final local gate

Tested application revision ec6e2c231c89468e54b5c5fd416575dca80cf184 on develop. Verification sources and ledger travel together in the following evidence commit. No subsequent application changes.

| Unfiltered run | Passed | Failed | Skipped | Elapsed |
| --- | ---: | ---: | ---: | --- |
| Locked backend | 97 | 0 | 0 | 8.50 s |
| Frontend contracts | 22 | 0 | 0 | 22.4 s (25.47 s including npm) |
| Chromium browser | 65 | 0 | 0 | 1.4 min (92.43 s including harness and startup) |

All 5 earlier consumer and 50 earlier browser identities passed alongside 17 and 15 additional tests respectively. No retries substituted for the final unfiltered run. No usage-limit interruption. The harness uses the real backend through TestClient over local process pipes for synthetic personal operations. These results do not establish live interoperability.

### Visual review

44 masked PNGs in ignored .scratch/auth/review, 22 per width at 320×720 and 1440×900. Names use width followed by welcome, create, confirm, login, recover, reset, invalid, loading, expired, onboard, profile, empty, retry, conflict, edit, long, list-end, insights, question, alarm, closure and demo. The public regression suite also generated its own ignored visual inventory. Exercised 390×844 and 1024×768, cold and resized drafts at 859/860/861, keyboard, touch emulation, pointer, reduced motion, focus, announcements and horizontal overflow. Password and code fields were masked. Captures and raw logs remain outside Git.

Reviewed contact sheets and end-of-list views. Single-column forms retain the existing fonts, hierarchy, accent colors and visible validation. The personal header carries no demo badge. The long list ends above the mobile navigation when scrolled. Fixed bars can appear across stitched full-page captures. At 320 px the closure dialog scrolls internally and the final action requires scrolling. Both declarations and cancellation were exercised. No blocking clipping observed. These are local Chromium results only.

Next boundary is PO review and separate authorization for the live work. The 37 prior acceptances remain intact. No personal task is accepted.
