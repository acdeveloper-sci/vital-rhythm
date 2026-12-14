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
