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
