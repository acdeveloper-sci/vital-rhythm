# IMP-05 · Infrastructure design

Approved at d783fef for local work. [Requirements](requirements.md) and [tasks](tasks.md) use the same numbers. Reuse [personal integration](../personal-integration.md), [live protocol](../personal-verification.md), [OpenAPI](../../docs/openapi.json) and [AWS boundaries](../../AGENTS.md). The implementation choices below are proposed. No resources or executable deployment scripts are part of this revision.

## INFRA-B · R01 · Lambda artifact

From backend, use uv 0.12.3 and CPython 3.13. The following PowerShell outline is for later authorized implementation. Allocate new, empty, ignored directories for each build outside src. Record tool versions, Git SHA, lock digest and wheel manifest. Never use local site-packages as inputs.

```powershell
uv export --locked --no-dev --no-emit-project --format requirements-txt --output-file $requirements
uv pip install --target $stage --python-version 3.13 --python-platform aarch64-manylinux2014 --only-binary :all: --require-hashes --no-deps -r $requirements
```

Fail immediately on any error. Use the complete transitive export, preserve markers and SHA-256 hashes. Require all selected wheels to match lock URLs, versions and hashes. Independently compare installed metadata and dependency closure for Linux against the manifest, including boto3 and botocore. Never omit runtime dependencies on the assumption that Lambda supplies them. Windows-only tzdata is excluded. Exercise UTC and America/Bogota against the deployed timezone database. Stop for packaging review if data is missing.

Overlay tracked [src](../../backend/src) contents at ZIP root with collision detection. Require main.py, all sibling modules, domain package and domain/scenarios.v1.json as read by replay.py. Parse the fixture and verify its digest. Reject development packages, caches, bytecode, Windows binaries, absolute or parent paths and unrelated files. Inspect every native library for ELF64 little-endian AArch64 (machine 183), matching CPython ABI and compatible Linux tags. Check installed RECORD digests, normalize generated launchers and metadata paths, sort entries and fix timestamps, modes and compression settings. Compare two clean manifests and ZIP hashes, compressed and expanded sizes against current Lambda limits. Bind that exact ZIP via CDK asset. No Windows imports as execution proof. Only investigate an alternative Linux ARM64 builder after documenting an actual blocker and obtaining review.

## INFRA-C · R02–R06 · One regional backend stack

Extend [the existing App](../../infrastructure/src/app.ts) in strict TypeScript. Keep stable construct IDs, generated physical names and a required validated hosting-origin input. No context lookups, hosted frontend resources or implicit custom-resource providers. Use the current CDK lock and node dist/app.js entry. Review synthesized resources including generated IAM and permissions.

- R02 — Users has String HASH user_id only. Activities has String HASH user_id and String RANGE activity_key. PAY_PER_REQUEST, no secondary indexes, streams or TTL. Require DeletionProtectionEnabled, DeletionPolicy Retain and UpdateReplacePolicy Retain on each. Block logical ID churn, key changes, removal, replacement and orphaned empty replacements even with retention. Require a separately approved backup, restore and migration plan for any such change. Protect the user pool against accidental deletion and replacement too.
- R03 — One Python 3.13 arm64 function, main.handler (Mangum), 512 MB, 10 seconds initially. Explicit seven-day log group. Grant only CreateLogStream and PutLogEvents on that group's streams. No Function URL. Trust Lambda for execution and scope invoke permissions to apigateway.amazonaws.com, this account, API, stage and route methods/paths including variable segments. No direct public invoke. Measure cold/warm latency and remaining execution time against Gateway and client deadlines. Never infer a guaranteed reserve from configured timeout.
- Set USERS_TABLE and ACTIVITIES_TABLE from table references. Derive JWT_ISSUER from the actual regional pool issuer, JWT_CLIENT_ID from the public client and JWT_AUDIENCE as below. No credentials, account settings or secret outputs. Disable body/header tracing. Restrict operational evidence to sanitized request IDs, status, latency, aggregate errors, throttles and duration. Review runtime logging before live use.

[Storage calls](../../backend/src/storage.py) and [transaction permissions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis-iam.html) determine the execution policy. Scope each grant to its table ARN.

| Target | DynamoDB actions | Reason |
| --- | --- | --- |
| Users | GetItem, PutItem | Consistent profile read and conditional version/receipt write in transaction |
| Activities | GetItem, Query, PutItem, DeleteItem | Locator read, ordered partition query, conditional add/edit/confirmation and move/delete |

Require dynamodb:EnclosingOperation = TransactWriteItems on write grants, separate from reads. No blanket grant, Scan, UpdateItem, index ARN or standalone ConditionCheckItem. Conditions are on Put/Delete. Do not grant a fictitious transaction IAM action. Exercise every constituent path live. Keep CloudFormation execution authority separate from runtime permissions.

### Identity and routing

R04 — Lite, self-registration, email username and automatic email verification by code, verified_email recovery only. Password minimum 12 with uppercase, lowercase, numbers and symbols requirements explicitly false. MFA off. Public client with GenerateSecret false, ALLOW_USER_SRP_AUTH and ALLOW_REFRESH_TOKEN_AUTH only, [rotation disabled for that flow](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-refresh-token.html), token revocation enabled, no hosted OAuth or Identity Pool. Specify access and ID validity 60 minutes each and refresh seven days with explicit units. Verify effective policies and actual SDK refresh before acceptance. [Default email quota](https://docs.aws.amazon.com/cognito/latest/developerguide/quotas.html) is 50 messages per account per day. Check remaining headroom including other usage, plan two controlled mailboxes, confirmations, resend and recovery. Stop on insufficient budget or delivery restrictions. No SES expansion implied.

R05 — One HTTP API, Lambda AWS_PROXY integration, payload 2.0, auto-deploy $default stage without a $default route. Generate explicit route keys from the audited inventory below. Compare both directions against [main.py](../../backend/src/main.py) and OpenAPI. Preserve exact template names for [routeKey enforcement](../../backend/src/http_api.py).

| Authorization | Route keys |
| --- | --- |
| NONE | GET /health · POST /api/v1/demo/dashboard |
| JWT | GET /api/v1/profile · PUT /api/v1/profile |
| JWT | GET /api/v1/activities · POST /api/v1/activities |
| JWT | PATCH /api/v1/activities/{activity_id} · DELETE /api/v1/activities/{activity_id} |
| JWT | GET /api/v1/dashboard · POST /api/v1/recommendations/check-in |

Use $request.header.Authorization and the pool issuer (expected https://cognito-idp.us-east-2.amazonaws.com/ followed by pool ID). [Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-jwt-authorizer.html) matches aud first and otherwise client_id. For unbound SRP access tokens without aud, use the client ID as Gateway audience and omit JWT_AUDIENCE. If a scalar aud is issued, require explicit review and bind Gateway audience and JWT_AUDIENCE to that exact value while preserving JWT_CLIENT_ID. Reject unsupported shapes. Missing audience configuration with aud can yield backend 503. Verify sanitized claim shape before opening personal traffic. The backend still checks access token_use, client, issuer, canonical sub, times, method and v2 context. ID tokens can pass Gateway and must fail before storage.

R06 — API-managed preflight for precisely the assigned Amplify HTTPS origin, no credentials, wildcard or localhost. Allowed methods GET, POST, PUT, PATCH, DELETE. Allowed headers Authorization, Content-Type, X-State-Version, Idempotency-Key. OPTIONS is managed by Gateway, not an extra application route. Test allowed and denied origins including errors. CORS does not authorize clients. Set [Stage.RouteSettings](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-apigatewayv2-stage-routesettings.html) keyed by POST /api/v1/demo/dashboard with ThrottlingRateLimit 5 and ThrottlingBurstLimit 10. Inspect the synthesized map and effective stage. Best effort, no hard spend guarantee.

## INFRA-D · R07 · Static integration

**Publication blocker.** [demoDashboard](../../frontend/src/api/demo.ts) sends a relative POST to /api/v1/demo/dashboard. [Vite](../../frontend/vite.config.ts) proxies that path only in dev and preview. Static hosting would send it to the SPA origin. Request separate approval to prefix only public replay with the same validated API origin in hosted builds, retaining relative local replay and no bearer, cookies or mutation headers. Reject invalid hosted inputs before publication. Test welcome preview, all scenarios, recovery, reset and errors against a separate HTTPS API origin. No frontend edits in INFRA-A.

| Stack output | Build or review use |
| --- | --- |
| ApiOrigin | VITE_API_BASE_URL exactly https://<api-id>.execute-api.us-east-2.amazonaws.com without trailing slash, path or stage |
| UserPoolId, UserPoolClientId | VITE_USER_POOL_ID, VITE_USER_POOL_CLIENT_ID |
| Region | VITE_AWS_REGION = us-east-2 |
| Issuer, effective audience if configured, hosting origin | Review trust and CORS, never pass tokens |
| Table names, function name, log group | Operations only, exclude from SPA |

Follow the [Gen 3 prebuilt procedure](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html). Prepare an isolated frontend-only working directory. Verify CLI help, generated amplify.jsonc, target environment and dist output mapping before publication. No Git integration, backend block, server build, custom domain or SSR. Use npm ci, api:check, typecheck and npm run build in frontend with only the four public inputs. Inspect dist and hash it. Serve static assets and index.html for hash routes. Never redirect API failures to HTML.

## INFRA-E · R08–R10 · Gates

1. **Local only after approval.** Repeat INFRA-B. In infrastructure run npm ci and npm run build, then proposed Node tests using aws-cdk-lib/assertions and node --test against compiled code. Synthesize with cdk synth --no-lookups --profile vital-rhythm and an isolated local fixture origin, explicit target region us-east-2 and no account calls. Assert positive and deliberately invalid templates per cases below. Audit assembly, IAM, asset digest and replacement risk. Repeat the [184-test baseline](../personal-evidence.md) plus new checks. Record SHA, tools, results and redacted evidence. No deployment from this gate.
2. **Preflight before any write.** Follow [identity rules](../../AGENTS.md) before each authorized account phase. Require PO-approved SHA, environment, clean tree and role review. Review Free Plan service eligibility, remaining credits and expiry, regional quotas and estimated requests, compute, storage, egress, log ingestion, Amplify hosting, Cognito and bootstrap S3/ECR costs. Verify email budget and usage alerts. No assumption of zero cost, paid upgrade or new permissions. Stop if eligibility, budget, time or authority is uncertain.
3. **Bootstrap separately.** Check standard or documented custom stack, qualifier, SSM version, assets and trusted roles against the cloud assembly. If missing, submit the bootstrap template, S3/ECR, IAM trust, restricted execution policies and costs for explicit PO authorization. No implicit administrator grant. Verify successful completion and version before deploying assets.
4. **Authorized publication.** Integration uses an approved develop SHA. Production requires a separately approved main revision. Every AWS CLI invocation includes --profile vital-rhythm --region us-east-2. With explicit approval reserve the frontend-only app via amplifygen3 create --name and obtain the actual assigned environment HTTPS origin. If only assigned on publication, use a separately approved inert static holding page and verify its final origin first. Stop if it cannot be confirmed. Never guess a domain or open CORS. Bind that exact origin, repeat synth and assertions, review CDK diff and change set including replacements, then deploy only the approved backend. Validate outputs, stage, public health and preflight. Build the SPA from those outputs. Confirm environment and artifact, then publish via amplifygen3 deploy --prebuilt --env for the approved environment. Verify the returned HTTPS origin equals the CORS input before live testing.
5. **Recovery.** Record last good assembly, output mapping, app/environment, job IDs and static digest privately. On interruption inspect CloudFormation events, resources, rollback state, current API settings and Amplify job status before retrying. Wait for in-flight operations. Stop for failed rollback, drift, unknown ownership or destructive changes. Restore a compatible last good static artifact first when safe, otherwise hold traffic. Review the previous backend template and asset against current data before an authorized rollback. Preserve tables and pool. No destroy, automatic recreation, forced update or blind replay. Recheck outputs, HTTPS, logs and smoke tests.
6. **Live gate.** Under separate permission verify actual ARM64 native import through successful invocation, fixtures, timezone behavior, CORS, all ten route outcomes, conditional writes, latency, retention and sanitized logs. Use controlled throttle probes only within approved limits. Execute [F00-T17](../F00-authentication-profile/tasks.md) using its full protocol including two accounts, two devices, missing/invalid/ID tokens, real renewal, persistence, races, safety reversal and HTTPS demo isolation. Require live evidence review before PO acceptance. Stack completion is insufficient.

## Verification cases

| Case | Criterion | Setup | Action | Expected result |
| --- | --- | --- | --- | --- |
| INFRA-TC01 | INFRA-R01-AC01 | Windows and locked inputs | Export and filter production pins for Linux CPython 3.13 | Exactly 19 matching pins and hashes at baseline. Reject changed locks, missing wheels, sdists and hash mismatches. |
| INFRA-TC02 | INFRA-R01-AC02 | Two clean builds | Compare sorted manifests, digests and native headers | Equal ZIP hashes, correct root and fixture, AArch64 ELF only. Reject nested src, missing assets and Windows files. |
| INFRA-TC03 | INFRA-R02-AC01 | Synthesized tables | Assert resource count, key types and billing | Only the two specified on-demand key schemas exist, without TTL or indexes. |
| INFRA-TC04 | INFRA-R02-AC02 | Proposed replacement or removal | Inspect policies and simulate a logical ID change in test fixtures | Both retain policies and deletion protection hold. Review rejects any destructive diff. |
| INFRA-TC05 | INFRA-R03-AC01 | Local assembly | Check asset hash, handler, runtime, environment, timeout, memory and logs | Exactly one application Lambda matches design, seven-day logs, no Function URL. |
| INFRA-TC06 | INFRA-R03-AC02 | Synthesized permissions | Expand statements by table and compare with storage calls | Only listed operations and resources pass. A Scan grant, unrelated table or unbounded invoke fails. |
| INFRA-TC07 | INFRA-R04-AC01 | Pool and client template | Assert tier, flows, attributes, recovery and password flags | Email verification, verified email recovery, public SRP and refresh only, minimum 12, no composition, secret or Identity Pool. |
| INFRA-TC08 | INFRA-R04-AC02 | Client configuration | Check explicit units, MFA, refresh compatibility and email budget | 60/60 minutes and seven days, MFA off, compatible refresh and approved send budget before live use. |
| INFRA-TC09 | INFRA-R05-AC01 | OpenAPI and application decorators | Compare exact method/path sets to synthesized resources | Ten explicit keys, two public and eight JWT, payload 2.0 and default stage. Reject catch-alls and extra routes. |
| INFRA-TC10 | INFRA-R05-AC02 | Authorizer and function environment | Compare issuer, audience and client references under both claim shapes | Matching trust configuration. Missing or unexpected audience blocks readiness. ID tokens cannot authorize personal data. |
| INFRA-TC11 | INFRA-R06-AC01 | Approved hosting origin | Assert CORS settings and reject wildcard, localhost or path-bearing input | One exact HTTPS origin, five methods, four headers and no credentials. |
| INFRA-TC12 | INFRA-R06-AC02 | Default stage | Inspect effective route settings | Only public demo has the initial 5 requests/s and burst 10 override. |
| INFRA-TC13 | INFRA-R07-AC01 | Public build inputs | Run real browser requests with the development proxy absent | Demo and preview reach the configured API without auth. Personal calls use access tokens. No configuration preserves local replay. |
| INFRA-TC14 | INFRA-R07-AC02 | Static output | Inspect bundle and test direct hash navigation and reload | Four validated inputs only, no secrets or mocks, hash routes work and no additional backend is generated. |
| INFRA-TC15 | INFRA-R08-AC01 | Clean revision and locked tools | Run assertions, offline synth, template audit and regressions | All checks pass, original 184 identities retained, no credentials, lookups or unapproved resources. |
| INFRA-TC16 | INFRA-R08-AC02 | Target readiness | Review bootstrap, role permissions, regional limits, plan and rollback evidence | Each prerequisite documented and approved or explicitly blocking. No implicit paid upgrade. |
| INFRA-TC17 | INFRA-R09-AC01 | Approved SHA and environment | Verify identity, bootstrap, hosting origin, change set, outputs and publication | Matching target and approved artifacts throughout. No temporary open origin or automatic production promotion. |
| INFRA-TC18 | INFRA-R09-AC02 | Interrupted deployment exercise | Reconcile failed stack, unknown job and stale output examples | Inspect actual state before retry, restore compatible artifacts and preserve data. No blind recreation. |
| INFRA-TC19 | INFRA-R10-AC01 | Deployed HTTPS and synthetic accounts | Probe routes, preflight, native runtime, logs and persistence | Expected authorization matrix, functional ARM64 and demo recovery, cross-user denial and no sensitive logs. |
| INFRA-TC20 | INFRA-R10-AC02 | Live evidence packet | Review F00-TC41–42, all mixed cases and rollback findings | F00-T17 verified and blockers closed before PO decision. Only explicit PO acceptance changes acceptance states. |
