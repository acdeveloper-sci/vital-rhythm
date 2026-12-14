# F00 — Identity and profile design

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

### F00-R01 — Trust boundary

One stateless Python 3.13 Lambda runs Mangum and FastAPI. Only health and demo are public. On all eight personal operations require a Bearer Cognito access token. The [Gateway JWT authorizer](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-jwt-authorizer.html) must enforce signature, configured pool issuer, audience or client and temporal validity. Restrict invocation to the intended Gateway integration. An event field alone cannot establish provenance if callers can invoke Lambda directly. Never enable a public function URL or an unauthenticated route to personal handlers.

Read the v2 event from the Mangum ASGI scope at `aws.event.requestContext.authorizer.jwt.claims`. Require a trusted route, matching issuer and client_id, configured audience when aud is present, token_use exactly access, nonempty canonical UUID sub, exp after now and valid iat and optional nbf using the injected UTC clock. Reject malformed or missing required claims, anonymous direct ASGI calls and ID tokens with 401 before data access. Compare claim types as transported by Gateway, parsing decimal epoch strings strictly. Use [access-token claims](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-access-token.html) only. Approved initial policy requires the verified app client and access token for every personal operation. No new OAuth scopes in this version. If a route requires scopes, missing grants yield 403. Missing trust configuration disables personal handlers with 503. Never decode a raw header as proof, trust arbitrary identity headers, accept a user_id parameter, or use email as a key.

Inject a principal dependency, clock, ID factory and two small Boto3-backed stores into application functions. In tests only, build a fresh app and override dependencies with fixtures in the test tree. Exclude tests from deployment, with no runtime shortcut, development identity header, environment switch or alternate public entry point. Separately exercise the real principal extractor with synthetic v2 scopes. Reuse technical clients only. Construct request data per invocation. A public call must work without constructing storage clients.

### F00-R02 — Shared HTTP conventions

[OpenAPI 3.1 contract](../../docs/openapi.json) is the wire reference. Preserve GET /health without dependencies. All other operations are in scope. The HTTP adapter handles transport validation with Pydantic, maps errors, normalizes scalars and serializes output. Application functions bind the subject, read a coherent snapshot, invoke accepted domain functions, coordinate writes and return projections. Persistence adapters alone construct keys, conditions and Boto3 calls. No new framework, table, index or cache.

- Use UTF-8 application/json. Reject compressed bodies, unrecognized properties, unknown or repeated query parameters, duplicate JSON keys, duplicate mutation headers and nonfinite numbers. Reject bodies on GET/DELETE. Only the listed path/query/header scalars can convert from strings. Use canonical unsigned base-ten integers for those numbers. Reject JSON booleans, floats or strings for integer fields. Dates must round-trip YYYY-MM-DD. Optional means absent, never null. No private keys, owner, revision secrets, raw claims or internal scores in output.
- Approved transport bounds are 8 KiB per personal body and 32 KiB for demo, measured in decoded bytes before JSON parsing. No more than 12 input nesting levels. Enforce the approved string, count and numeric bounds before domain conversion. The age and minute bounds are digit budgets without health meaning. Reject invalid calendar dates and unsupported zones. Derive D once from the injected aware instant and stored zone via local_day. Store system timestamps in UTC, RFC 3339 with Z. Local dates never shift on zone changes.
- Approved public demo throttle target is 5 requests/s with burst 10 at the route boundary, subject to later deployment review. Avoid per-process counters. Require explicit browser origins for personal access and allow the specified headers through preflight at the future Gateway boundary. Never log headers, bodies, identifiers, sensitive validation inputs or query values. Apply Cache-Control no-store to application responses. Keep health independent of storage and auth failures.

**Application errors.** Return only the Error schema with a generated request_id, safe Spanish message and fields (empty unless applicable). Paths use JSON Pointer for body fields, /query/name or /headers/name otherwise. Use fixed known field names. Map required, invalid, unexpected, out_of_range and not_applicable to validation failures. Limit to 20 issues. Edge rejections may bypass the adapter. Clients must handle an absent or unfamiliar body by status, including 401, 403, 413 and 429. Never render raw exception details.

| Status | Stable code | Default message |
|---|---|---|
| 400 | malformed_request | No se pudo leer la solicitud. |
| 401 | unauthorized | Inicia sesión para continuar. |
| 403 | forbidden | No tienes permiso para realizar esta acción. |
| 404 | profile_missing | Completa tu perfil para continuar. |
| 404 | activity_missing | No se encontró el registro. |
| 409 | stale_state | Los datos cambiaron. Actualiza la información antes de continuar. |
| 409 | revision_conflict | El registro cambió. Vuelve a consultarlo. |
| 409 | duplicate_key | Esta solicitud ya se usó para otra acción. |
| 409 | date_changed | Cambió la fecha local. Actualiza tu información. |
| 409 | answer_conflict | Ya hay una respuesta para hoy. Confirma si quieres reemplazarla. |
| 409 | alarm_not_active | No hay una señal activa que cerrar. |
| 422 | demo_operation_limit | Llegaste al límite de 32 cambios. Restablece la demostración para continuar. |
| 409 | invalid_replay | Revisa los cambios de la demostración. |
| 413 | payload_too_large | La solicitud es demasiado grande. |
| 415 | unsupported_media | El formato de la solicitud no es compatible. |
| 422 | invalid_input | Revisa los campos indicados. |
| 429 | rate_limited | Espera un momento antes de volver a intentarlo. |
| 500 | internal_error | No se pudo completar la solicitud. |
| 503 | unavailable | No se pudieron consultar o guardar los datos. Inténtalo más tarde. |

### F00-R03 — Users and the shared write protocol

Users has only user_id = verified sub as partition key. Strong GetItem by that key. Store display_name (trim outer whitespace, reject control characters and blank), age, preferred_activities (unique, sorted IDs, empty allowed), timezone, timestamps, state_version and one last-write receipt. Keep email at the identity provider. No account CRUD here. Return Profile with the current local reference_date. GET before creation returns profile_missing. PUT replaces the complete editable projection. Version 0 creates once with attribute_not_exists(user_id) and sets version 1. Positive versions update only an existing matching version, preserving created_at and unrelated safety state. Missing profile on dependent routes is 404. Profile change invalidates any gap reply. Never reset the version during the life of a subject.

Every personal mutation requires X-State-Version and Idempotency-Key. Generate one UUID per intended command and retain the exact request for retry. Validate identity and schema, strongly read Users, then check the last receipt before normal preconditions. Store one receipt with key, SHA-256 of canonical method, path, sorted locator parameters, expected version and validated body (sorted keys, compact UTF-8 JSON, canonical decimals), original status and minimal result fields. Reconstruct an immediate profile replay from unchanged profile plus original reference date. Never store an entire dashboard or prior activity body in a receipt.

- Same last key and fingerprint returns the original success without mutation, including after deletion. Same last key with different fingerprint returns duplicate_key. After another success the old version fails stale_state even if the old key has aged out. No indefinite key registry. Never automatically rebase a failed request. Two devices editing different items can therefore conflict. On 409 refresh, resolve intent and use a new key for a new submission.
- Otherwise compare expected version first, then locate records, compare revision and validate business preconditions. Missing own locator returns activity_missing, stale revision returns revision_conflict. A conditional write updates Users state_version by one and replaces the receipt in the **same** transaction as activity changes. Preserve unrelated attributes. Never wrap versions. On a condition failure strongly reread the receipt before classifying a race. A matching winner replays, a competing version returns stale_state. Retry transient transaction conflicts once with the identical command, then 503. If commit status is uncertain, the client retries the original request exactly.
- No acceptance of untrusted user IDs, previous validation results or supplied timestamps. A changed local reference on a check-in returns date_changed. On success use the returned state_version and reload dashboard. Do not assume returned ids alone represent a fresh dashboard.

**Client sequence.** Use GET profile first. On profile_missing collect all profile fields, then PUT with X-State-Version 0 and a new Idempotency-Key. Each successful write returns the version to use on the next write. For a new activity send Entry directly. To edit or delete, copy activity_id, entry.activity_date and revision from Record into the path and original_date and revision query parameters. Keep the same key, body and version after transport loss. Refresh after a conflict instead of retrying against a newer state without confirmation. Treat versions as scoped to one subject and discard stale responses from previous sessions.

### F00-R04 — Verification seam

The contract test suite must check the ten operations only, ignoring framework documentation routes. Compare semantic wire shapes after resolving references, including conditional exclusions, aliases, security overrides, status codes, date strings and error examples. Normalize generated details only where wire semantics are identical. Explicitly test Gateway-only policies separately. See [verification levels](../README.md#verification-levels).

### Verification cases

Each row uses the setup and expected result in [requirements](requirements.md). See [tasks](tasks.md) for commands.

| Case | Criterion | Setup and procedure |
|---|---|---|
| F00-TC01 | F00-R01-AC01 | HTTP: parameterize all eight operations and invalid contexts. Inject a fake subject header without a Gateway event, then repeat with token_use=id and an expired exp. Spy on both adapters. |
| F00-TC02 | F00-R01-AC02 | App + stub: seed only A’s record, give B a current own version, replay A’s locator on PATCH, DELETE and check-in. Expect 404. Repeat with a forged user_id field and expect 422. |
| F00-TC03 | F00-R02-AC01 | HTTP: disable all storage and call health without headers. Check exact body and absence of environment values. |
| F00-TC04 | F00-R02-AC02 | HTTP: send truncated JSON, duplicate keys, UTF-8 payload one byte over the limit, text/plain, extra fields, booleans as integers, null optionals and nonfinite values. Check Spanish messages and field paths. |
| F00-TC05 | F00-R03-AC01 | HTTP + stub: submit ana, age 68, walk and America/Bogota, then empty preferences and UTC. Verify created_at preserved, current zone used and other subjects unchanged. |
| F00-TC06 | F00-R03-AC02 | App + stub: synchronize two writes after read with different values. Assert conditional expressions and reread. Retry with outdated version. Check missing profile on dependent routes. |
| F00-TC07 | F00-R04-AC01 | Contract: normalize references and compare methods, security, parameters, field constraints, examples and error/status sets. Exercise representative payloads against runtime responses and check the deployment import graph excludes test doubles. |

## IMP-03.1 — Frontend design

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Task ledger](tasks.md) · [OpenAPI 0.2.0](../../docs/openapi.json)

### F00-R05–R06 · Shell and movement

Apply [visual tokens, layout and interaction states](../DESIGN.md) through BrandLockup, AppShell, AppNavigation, DemoTag, ActivityGlyph, StatusNotice, FormField and ConfirmDialog. Keep Welcome and ScenarioSelector outside the authenticated shell. Use the [hash route table](../ui-integration.md) and one main landmark. The welcome button must be a native focusable control above decorative layers. Use pointer-events none on overlapping ornamental SVG. Route on one activation without relying on document-level event dispatch. Keep access usable if the preview is unavailable. Replace prototype account actions with plain “El acceso personal aún no está disponible.” Avoid promises of time savings.

### F00-R07–R08 · Profile and release checks

DemoProfile reads profile.display_name, age, preferred_activities and timezone from the confirmed DemoResult. Translate activity codes consistently, show “Perfil ficticio” and “Usa solo datos ficticios.” Do not infer email or account state. Delegate “Restablecer demostración” and “Salir de la demostración” to [F05](../F05-demo-mode/design.md). Every protected flow, including account editing and password recovery, is deferred. The integration owner enforces [the browser gate](../browser-verification.md) across features and records unresolved findings.

### Frontend verification cases

Use [the browser protocol](../browser-verification.md) and the linked criterion as the observable pass condition. Isolated fault cases supplement actual integrated flows.

| Case | Criterion | Setup and action |
|---|---|---|
| F00-TC08 | F00-R05-AC01 | Compare the brand, welcome columns, ruled measures, recommendation and rhythm to the reference at both widths. Record deviations by screen. |
| F00-TC09 | F00-R05-AC02 | Inspect font requests, computed family, weights and Spanish accents. Block font files separately and repeat navigation with fallback. |
| F00-TC10 | F00-R05-AC03 | Inspect all four glyphs, moon and empty state in colour and grayscale. Tab, hover, press and disable controls. Measure foreground/background pairs and hit areas. |
| F00-TC11 | F00-R06-AC01 | Fresh context at 320 and 1024. Check the hit target at the button centre. Click normally. Repeat via Tab then Enter and Space separately. Assert one selector, including when preview fails. |
| F00-TC12 | F00-R06-AC02 | Navigate all destinations, open add and cancel, use Back/Forward, then exit and Back. Sweep 859, 860 and 861. Check one reachable navigation and focus destination. |
| F00-TC13 | F00-R07-AC01 | For all three, compare Perfil to the successful payload. Inspect network for personal calls. Use its reset and exit controls. |
| F00-TC14 | F00-R08-AC01 | Run the full reflow and accessibility matrix in the browser protocol, including real focus traversal with sticky bars, dialogs and error summaries. |
| F00-TC15 | F00-R08-AC02 | From fresh locked dependencies check generated types, typecheck, build, run the real suite, inspect all required screenshots and record pass/fail and pending manual checks. |
