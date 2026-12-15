# F00 — Identity and profile requirements

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

As an account holder, I want my profile and history accessible only in my verified context. Account enrollment, sign-in, password flows and provisioning remain outside this increment.

## F00-R01 — Personal boundary

Source — F00.08, RNF05–06, TDD §§4–5 · IMP-02.1

When any personal operation is requested, the service shall require the trusted access-token subject before touching storage.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R01-AC01 | Missing, expired or malformed claims, wrong issuer/client, ID token or forged headers | Call each protected operation | 401 and zero reads or writes. Authenticated requests with disallowed scope receive 403 |
| F00-R01-AC02 | Two verified subjects with overlapping locators | Read and mutate as B using A’s identifiers | Only B keys may be used. A remains byte-identical. No foreign data or existence signal |

## F00-R02 — Public health and HTTP boundary

Source — RNF06, RNF08–10, TDD §4 · IMP-02.1

When the API handles input, it shall preserve the existing public health response and enforce the approved operation schemas and bounded errors.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R02-AC01 | No credentials, storage disabled | GET /health | 200 and exactly {"status":"ok"} |
| F00-R02-AC02 | Malformed, oversized, wrong media or invalid JSON values | Submit requests on applicable routes | 400, 413, 415 or 422 respectively with safe codes. No payload echo or writes |

## F00-R03 — Profile lifecycle

Source — F00.05–08, TDD §3 · IMP-02.1

When a subject submits a complete profile, the service shall conditionally create or replace that subject’s profile and return its current version.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R03-AC01 | New subject | Read, create with version 0, read again, then replace | 404, 201, 200, 200. Versions increase once per write. No identity or email in responses |
| F00-R03-AC02 | Concurrent creates or updates and invalid profiles | Submit competing versions and invalid inputs | Unrelated changes preserve B3.3 state. One winner per version. Loser 409. Bad zone, duplicate favourites, rest, empty alias or zero age yield 422 |

## F00-R04 — Release of contract evidence

Source — RNF05, RNF08–12, IMP-02 · IMP-02.1

When backend work is verified, the team shall demonstrate contract parity and separate local evidence from live validation.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R04-AC01 | All local adapters and a network-denied test process | Compare the running application schema and execute regressions | All ten operations match the approved wire contract. Domain, health and adapter suites pass without network |

## IMP-03.1 — Frontend increment

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

As a visitor, I want to explore the fictional app independently, read it comfortably and always know how to return.

[Shared visual specification](../DESIGN.md) · [Integration](../ui-integration.md) · [Browser gate](../browser-verification.md)

## F00-R05 — Visual foundation

Source — PRD §4, UX-01, UX-04, UX-05, UX-06, RNF01, RNF02, RNF09

While rendering public screens, the shell shall use the approved light editorial identity and Spanish content.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R05-AC01 | Welcome and dashboard | Inspect at 390 and 1440 | Wave, crest dot, two-weight wordmark, ruled hierarchy, green guidance and one primary action match the visual specification. |
| F00-R05-AC02 | Normal and blocked local font loads | Inspect computed styles and fallback | Manrope and DM Sans use specified weights when available. No external font fetch. Fallback keeps all labels and controls readable. |
| F00-R05-AC03 | Activity marks and interactive states | Compare each type, selection, disabled, focus and error | Lucide and matching custom strokes, labels and non-colour cues remain distinct. Contrast and target checks pass. |

## F00-R06 — Welcome and navigation

Source — PRD §4, F05.01, UX-01, UX-03, UX-04, UX-09, RNF01, RNF02, RNF03, RNF04

When visitors enter or change views, the shell shall provide an accessible demo path and truthful account availability.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R06-AC01 | Cold entry without identity | Activate Explorar demostración by pointer and keyboard | Each run opens one selector. No usable authentication control, token request or fabricated sign-in. |
| F00-R06-AC02 | Active demo | Use all four destinations, Registrar, Back, Forward and a stale URL after exit | One navigation is reachable at each width. Focus, current destination and demo marker agree. No stale view restores a session. |

## F00-R07 — Fictional profile

Source — F05.02, F05.05, F05.06, UX-07, UX-09, RNF04, RNF05, RNF06

When Perfil opens, the view shall present only the current fictional identity and session controls.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R07-AC01 | Each valid scenario | Open Perfil and inspect actions | Display alias, age, preferences and zone from the response. Reset and exit work. No editable identity, personal endpoint or credential field. |

## F00-R08 — Integrated browser gate

Source — UX-01, UX-02, UX-03, UX-04, UX-05, UX-06, UX-07, UX-08, UX-09, UX-10, RNF02, RNF03, RNF07, RNF09, RNF10, RNF12, RNF13

Before frontend verification, the lead shall demonstrate accessible real interactions and review rendered evidence against the approved direction.

| Criterion | Given | When | Then |
|---|---|---|---|
| F00-R08-AC01 | Mobile, desktop, zoom and breakpoint matrix | Traverse routes, dialogs and invalid forms | No horizontal overflow, clipped content, hidden focus or blocked control. Keyboard, contrast, labels, touch and reduced motion checks pass. |
| F00-R08-AC02 | Clean locked build and real local API | Run integrated suite and review captures | Record passing commands, actual interactions, network provenance, visual findings and gaps per case. No critical flow rests on simulated events or mocks. |

# IMP-04.1 · Personal integration

As a visitor, I want to sign in and recover my own account and profile safely. The PO approved decisions A1–A5 and I1–I6 on 2026-12-14 COT. This incremental specification awaits PO review. Earlier exclusions describe their original increments. Infrastructure changes, P1, advanced account management and changes to the accepted API or safety rules remain outside scope.

[Integration boundaries](../personal-integration.md) · [Design and tests](design.md) · [Tasks](tasks.md)

## F00-R09 — Public configuration and adapter

Source — A1–A3, I3–I4, F00.01–04 · AUTH-A

On application startup the shell shall enable personal access only with valid public configuration and protected Amplify token storage.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R09-AC01 | Valid environment | Initialize once | The configured pool and public client match A1–A2 and SRP. No secret or Identity Pool. |
| F00-R09-AC02 | Missing configuration or unavailable storage | Open the welcome view | Explain personal unavailability in Spanish and allow the public demo. No fallback to persistent token storage. |
| F00-R09-AC03 | Working storage | Authenticate and reload | Only library-managed auth material occupies its session namespace. Profile and activity data stay in memory. |

## F00-R10 — Registration and email verification

Source — A1–A2, F00.01–02 · AUTH-B

When a visitor creates an account the UI shall guide them through email verification before personal access.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R10-AC01 | New email | Enter invalid email or a short or mismatched password | Inline Spanish errors prevent submission. A valid matching password meeting policy can proceed. |
| F00-R10-AC02 | Pending registration | Submit, resend and confirm | Only the requested action runs once. Verification leads to explicit sign-in without creating a profile. |
| F00-R10-AC03 | Existing or throttled account | Retry registration or resend | Safe recovery options remain reachable without exposing raw provider details or account existence through copy. |

## F00-R11 — Sign-in and sign-out

Source — A1–A3, F00.03, F00.08 · AUTH-B

When credentials are submitted the application shall distinguish confirmed sign-in, incomplete challenges and failure, and support explicit exit.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R11-AC01 | Verified account | Sign in via email and SRP | Only completed sign-in and a usable session allow entry to the profile gate. |
| F00-R11-AC02 | Failed or pending sign-in | Repeat activation, cancel or return late | One attempt runs at a time. No raw error or unintended session becomes visible. |
| F00-R11-AC03 | Active account | Sign out and navigate Back | Personal state and tokens are cleared locally. No protected screen reappears even after remote failure. |

## F00-R12 — Password recovery

Source — A1–A2, F00.04 · AUTH-B

When a visitor requests recovery the UI shall support email code delivery and password reset without granting a session.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R12-AC01 | Signed-out visitor | Request recovery | Delivery instructions remain neutral. Navigation back to sign-in is available. |
| F00-R12-AC02 | Pending recovery | Confirm a new password | Only valid confirmation reaches success and returns to explicit sign-in. |

## F00-R13 — Subject-bound session

Source — A3, A5, F00.03, F00.08 · AUTH-C

While personal mode is active the session owner shall guard all protected effects by current subject and generation.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R13-AC01 | Valid refresh capability | Access expires during concurrent reads | One shared renewal supplies access tokens for the same subject. Reads resume at most once. |
| F00-R13-AC02 | Invalid refresh or missing session | Resume a protected route | Personal state is discarded and reauthentication is required without looping or replaying writes. |
| F00-R13-AC03 | In-flight requests | Exit, sign in again or switch users | Abort pending operations and ignore stale data, errors, navigation and finalizers even at equal versions. |

## F00-R14 — Protected transport and response validation

Source — A5, I3, F00.08 · AUTH-C

When invoking a personal operation the client shall enforce the pinned access-token-only contract and publish only validated responses.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R14-AC01 | Eight personal operations | Build and decode each exchange | Requests and successes agree with the binding table. Only the configured API receives the access token. |
| F00-R14-AC02 | Invalid payload or error | Receive an unexpected shape or status | No partial snapshot or unsafe text is published. Field and service errors have Spanish recovery paths. |
| F00-R14-AC03 | Untrusted client | Call a protected route | Gateway and backend trust checks cannot be replaced by a client header or test flag. |

## F00-R15 — Versioned mutations and reconciliation

Source — A3, A5, F00-R03 · AUTH-C

When a personal write is attempted the session owner shall serialize the intent, preserve exact retry identity and resolve conflicts explicitly.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R15-AC01 | One submitted intent | Lose a successful response and retry | One mutation commits. Method, target, query, body, expected version and key are identical on retry. |
| F00-R15-AC02 | Conflicting actions | Receive a conflict or missing locator | No automatic rebase. Discard obsolete targeting, refresh and require review before a new key. |
| F00-R15-AC03 | Uncertain adverse change | Timeout, lose a reply or fail dashboard refresh | No stale exercise guidance appears in any personal view until safely reconciled. |

## F00-R16 — Recoverable personal profile

Source — A4–A5, F00.05–07 · AUTH-D

After authentication the application shall resolve the profile before allowing activity work and support complete profile replacement.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R16-AC01 | New or interrupted onboarding | Get profile | Only contractual profile_missing opens creation. Other errors allow recovery without a blind PUT. |
| F00-R16-AC02 | Missing profile | Submit valid profile fields | Complete PUT at version zero creates once with 201. Successful reload skips onboarding. |
| F00-R16-AC03 | Existing profile | Read and edit in another session | All fields round-trip with 200, current version and server day. Email remains with Cognito. |

## F00-R17 — Local personal integration gate

Source — A1–A5, I5, RNF01–13 · AUTH-E

Before requesting cloud integration the team shall verify local behavior and preserve accepted regressions with separately labelled evidence.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R17-AC01 | Locked trees | Run the local protocol | All 97 backend and 55 existing frontend tests remain exercised alongside the new cases. No auth bypass exists. |
| F00-R17-AC02 | Custom forms and protected views | Complete the responsive and interaction matrix | Visible focus, accessible feedback and reachable actions survive all required widths. No critical overflow or browser errors. |

## F00-R18 — Live personal acceptance gate

Source — A1–A5, I1–I6, F00.01–08 · AUTH-E

Before final personal acceptance the team shall demonstrate the same flows on a separately authorized deployment with real provider boundaries.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| F00-R18-AC01 | Authorized environment and two synthetic users | Exercise Cognito and the hosted application | Registration, verified email, SRP, recovery, renewal, logout and persistence work across sessions and devices. |
| F00-R18-AC02 | Real Gateway, Lambda and DynamoDB | Attempt unauthorized and concurrent use | Only owned data are returned or changed. CORS, versioning, safety and HTTPS demo recovery pass independently. |
