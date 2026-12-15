# IMP-05 · Infrastructure tasks

Implementation gate — PO approved INFRA-A d783fef for T01–T08 including the public transport correction. The [requirements](requirements.md) and [design](design.md) describe proposed delivery work, separate from the product ledger. No write or implementation authority carries forward.

Order — INFRA-B T01, INFRA-C T02 and T04 before T03 then T05–06, INFRA-D T07, INFRA-E local T08, authorized deployment T09, separately authorized live T10 with F00-T17, then PO decision. The approved feature ledger owns personal acceptance.

## INFRA-T01 — Package the locked runtime

- State — VERIFIED
- Depends on — INFRA-A review
- Scope — INFRA-B · Prepare a clean staging and archive procedure for backend/src.
- Verification — Follow [INFRA-R01 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T02 — Protect persistent state

- State — VERIFIED
- Depends on — INFRA-A review
- Scope — INFRA-C · Define two tables in the existing CDK app.
- Verification — Follow [INFRA-R02 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T03 — Limit compute and access

- State — VERIFIED
- Depends on — INFRA-T01, INFRA-T02, INFRA-T04
- Scope — INFRA-C · Bind Lambda, environment, explicit log group and IAM policies.
- Verification — Follow [INFRA-R03 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T04 — Provision the public client

- State — VERIFIED
- Depends on — INFRA-A review
- Scope — INFRA-C · Define Cognito Lite and its public client with explicit policies.
- Verification — Follow [INFRA-R04 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T05 — Route and authorize requests

- State — VERIFIED
- Depends on — INFRA-T03
- Scope — INFRA-C · Define the HTTP API, integration, route permissions, stage and JWT authorizer.
- Verification — Follow [INFRA-R05 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T06 — Restrict browser access

- State — VERIFIED
- Depends on — INFRA-T05
- Scope — INFRA-C · Parameterize CORS and add a per-route stage override.
- Verification — Follow [INFRA-R06 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T07 — Connect static hosting

- State — VERIFIED
- Depends on — INFRA-T06, separate frontend approval
- Scope — INFRA-D · Resolve the relative demo endpoint and prepare public outputs and static build.
- Verification — Follow [INFRA-R07 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T08 — Review local readiness

- State — VERIFIED
- Depends on — INFRA-T07
- Scope — INFRA-E · Run the local verification plan and submit a sanitized review packet.
- Verification — Follow [INFRA-R08 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T09 — Control deployment and recovery

- State — IN_PROGRESS
- Depends on — INFRA-T08, explicit target and write approvals
- Scope — INFRA-E · Prepare the target, deploy reviewed backend and publish the static artifact.
- Verification — Follow [INFRA-R09 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## INFRA-T10 — Verify live integration

- State — PENDING
- Depends on — INFRA-T09, separate live approval
- Scope — INFRA-E · Exercise platform checks and coordinate F00-T17 without duplicating its cases.
- Verification — Follow [INFRA-R10 cases](design.md#verification-cases) in the order below.
- PO acceptance — Pending

## Trace and execution history

| Requirement | Criterion | Task | Test | Environment | Evidence |
| --- | --- | --- | --- | --- | --- |
| INFRA-R01 | INFRA-R01-AC01 | INFRA-T01 | INFRA-TC01 | Local | Pass · INFRA-B checkpoint below |
| INFRA-R01 | INFRA-R01-AC02 | INFRA-T01 | INFRA-TC02 | Local | Pass · INFRA-B checkpoint below |
| INFRA-R02 | INFRA-R02-AC01 | INFRA-T02 | INFRA-TC03 | Local | Pass locally · INFRA-C below |
| INFRA-R02 | INFRA-R02-AC02 | INFRA-T02 | INFRA-TC04 | Local | Pass locally · INFRA-C below |
| INFRA-R03 | INFRA-R03-AC01 | INFRA-T03 | INFRA-TC05 | Local | Pass locally · INFRA-C below |
| INFRA-R03 | INFRA-R03-AC02 | INFRA-T03 | INFRA-TC06 | Local | Pass locally · INFRA-C below |
| INFRA-R04 | INFRA-R04-AC01 | INFRA-T04 | INFRA-TC07 | Local | Pass locally · INFRA-C below |
| INFRA-R04 | INFRA-R04-AC02 | INFRA-T04 | INFRA-TC08 | Local | Pass locally · INFRA-C below |
| INFRA-R05 | INFRA-R05-AC01 | INFRA-T05 | INFRA-TC09 | Local | Pass locally · INFRA-C below |
| INFRA-R05 | INFRA-R05-AC02 | INFRA-T05 | INFRA-TC10 | Local | Pass locally · INFRA-C below |
| INFRA-R06 | INFRA-R06-AC01 | INFRA-T06 | INFRA-TC11 | Local | Pass locally · INFRA-C below |
| INFRA-R06 | INFRA-R06-AC02 | INFRA-T06 | INFRA-TC12 | Local | Pass locally · INFRA-C below |
| INFRA-R07 | INFRA-R07-AC01 | INFRA-T07 | INFRA-TC13 | Local | Pass locally · INFRA-D below |
| INFRA-R07 | INFRA-R07-AC02 | INFRA-T07 | INFRA-TC14 | Local | Pass locally · INFRA-D below |
| INFRA-R08 | INFRA-R08-AC01 | INFRA-T08 | INFRA-TC15 | Local + readiness review | Pass locally · INFRA-E below |
| INFRA-R08 | INFRA-R08-AC02 | INFRA-T08 | INFRA-TC16 | Local + readiness review | Documented with explicit PO blockers · [readiness](readiness.md) |
| INFRA-R09 | INFRA-R09-AC01 | INFRA-T09 | INFRA-TC17 | Authorized deployment | Not run |
| INFRA-R09 | INFRA-R09-AC02 | INFRA-T09 | INFRA-TC18 | Authorized deployment | Not run |
| INFRA-R10 | INFRA-R10-AC01 | INFRA-T10 | INFRA-TC19 | Authorized live | Not run |
| INFRA-R10 | INFRA-R10-AC02 | INFRA-T10 | INFRA-TC20 | Authorized live | Not run |

## INFRA-A checkpoint · 2026-12-14 11:41 COT

- Entry — develop and locally recorded origin/develop matched c107aa91dacf61aa1c3345e9f4fa66ed3a99e3f1 with a clean tree. Favorable independent review of the published changes and selected critical files. Preserve [IMP-04.2](../personal-evidence.md), 37 ACCEPTED, 15 VERIFIED, F00-T17 PENDING, 184 passing local tests carried forward without rerun.
- Specification only — INFRA-T01–10 PENDING. Compared ten operations, storage methods, handler, frontend endpoints, templates and local tool capabilities. [CDK](../../infrastructure) currently contains an empty App, cdk.json targeting dist/app.js, strict tsconfig, package.json and npm lock. No stack or test script. Observed Node 24.18.0, npm 11.16.0, CDK CLI 2.1149.0, locked aws-cdk-lib 2.279.0 and AWS CLI 2.43.7. Compatibility still requires build and synth.
- Packaging — uv 0.12.3 help supports the proposed target, hash and binary options. Read-only uv export --locked --offline --no-cache --no-dev --no-emit-project --no-annotate --no-header returned 20 pins. Excluding Windows-only tzdata leaves 18 universal wheels and pydantic-core 2.50.5 cp313-cp313 manylinux2014_aarch64 / manylinux_2_17_aarch64. Matched SHA-256 metadata to export for all 19. Parsed the fixture JSON. No downloaded wheel bytes, installed package contents, native loading, artifact reproducibility or Lambda execution verified yet.
- Read-only readiness — initial sandbox access to CLI session cache failed. Authorized CLI retry verified project STS suffix and region under repository policy. CloudFormation DescribeStacks returned ValidationError for absent CDKToolkit. Standard bootstrap missing. Check for a compatible custom bootstrap before proposing a separate bootstrap authorization. No account writes. Free Plan eligibility, live quotas, role sufficiency and remaining mail allowance unverified.
- Hosting — AWS MCP confirms Gen 3 prebuilt workflow. Local aws amplifygen3 help and deploy help failed to render because cat was unavailable. Verify using a functioning CLI help renderer before deployment. No tool installation or configuration change. The relative public replay endpoint requires a separate frontend approval under T07.
- Next action — PO review of this draft and the scoped frontend correction. Begin INFRA-T01 only after local authorization. Bootstrap, hosting, deployment, live testing and final acceptance remain separate gates.

## Local authorization · 2026-12-14 COT

Favorable independent review and PO approval at d783fef. Clean develop matched origin/develop on resume. Local T01–T08 and read-only readiness only. No bootstrap, reservation, resource writes, live tests or acceptance.

### INFRA-T01 · Packaging in progress · 2026-12-14 COT

Locked backend regression passed 97/97 in 10.07 s with the same two deprecation warnings. Local uv export required --no-cache for sandbox compatibility. Initial artifact checks rejected host console wrappers generated by uv for FastAPI and idna. Exclude these entries after verifying their RECORD hashes and omit the empty staging lock. Compare two fresh installation roots and run independent package tests before stack work. Do not reuse intermediate archives.

The independent ZIP inventory rejected the additional jmespath CLI helper bin/jp.py. Omit it from the recorded file list and reject any remaining bin/ or scripts/ entries. Rebuild both clean artifacts before verification.

### INFRA-B checkpoint · 2026-12-14 12:08 COT

Develop based on d783fef. INFRA-T01 complete. Reproduce from root with backend/.venv/Scripts/python.exe -B -u scripts/package_lambda.py (58.20 s) then backend/.venv/Scripts/python.exe -B scripts/test_package_lambda.py (2/2 in 1.39 s). Python 3.13.13, uv 0.12.3, packaging 26.4 from the locked development environment for metadata checks only. Locked Linux closure 19/19. Two fresh targets shared a verified wheel cache. Both ZIPs byte identical, SHA-256 9592f2e751fec7f6f0bc967a38c283b0c83ab302c62e695af905e8faed4a5643. 2,732 files, 21,376,727 bytes compressed, 34,213,268 expanded. RECORD digests, main.handler, tracked sources and fixture matched. Sole native library pydantic-core 2.50.5 CPython 313 ELF64 little-endian AArch64. Hardlink fallback to copy was harmless. No native execution claimed.

Ignored .scratch/lambda/lambda.zip and manifest.json are local CDK inputs. Rebuild if missing or stale. No CDK implementation started. Next T02 and T04, then T03, T05, T06, T07 and T08. T09, T10, F00-T17 and all writes remain gated.

### INFRA-C checkpoint · 2026-12-14 COT

After f0480a1 implemented T02/T04, then T03, T05 and T06. npm --prefix infrastructure run build (9.39 s), run synth:local (6.00 s) and test (6/6, 2.31 s) passed after replacing deprecated CDK dependency calls. Programmatic app.synth with no lookups, credentials or account operations. Local origin https://hosting.invalid with a failing CloudFormation deployment rule. Template and asset inspected in ignored infrastructure/cdk.out. 31 resources, two retained tables, retained pool, public client, explicit role, logs, one Lambda, HTTP API, integration, authorizer, stage, ten routes and ten scoped permissions. Current assembly requires bootstrap version >= 6. Runtime has no JWT_AUDIENCE for the unbound client. Reject changed claims until reviewed. All results local only. Live mailbox budget, deployer authority and runtime checks remain gated.

Attribution — Codex implemented T02–T06 and produced the evidence above. Claude Code changed no CDK source.

Independent rerun by Claude Code · 2026-12-14 COT, unchanged sources over f0480a1 — npm --prefix infrastructure run build exit 0 (7.5 s), run synth:local exit 0 (3.6 s), test 6/6 (0.8 s wall, 193 ms runner). Template audit counted 31 resources: 2 tables, pool, client, log group, role, function, API, authorizer, integration, stage, 10 routes and 10 permissions. Only BootstrapVersion parameter, NeverDeployFixture and CheckBootstrapVersion rules. Assembly environment aws://unknown-account/us-east-2 requires bootstrap version 6 at /cdk-bootstrap/hnb659fds/version with the default qualifier. Two file assets, the Lambda ZIP and template, target the standard assets bucket. Packaged ZIP bytes equal the manifest SHA-256 9592f2e7…5643. The CDK asset fingerprint differs by design. Validation report has no plugin findings. git diff --check clean. Sensitive-pattern scan matched only policy property names. Open for live proof in T10 — execute-api source ARN form with the $default stage segment, effective claim shape and real IAM evaluation.

Next T07. Scope the historical F00-TC39 infrastructure freeze to the last approved pre-implementation checkpoint while preserving live checks on the accepted backend, OpenAPI, tests and bundle.

### INFRA-D checkpoint · 2026-12-14 COT · Claude Code

PO authorized the narrow transport correction in assignment 18 continuation. Implementation and verification by Claude Code. No backend, OpenAPI, visual identity or safety change.

- Change — [demo.ts](../../frontend/src/api/demo.ts) resolves the replay URL once from the four public inputs. None present keeps relative /api/v1/demo/dashboard through the existing Vite proxy. Any present input must pass the existing publicConfig validation, then replay posts to the validated execute-api origin. Otherwise replay throws a Spanish config Problem and never falls back to the page origin. Transport keeps credentials omit, no-store, redirect error, Content-Type only, 15 s timeout and the 32 KiB and 32-change limits. [App.vue](../../frontend/src/App.vue) hides Reintentar for that config Problem only. [hosted.mjs](../../frontend/scripts/hosted.mjs) via npm run build:hosted rejects missing, extra or invalid public inputs before Vite runs.
- Tests — [hosted.spec.ts](../../tests/e2e/hosted/hosted.spec.ts) with [serve.mjs](../../tests/e2e/hosted/serve.mjs) builds valid and invalid synthetic hosted variants into ignored .scratch/hosted and serves them through plain vite preview without proxy on 4175 and 4176. Every non-loopback request is intercepted. Only POST to the synthetic execute-api origin is forwarded to the local accepted backend on 127.0.0.1:8000. No real AWS endpoint is contacted.
- INFRA-TC13 — welcome preview, Carlos, Elena and Luis, reload recovery, reset, injected 500 with Spanish error and retry passed. All replay requests targeted the configured origin with POST and no Authorization, Cookie, X-State-Version or Idempotency-Key. No blocked request and no page error. The invalid build issued zero API requests, kept the CTA, hid the preview and showed the unavailable message without retry. Personal access-token behaviour remains covered by the unchanged F00 contract and browser cases.
- INFRA-TC14 — hosted output contains only index.html, assets and fonts. Bundle includes the configured API and pool values and excludes loopback, harness, synthetic token, mock, Playwright, amplify_outputs, private key, access key and identity pool value markers. Direct #/demo navigation and reload work. #/historial without data resolves to the selector. The hosted gate accepted valid inputs and rejected localhost, trailing slash, wrong region, empty pool and extra key.
- First run failed one Claude assertion that rejected the SDK property name identityPoolId. Narrowed it to a configured identity pool value. Rerun 3/3 in 6.6 s. Reviewed 320 and 1280 welcome, Carlos after reset, synthetic error and unavailable captures in .scratch/hosted/review. No clipping or identity change observed.
- F00-TC39 — [baseline.spec.ts](../../tests/e2e/contract/baseline.spec.ts) keeps the 289b1e6 comparison of every original test and runner file, backend, OpenAPI blob, bundle markers and dependencies. Its infrastructure freeze now compares 289b1e6 with d783fef, the last approved pre-implementation checkpoint, because INFRA-T01–T06 changed infrastructure under separate approval. The authorized frontend changes do not touch frozen files or dependencies.

### INFRA-E checkpoint · 2026-12-14 COT · Claude Code

Local gate executed by Claude Code on application content identical to 94a3942. Windows x64, Python 3.13.13, uv 0.12.3, Node 24.18.0, npm 11.16.0, Playwright 1.66.0 with the project browser cache .scratch/browsers. Loopback listeners: uvicorn 8000, frontend preview 4173, personal harness 4174, hosted variants 4175 and 4176.

| Check | Command | Result | Elapsed |
| --- | --- | --- | --- |
| INFRA-R01 packaging | backend/.venv/Scripts/python.exe -B -u scripts/package_lambda.py | 19 pins, 2,732 files, 21,376,727 / 34,213,268 bytes, SHA-256 9592f2e7…5643 identical to Codex, single AArch64 native library | 19.8 s, verified wheel cache |
| Package tests | backend/.venv/Scripts/python.exe -B scripts/test_package_lambda.py | 2/2 | 1.5 s |
| CDK | npm --prefix infrastructure run build, run synth:local, test | Exit 0, 31 resources, 6/6 | 12.5 s |
| Backend | uv lock --check --offline then uv run --locked --offline --python 3.13 pytest -q | 33 packages, 97/97, same two deprecations | 8.9 s |
| Frontend | npm --prefix frontend run api:check, typecheck, build | Pass | 1.4 s, 3.6 s, 1.8 s |
| Contracts incl. F00-TC39 | npm --prefix tests/e2e run test:contract | 22/22 | 18.8 s |
| Browser, first unfiltered run | npm --prefix tests/e2e run test:browser | 64/65 | 68.9 s |
| Browser, second unfiltered run | same | 65/65 | 75.9 s |
| Hosted INFRA-TC13–14 | npx --no-install playwright test hosted/ --workers=1 from tests/e2e | 3/3 | 7.4 s |

- Regression identities — 97 + 22 + 65 = 184 original identities plus 3 new hosted cases and 6 infrastructure cases. Only the F00-TC39 infrastructure line changed, as recorded in INFRA-D.
- Intermittent failure — the first browser run failed F05-TC20 F05-TC21 F00-TC29 F02-TC39 in personal.spec.ts. Playwright reported that a dialog had already been handled while the test clicked nav to personal views. An earlier p.once('dialog') handler stays registered when a view raises no dialog, then two handlers race on a later dialog. The path is the personal harness with relative replay, untouched by INFRA-T07. Isolated repeat-each=3 failed once in three. The unchanged test was not modified or retried in place. The second full run passed 65/65. Record as a pre-existing test race for a separately approved fix.
- Bundle — local frontend/dist passed the F00-TC39 marker scan. Hosted output passed INFRA-TC14.
- Readiness — read-only AWS diagnostics and the bootstrap and deployment packets are in [readiness](readiness.md). Standard bootstrap is absent. The account is on the Free plan with credits and no budget. Lambda concurrency is 10.
- Not claimed — native ARM64 execution, Lambda import, real Cognito, Gateway JWT, CORS, IAM evaluation, DynamoDB behaviour, Amplify origin and HTTPS demo recovery all remain for INFRA-T09–T10 and F00-T17.

### Cross-agent attribution · 2026-12-14 COT

| Item | Implemented by | Verified by |
| --- | --- | --- |
| INFRA-T01 packaging | Codex, f0480a1 | Codex, then Claude Code reproduction above |
| INFRA-T02–T06 CDK stack | Codex, committed by Claude Code as f05ff85 without source change | Codex, then Claude Code rerun before commit and in INFRA-E |
| INFRA-T07 transport, hosted gate, tests, F00-TC39 scope | Claude Code, 94a3942 | Claude Code |
| INFRA-T08 gate and readiness packets | Claude Code | Claude Code. PO review pending |

Next action — PO review of the readiness packet and decisions in its section 4. INFRA-T09 bootstrap and deployment, INFRA-T10 and F00-T17 remain gated. No push, main integration or acceptance.

### F05-TC20 stabilization · 2026-12-14 COT · Claude Code

PO authorized a test-only correction. Root cause confirmed with temporary logging, removed before the fix. In personal.spec.ts the four-view loop registered p.once('dialog') then clicked a nav link. The hash changes on click and hashchange raises the unresolved-change confirm afterwards. The loop's URL, decision and warning assertions could already hold before that confirm, so the historial dialog arrived after the perfil iteration had registered its own handler. Two listeners counted, two handlers accepted one dialog and Playwright raised "Cannot accept dialog which is already handled". Instrumented repeat-each=6 reproduced 1 failure.

Fix — each iteration awaits p.waitForEvent('dialog') armed before the click and accepts that exact dialog before the existing assertions. No assertion, timeout, retry or application code changed. personal.spec.ts is not in the 289b1e6 frozen set.

Results — repeat-each=12 with 2 workers 12/12 (31.0 s). repeat-each=10 with 1 worker 10/10 (47.4 s). Full npm --prefix tests/e2e run test:browser 65/65 (1.1 min). test:contract 22/22 including F00-TC39 (17.2 s).

### Readiness corrections · 2026-12-14 COT · Claude Code

PO published f423d08 and requested final readiness corrections. No AWS writes, bootstrap, deployment, Amplify reservation, application change or push.

- Execution policy — exact proposals in [iam](iam/): VitalRhythmCfnExecution (option 1), the bounded variant (option 2) and VitalRhythmWorkloadBoundary. They were derived from the official us-east-2 CloudFormation provider schemas and checked against the Service Authorization Reference. Both sources were public downloads into ignored .scratch. All 98 and 6 actions exist. There are no wildcard actions. Only CreateUserPool and four describes use `*`, limited to us-east-2. Explicit denies cover state deletion and escalation. Without a boundary, option 1 is accident protection only. Option 2 needs a separately approved RuntimeRole permissionsBoundary change. See [readiness](readiness.md) section 3 for justification, omitted handler permissions and explicit uncertainties.
- INFRA-TC16 — new static case in [stack.test.mjs](../../infrastructure/test/stack.test.mjs) binds the proposed JSON to the synthesized template. npm --prefix infrastructure run build, synth:local and test passed 7/7 (0.7 s).
- Production synthesis — local synth with placeholder account and origin into .scratch/prod-synth produced the same 31 resources. Only the NeverDeployFixture rule is local-only. The origin and account mismatch guards threw as designed. The step E assembly check accepted the production assembly and rejected the local fixture.
- Procedure — synthesize once into .scratch/deploy-assembly with HOSTING_ORIGIN, REVIEWED_ACCOUNT, reviewedOrigin context and AWS_REGION, then diff and deploy with --app on that assembly. The default cdk.out stays the test fixture. Copy-ready PowerShell steps A–I are in readiness section 5.
- INFRA-TC16 now has static evidence as well as the readiness review. The decisions table in readiness section 6 lists ten PO items.

Next action — PO decisions in readiness section 6. INFRA-T09, INFRA-T10 and F00-T17 remain gated.

### Permissions boundary finalization · 2026-12-14 COT · Claude Code

PO selected execution policy option 2. Local infrastructure change only. No IAM policy creation, bootstrap, deployment or AWS write.

- Condition keys — the Service Authorization Reference shows iam:PermissionsBoundary on CreateRole, PutRolePolicy, DeleteRolePolicy, UpdateAssumeRolePolicy, UpdateRole, UpdateRoleDescription and DeleteRole. It is absent from TagRole and UntagRole, so the earlier draft would have always denied role tagging. These two moved to the unconditioned VitalRhythm-* statement. PassRole has no such key and stays limited to lambda.amazonaws.com. Regenerated [bounded policy](iam/VitalRhythmCfnExecution.bounded.json): 98 actions, all present, 4,708 characters.
- CDK — [runtime.ts](../../infrastructure/src/runtime.ts) sets RuntimeRole permissionsBoundary to the account's VitalRhythmWorkloadBoundary. INFRA-TC06 requires it and rejects its removal. INFRA-TC16 pins the seven guarded actions, the guard ARN, the synthesized boundary and the inline-within-boundary actions and resources. Build, synth:local and test passed 7/7 (11.6 s including build).
- Runtime unchanged — a diff with the previous synthesis changed only RuntimeRole, by adding PermissionsBoundary. Inline policy, trust, Lambda, outputs and rules are identical.
- Read-only AWS — identity verified (suffix 5531, us-east-2, profile vital-rhythm). 14 roles, none matching VitalRhythm- in any case. No VitalRhythm* customer policies.
- Production synthesis — with a placeholder account and origin: 31 resources and the boundary ARN on RuntimeRole. The updated step E assembly check passed the production assembly. It rejected a copy without the boundary, the local fixture and a different origin.
- [Readiness](readiness.md) — sections 3, 5 B and E and 6 updated. The boundary policy is created before the execution policy, and step B refuses to continue if VitalRhythm-* roles already exist.

Next action — PO approval of the IAM writes and the remaining section 6 checks. INFRA-T09, INFRA-T10 and F00-T17 remain gated.

### INFRA-T09 phase A preflight · 2026-12-14 COT · Claude Code

PO approved 6557ec1 as the integration candidate with execution policy option 2 (IMP-05.2). Read-only preflight and the full local gate were run on the candidate by Claude Code. Packaging was identical (9592f2e7…5643). Results: package tests pass, CDK 7/7, backend 97/97, frontend checks pass, contracts 22/22, browser 65/65, hosted 3/3. AWS reads found an empty target, no budgets, no VitalRhythm or cdk roles or policies, and an organization SCP limiting regional writes to us-east-2. The deploying principal is administrative, without a boundary. amplifygen3 provides only preview and production environments, and no URL before the first deployment. Approval packet P1–P6 is in [readiness](readiness.md) section 7. No AWS writes.

Next action — PO approval of packet P1–P6, the environment choice (production recommended, against the proposed main) and the alert email. INFRA-T10 and F00-T17 remain gated.

### INFRA-T09 phase A execution · 2026-12-14 COT · Claude Code

PO approved packet P1–P6, environment production and the alert recipient, which is kept out of Git. Source is c58677b. It differs from candidate 6557ec1 only in specs/infrastructure readiness.md and tasks.md, so deployable code is identical.

- P1 done — budget VitalRhythm-monthly, COST, MONTHLY, 5 USD, credits excluded. ACTUAL above 50 and FORECASTED above 100 alerts with 1 email subscriber. ThresholdType is returned empty, which is the PERCENTAGE default. Plan FREE and ACTIVE before the write.
- P2–P3 done — no VitalRhythm-* roles before the write. VitalRhythmWorkloadBoundary and VitalRhythmCfnExecution were created at v1 with 0 attachments. Each live document equals the reviewed JSON with the account substituted. Access Analyzer reports no errors or warnings, only one REDUNDANT_RESOURCE suggestion (log-group VitalRhythm-* also covers VitalRhythm-*:*). It was left unchanged.

- P4 stopped, unsuccessful, without creating resources. First attempt from infrastructure/: the CDK CLI synthesizes the app through cdk.json and the app.ts origin guard stopped it before any AWS call. That is correct guard behaviour, and readiness now runs bootstrap from the repository root. Second attempt from the root (global CDK CLI 2.1149.0) at 22:37:41 UTC: CloudFormation created stack CDKToolkit in REVIEW_IN_PROGRESS. The change set stayed CREATE_IN_PROGRESS and failed at about 23:14 UTC with "Internal Failure" (deploymentErrorCode ChangeSetCreationFailed, 2,230 s). Read-only checks afterwards found 0 stack resources, 0 /cdk-bootstrap parameters, 0 cdk- buckets, 0 ECR repositories, 0 cdk- roles and VitalRhythmCfnExecution with 0 attachments. The plan is still FREE and ACTIVE with 199.999 USD. No CloudFormation hooks are active. validate-template on the version 34 template passes. CloudTrail shows no error events. The cause was not determined. P5–P6, synthesis and diff were not run. No retry and no deletion without PO approval.
- P4 retry pre-checks (PO authorized one controlled retry) — identity …5531. CDKToolkit is in REVIEW_IN_PROGRESS with 0 resources and 0 outputs. Its only change set is FAILED/UNAVAILABLE "Internal Failure", which is terminal. There are no bootstrap parameters, buckets, ECR repositories or cdk roles. The budget (5 USD) and both policies (0 attachments) were preserved and not recreated. Plan FREE and ACTIVE. AWS Health describe-events returned SubscriptionRequiredException, because the account has no Business support, so service incidents could not be checked. CDK CLI 2.1149.0 source check: bootstrap uses deployStack, which treats REVIEW_IN_PROGRESS as non-existent and creates a CREATE change set on it. It deletes only ROLLBACK_COMPLETE and ROLLBACK_FAILED stacks. The REVIEW_IN_PROGRESS stack-deleting cleanup exists only in the validation, diff and prepareStack paths, which bootstrap does not use. The retry therefore needs no deletion.
- P4 retry failed identically and execution stopped. One retry was made from the repository root at 23:19:23 UTC, with the same template, execution policy, profile, region and tags. The new change set stayed CREATE_IN_PROGRESS and failed with "Internal Failure" at 00:03:40 UTC (CLI exit 1 after 2,665 s). CDKToolkit is still REVIEW_IN_PROGRESS with two FAILED change sets and 0 resources. There are no bootstrap parameters, buckets, ECR repositories or cdk roles. VitalRhythmCfnExecution has 0 attachments. Plan FREE and ACTIVE, 199.999 USD. Two identical failures at change-set creation, before any resource, suggest a CloudFormation-side or account-level condition rather than a template or permission error: AccessDenied would be reported explicitly and the template validates. Not confirmed. P5–P6, synthesis and diff were not run. Stack deletion, further retries and diagnostic writes await the PO.
- Smoke isolation (PO authorized, 2026-12-15 UTC) — two disposable WaitConditionHandle stacks. A CREATE change set completed in 20 s (request 089fe966-…dd33) and a direct create-stack completed in 6 s (request 3904ca53-…94fd). Both were deleted after verification, and CDKToolkit, the budget and the policies were untouched. General CloudFormation, generic change-set and account-level CloudFormation failures are ruled out. The failure is specific to the bootstrap change set: its template or parameters, or the IncludeNestedStacks flag CDK always sets. The public Health feed showed no relevant incident. Discriminating tests and an alternative procedure are proposed in [readiness](readiness.md) section 8 and were not executed. Deviation: one CLI call used --debug, which echoed part of the temporary STS session token into the local tool output only. It was not stored in files or Git, and --debug is no longer used.
- Discriminating tests 1–2 (PO authorized, 2026-12-15 UTC) — 1: a minimal change set with IncludeNestedStacks reached CREATE_COMPLETE in 16 s. 2: a bootstrap v34 change set with the exact 13 parameters, capabilities and tag, without the nested flag, reached CREATE_COMPLETE in 14 s with 11 expected Adds. Both were not executed, contained 0 resources and were deleted. CDKToolkit, the budget and the policies were preserved. No --debug was used. The remaining suspects are the template combined with IncludeNestedStacks, and the CDKToolkit stack itself. The bootstrap procedure without the nested flag, on the existing CDKToolkit stack and with no deletion, is prepared in [readiness](readiness.md) section 9 and awaits PO approval.
- C1–C4 bootstrap (PO approved, 2026-12-15 UTC) — two local guards stopped before any AWS call and were corrected. The section 9 template command lost line breaks (fixed with Out-String). The parameter file had not been written yet, so the CLI rejected the call client-side. C1: change set vr-bootstrap-v34 (e9b48f27-…95db) on CDKToolkit without IncludeNestedStacks reached CREATE_COMPLETE / AVAILABLE in 15 s, which rules out the CDKToolkit stack itself. C2 passed. There were 11 Adds and no replacement. The exec role trusts only cloudformation.amazonaws.com and has only VitalRhythmCfnExecution. Deploy, publishing and lookup roles trust only the account, with null ExternalId. The bucket has a full public access block, SSE-KMS, versioning and a TLS-only policy. ECR is IMMUTABLE. SSM holds version 34. C3 failed. Executed at 00:43:44 UTC, every resource reached CREATE_FAILED within 1 s with "The security token included in the request is invalid" (IAM InvalidClientTokenId, request 36d00003-…d5d9; ECR and SSM likewise). The bucket was cancelled. The stack ended in ROLLBACK_COMPLETE at 00:44:05 UTC. Rollback removed everything: 0 cdk- buckets, roles, ECR repositories and parameters, and the execution policy has 0 attachments. Diagnosis: without a service role, CloudFormation provisions with the operator's forwarded session. The profile's credential type is `login` (aws login session for AccountFullAccessRole), and that forwarded session was rejected by IAM, ECR and SSM. The same credential issue plausibly explains the earlier change-set Internal Failures with IncludeNestedStacks. Not confirmed against AWS documentation, because MCP is unavailable. Stopped: no retry, no deletion. CDKToolkit in ROLLBACK_COMPLETE must be deleted, with PO approval, before any new bootstrap. P5–P6, synthesis and diff were not run.
- Credential isolation smoke (Encargo 27, PO authorized, 2026-12-15 UTC) — create-stack VitalRhythm-Smoke-Local with one AWS::SSM::Parameter (/ritmo-vital/smoke/local, String, Standard). No service role, us-east-2, the unchanged `aws login` profile session, no --debug. Accepted at 01:12:05 UTC. SmokeParameter CREATE_IN_PROGRESS at 01:12:09.181, then CREATE_FAILED at 01:12:09.881 with "The security token included in the request is invalid". ROLLBACK_COMPLETE at 01:12:12. The parameter was absent after rollback. The stack was deleted after verification. CDKToolkit (ROLLBACK_COMPLETE), the budget and the policies were preserved. The failure reproduces with the smallest resource that needs a downstream call, which isolates it to CloudFormation forwarding the `aws login` session. The PO's CloudShell comparison is pending.

### INFRA-T09 · Encargo 30 · 2026-12-15 UTC · BLOCKED

- Resumed develop at 39c7b66. PO reports a successful CloudShell container-role comparison and cleanup of both prior probes. Codex discovered 28 AWS skills and six MCP tools. Documentation search worked. CLI 2.43.7 confirmed the approved role, account suffix and region via STS, with the login provider and no conflicting AWS environment or profile credential sources detected.
- Both names were free. One direct CloudFormation create-stack for VitalRhythm-Smoke-Codex, no service role, only SmokeParameter (AWS::SSM::Parameter, /ritmo-vital/smoke/codex, Standard String, smoke-test). UTC events: 01:31:46.688 start, 01:31:49.080 resource creation began, 01:31:49.815 CREATE_FAILED ("The security token included in the request is invalid", no explicit error code), 01:31:50.119 rollback began, 01:31:51.694 resource DELETE_COMPLETE, 01:31:51.970 ROLLBACK_COMPLETE.
- The sandbox denied CLI login cache access during polling after rollback began. Resumed observation outside it without repeating creation. Verified the exact stack ID, its sole deleted resource and SSM ParameterNotFound before delete-stack. Stack DELETE_COMPLETE at 01:32:34.207 UTC.
- Failure reproduced. The [default CloudFormation session mechanism](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-iam-servicerole.html) does not establish a specific login incompatibility. Await PO decision on local reauthentication or AWS support investigation. No retry, bootstrap, IAM or application changes. INFRA-TC17 and TC18 remain unverified.

### INFRA-T09 · Encargo 31 · 2026-12-15 UTC · SSM probe PASS

- After PO logout/login, fresh CLI processes confirmed the approved STS role, account suffix and region, provider login, no AWS environment overrides and a login cache update at 01:35:04 UTC. Both names were free. Repeated Encargo 30 once with identical direct create-stack input and no service role. Verified the sole resource and its String value smoke-test.
- UTC events: VitalRhythm-Smoke-Codex CREATE_IN_PROGRESS 01:37:13.486, SmokeParameter CREATE_IN_PROGRESS 01:37:15.818 and initiation 01:37:16.628, parameter CREATE_COMPLETE 01:37:17.134, stack CREATE_COMPLETE 01:37:17.697. No errors.
- Cleanup by verified stack ID. DELETE_IN_PROGRESS stack 01:37:43.802 and parameter 01:37:45.857, DELETE_COMPLETE parameter 01:37:46.802 and stack 01:37:47.103. Confirmed ParameterNotFound. The renewed session worked for this probe. Root cause and bootstrap remain unverified. T09 remains blocked pending PO direction. No other AWS writes.

### INFRA-T09 · Encargo 32 · 2026-12-15 UTC · BLOCKED at assembly verification

- PO authorized empty toolkit deletion, C1–C4, P5–P6 and step E only. Clean detached candidate 6557ec1, approved project identity and region, login provider, FREE ACTIVE. Old CDKToolkit ROLLBACK_COMPLETE had no live resources. Six DELETE_COMPLETE entries, StagingBucket CREATE_FAILED then DELETE_SKIPPED without physical ID, expected bucket absent. Verified DELETE_COMPLETE after deleting only that stack.
- C1–C4 passed. Exact reviewed v34 SHA-256 and 13 inputs, all three capabilities, project tag, no nested flag. Change set available on first observation, 11 expected Adds only. CDKToolkit CREATE_COMPLETE 01:48:19.530 UTC. All 11 resources created. Version 34 in stack and SSM. Verified sole attached execution policy VitalRhythmCfnExecution by full ARN after correcting a local scalar indexing check. S3 public blocks all true and aws:kms encryption.
- P5–P6 passed. Amplify Gen 3 ritmo-vital, preview and production only, no Git source. Production holding page only at https://ritmo-vital.amplify.app with HTTPS 200, exact inert HTML and validOrigin true. No backend or product SPA published.
- Step E. Verified package hash, npm ci, build, synth:local and 7/7 infrastructure tests passed. CDK CLI 2.1149.0 synthesized production once. Ignored .scratch/deploy-assembly/VitalRhythm.template.json in the isolated candidate worktree, SHA-256 857e870154bae05c98751cfdcdcb9fa2b1d1c0b586364302a70026c30207d628. Both local check and readiness section 5 Node assertion failed on 32 vs 31 resources. All 31 local logical IDs and types present, extra CDKMetadata (AWS::CDK::Metadata, Analytics). Exact origin, absent fixture rule and runtime boundary suffix checks passed.
- Halted before cdk diff. No application execution or backend deployment. Do not repeat bootstrap or hosting. PO review of metadata discrepancy required before revising synthesis or verification. INFRA-TC17 and TC18 remain unverified.

### INFRA-T09 · Encargo 33 · 2026-12-15 UTC · Step E verified, deployment gated

- PO approved disabling CDK application usage reporting. Repeated production synthesis only, with --no-version-reporting on clean candidate 6557ec1, same target, origin, reviewed context and Lambda package. Preserved both assemblies. See readiness section 5 E.
- Ignored .scratch/deploy-assembly-33/VitalRhythm.template.json SHA-256 bdff49e95cdddfe6cc7893d1acf4cd1ca3bc3fba7cd2ece01fea9fc26bc7d444 unchanged before and after diff. Full template deep equality against Encargo 32 after removing only Resources.CDKMetadata from the in-memory reference. No metadata resource or fixture rule. Original 31-resource guard passed. Verified bootstrap roles, destination, 10 outputs, archive digest and all 31 resource definitions against the tested fixture after binding account, bucket and origin and checking CDK path annotations. npm test passed 7/7.
- CDK 2.1149.0 diff with --app pointing at that assembly and --method=change-set exited 0 within five minutes. CDK published the template and created a review change set. One stack, 31 additions, no modifications, replacements or removals, 10 outputs and BootstrapVersion parameter. Sanitized local evidence in .scratch/infra-t09-diff-33.txt in the isolated worktree.
- No security deviations observed. Eight JWT routes, two public routes, exact CORS, ten API-scoped invokes, bounded runtime role, transactional table writes and retained protected tables. No application execution. Keep T09 blocked at the separate PO authorization gate for step F. Reuse this exact assembly if approved. Live behaviour and recovery remain unverified.

### INFRA-T09 · Encargo 34 · 2026-12-15 UTC · BLOCKED after Step F rollback

- PO authorized F and, only on success, backend verification and G. Verified the target profile, STS role, account suffix and region, FREE ACTIVE plan, USD 5 monthly cost budget, CDKToolkit CREATE_COMPLETE v34 with matching SSM and scoped execution policy, Amplify production holding page HTTPS 200, no active application stack. Verified clean 6557ec1, Encargo 33 template hash, Lambda ZIP, deployment roles and 31 resource definitions. No synthesis or assembly edits.
- Ran section 5 F once with --app pointing to .scratch/deploy-assembly-33 and --require-approval any-change. CDK published the Lambda asset. Compared the real change set with the reviewed IDs and types before confirmation, 31 Add actions only. UTC events for VitalRhythm on 2026-12-15: REVIEW_IN_PROGRESS 02:00:25.316, CREATE_IN_PROGRESS 02:01:17.296, Stage (AWS::ApiGatewayV2::Stage) CREATE_FAILED 02:02:09.000. API Gateway V2 HTTP 403 AccessDenied on apigateway:TagResource for /apis/<api-id>/stages under the CloudFormation execution role. No identity-based allow. The versioned execution policy lists API Gateway HTTP verbs, without that action.
- Automatic ROLLBACK_IN_PROGRESS 02:02:09.271, ROLLBACK_COMPLETE 02:02:35.579. CDK exit 1. CloudFormation recorded 28 DELETE_COMPLETE and 3 DELETE_SKIPPED entries. Verified retained Users and Activities tables ACTIVE, PAY_PER_REQUEST with deletion protection, and retained Cognito Pool LITE with deletion protection ACTIVE. Preserve and reconcile all three physical resources before considering another deployment. No manual cleanup, permission changes, retry or frontend publication. Template digest unchanged.
- No working application stack, verified outputs or frontend settings. Post-deployment checks and smoke requests skipped. INFRA-TC17 incomplete, INFRA-TC18 remains open. Next gate is PO review of the failure, least-privilege policy analysis and a non-destructive recovery plan accounting for the retained resources. No further writes authorized.

### INFRA-T09 · Encargo 36 · 2026-12-15 UTC · Isolated Stage probe PASS

- Verified target, active free plan, unused names, template and bounded policy. Disposable CloudFormation role VRDiagStage36Cfn copied only the existing API Gateway lifecycle grant and all explicit denies. Sole new allow was apigateway:TagResource on arn:aws:apigateway:us-east-2::/apis/*/stages. IAM Access Analyzer returned INVALID_ACTION. No UntagResource grant, production policy edits or changes to the workload boundary.
- VitalRhythm-Diag-Stage36 contained a disabled-endpoint HTTP API and auto-deploy $default Stage without routes or integrations. UTC creation began 02:25:30.651, Stage CREATE_COMPLETE 02:25:36.500, stack CREATE_COMPLETE 02:25:37.058. GetStage confirmed stack-id, stack-name and logical-id system tags. CloudTrail confirmed successful CreateStage by CloudFormation using the isolated role. This validates the creation case only. The production assembly and update paths were not exercised.
- Verified exact inventory before deletion. Stage, API and disposable stack DELETE_COMPLETE by 02:26:14.932. Confirmed API absent, deleted the inline policy and verified role removal. Production execution policy remains v1 identical to the bounded reference.
- Read-only reconciliation against the exact failed VitalRhythm stack ID showed Users, Activities and Pool still DELETE_SKIPPED, protected and empty. Consistent COUNT scans returned zero for both tables. Pool had zero users and clients. No application cleanup performed.
- Alternative to import, pending separate PO approval. Freeze writers, verify identity, capture physical IDs and ownership again, ensure no dependencies, repeat all counts and abort on any mismatch. Preserve the failed stack evidence and confirm Retain before any approved stack removal. Recheck the same retained physical IDs and lack of new ownership. Only with explicit destructive approval, use a separately authorized operator, deactivate protection for one confirmed empty resource at a time, verify and remove it, then confirm absence. Restore protection on surviving resources if interrupted. Never weaken execution-role denies. Require a fresh inventory and reviewed change set before any deployment. T09 remains blocked pending PO selection and policy review.

### INFRA-T09 · Encargo 37 · 2026-12-15 UTC · Recovery verified, deployment gated

- PO authorized the isolated Stage grant, cleanup of the failed stack and three named empty resources, and a fresh diff only. STS, target region, FREE ACTIVE plan and sole execution-role attachment verified. Compared v1 to the bounded baseline before writing. IAM create-policy-version activated v2 with only TagHttpStageOnCreate on the regional HTTP stage collection. Default v2 was read back twice and matched the repository JSON after account substitution. Explicit denies and workload boundary unchanged. No API Gateway UntagResource. Access Analyzer INVALID_ACTION for this grant is the documented Encargo 36 exception. Existing Logs redundancy suggestion unchanged.
- Verified the exact failed stack, 28 deleted entries, three DELETE_SKIPPED owners and both Retain policies. No regional Lambda functions, HTTP APIs or other application stacks. Hosting was inert. No table streams, replicas, Kinesis destinations, TTL or observed write capacity in recent samples. Cognito had no domains, triggers, groups, external providers, resource servers, clients or users. Repeated consistent COUNT scans and user/client counts were zero. These are point-in-time checks, not an atomic lock against external writers.
- CloudFormation delete-stack by verified ID reached DELETE_COMPLETE at 02:34:00.687 UTC. All three protected resources survived, no new owning stack. Rechecked physical identity, consumers and contents individually. Disabled protection one at a time and rechecked empty before each deletion. Confirmed Activities absent 02:35:48 UTC, Users 02:36:48 and Pool 02:37:33. Final inventory confirmed all absent. No changes to application retention settings. Toolkit v34 CREATE_COMPLETE, SSM 34, Amplify production holding deployment and USD 5 monthly budget preserved.
- npm --prefix infrastructure test passed 7/7. Clean 6557ec1 and deploy-assembly-33 verified again, including the Encargo 33 template SHA-256 and Lambda ZIP digest recorded in readiness step F. CDK diff --method=change-set exited 0 within 295 s. The 31 additions matched every expected logical ID and type. Zero modifications, removals or replacements, ten outputs. Sanitized evidence in the isolated candidate at .scratch/infra-t09-diff-37.txt. The review stack reached DELETE_COMPLETE. No live application stack.
- Step F prepared with --no-rollback and --require-approval any-change. Await separate PO deployment authorization. Recheck identity, v2, hashes and the actual change set before confirming. Stop if the plan differs or creation stalls for five minutes. No deployment, smoke checks, SPA publication or acceptance in this increment. INFRA-TC17 and TC18 remain open.

### INFRA-T09 · Encargo 38 · 2026-12-15 UTC · Backend F and G PASS

- PO authorized the controlled backend deployment and synthetic smoke checks. Verified the approved STS account suffix, role, profile and region, FREE ACTIVE, USD 5 monthly budget, clean target, bootstrap v34, execution policy v2 and boundary exact, and existing Amplify holding page. Rechecked clean 6557ec1, the Encargo 33 template and Lambda hashes, roles and all 31 definitions. No synthesis.
- Executed readiness F once with --app pointing to deploy-assembly-33, --method=change-set --no-rollback --require-approval any-change. Matched all 31 Add IDs and types before confirming. No replacements or other changes. DisableRollback true. UTC review 02:49:31.510, creation 02:50:08.787, Stage CREATE_COMPLETE 02:51:05.415, stack CREATE_COMPLETE 02:51:06.532. CDK exit 0. Template digest unchanged.
- All 31 resources CREATE_COMPLETE. Two protected on-demand DynamoDB tables, Cognito Lite pool and public client, one runtime role, one Lambda, one log group, HTTP API with JWT authorizer, proxy integration and stage, ten routes and ten scoped Lambda permissions. Checked table keys, pool protection and email settings, secret-free client flows, revocation and lifetimes. Matched deployed Lambda hash, Python 3.13 arm64, handler, 512 MB, 10 seconds, table/auth wiring, log retention 7 days, role trust, workload boundary, scoped inline grants and transaction-only writes. No Function URL.
- Verified exact CORS, issuer and audience, eight JWT routes, two public routes, account and route scoped invokes, payload 2.0 and demo throttle 5/10. GET /health 200. POST /api/v1/demo/dashboard with synthetic DEMO-01 v1, America/Bogota, no operations returned 200 and matched 14 days, 425 minutes and tai_chi. GET /api/v1/profile without authorization returned 401. OPTIONS demo returned 204 for both origins, allowed the approved origin and omitted allow-origin for the foreign origin.
- All ten outputs matched CDK and CloudFormation. Physical identifiers and values remain in ignored .scratch/deploy/ in the candidate worktree. inventory-38.json maps logical to physical IDs. outputs.json contains ApiOrigin, Region, UserPoolId, UserPoolClientId, Issuer, HostingOrigin, UsersTable, ActivitiesTable, FunctionName and LogGroup. frontend-38.env contains only the four VITE settings from readiness H. The holding page was rechecked unchanged. No functional frontend build or publication, sign-up or authenticated live flow. Await PO direction for H/I. T09 overall and full hosted verification remain open.
