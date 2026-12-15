# IMP-05.1 · INFRA-T08 readiness and authorization packets

Prepared by Claude Code on 2026-12-14 COT for PO review. Proposals only. Nothing below has been executed against the account except the read-only diagnostics in section 1. Bootstrap, IAM writes, Amplify reservation, deployment and live checks each need separate explicit PO approval. See [design INFRA-E](design.md#infra-e--r08r10--gates) and [AWS boundaries](../../AGENTS.md#aws-operating-boundaries).

## 1. Read-only diagnostics · 2026-12-14 COT

Identity check first: `aws sts get-caller-identity --profile vital-rhythm --region us-east-2` returned the project account ending in 5531 through an assumed role named AccountFullAccessRole. Every later call used the same explicit profile and region. Output was redacted before display. Not the excluded account ending in 2441.

| Check | Result | Readiness meaning |
| --- | --- | --- |
| CloudFormation CDKToolkit | Does not exist | Standard bootstrap absent |
| SSM /cdk-bootstrap/ prefix | No parameters | No custom bootstrap with any qualifier |
| Active CloudFormation stacks | None | No ownership conflicts. VitalRhythm stack absent |
| S3 buckets starting cdk- · ECR repositories | 0 · 0 | No orphaned bootstrap storage |
| Amplify apps | None | No reserved hosting origin yet |
| Cognito user pools · DynamoDB tables · HTTP APIs | 0 · 0 · 0 | Clean target region |
| Lambda account settings | Concurrency limit 10, unreserved 10, 0 functions | New-account default. Sufficient for the 5 rps demo throttle at sub-second latency. No reserved concurrency possible |
| Free plan state | FREE, ACTIVE, about 200 USD credits remaining, expires 2027-05-25 | Credits available. Service eligibility not machine-verified |
| AWS Budgets | None configured | Usage alerts required by design are missing |
| SES v2 account | Sandbox, 200 per 24 h | Not used. Cognito default email applies |
| Local assembly | Requires bootstrap version 6 or later, default qualifier hnb659fds | Standard bootstrap version 34 satisfies it |
| Local CLI | CDK 2.1149.0, aws-cdk-lib locked 2.279.0, AWS CLI 2.43.7 with amplifygen3 | amplifygen3 help renders with AWS_PAGER set to empty, closing the INFRA-A rendering gap |

The deploying role's effective permissions were not simulated. Its name suggests broad access, which is not evidence of authority. AWS MCP tool listing fails in Claude Code. This was recorded as nonblocking. Official documentation retrieved earlier by Codex and the local CLI help were used instead.

## 2. Bootstrap authorization packet

**Proposed operation.** Bootstrap runs only after the chosen execution policy exists (section 3, steps B–C). The account is captured from STS at execution time and never committed.

**Template.** Modern CDK bootstrap template, BootstrapVersion 34. It was extracted locally with `cdk bootstrap --show-template` into ignored .scratch/bootstrap/template.yaml (810 lines). Default qualifier hnb659fds. Stack name CDKToolkit.

| Resource | Physical name pattern | Notes |
| --- | --- | --- |
| S3 StagingBucket and bucket policy | cdk-hnb659fds-assets-ACCOUNT-us-east-2 | SSE-KMS with the AWS managed aws/s3 key. Public access block on, versioning on, noncurrent versions expire after 30 days, TLS-only policy. Holds the 21.4 MB Lambda ZIP and templates |
| KMS key | Not created | The CLI passes AWS_MANAGED_KEY by default. No key cost |
| ECR ContainerAssetsRepository | cdk-hnb659fds-container-assets-ACCOUNT-us-east-2 | Always created by the template. Unused, because there are no image assets. An empty repository has no storage charge |
| IAM FilePublishingRole | cdk-hnb659fds-file-publishing-role-ACCOUNT-us-east-2 | Writes assets to the bucket |
| IAM ImagePublishingRole | cdk-hnb659fds-image-publishing-role-ACCOUNT-us-east-2 | Unused |
| IAM LookupRole | cdk-hnb659fds-lookup-role-ACCOUNT-us-east-2 | ReadOnlyAccess for context lookups. The app performs none |
| IAM DeploymentActionRole | cdk-hnb659fds-deploy-role-ACCOUNT-us-east-2 | Creates and executes change sets, passes the execution role |
| IAM CloudFormationExecutionRole | cdk-hnb659fds-cfn-exec-role-ACCOUNT-us-east-2 | Receives VitalRhythmCfnExecution. The template defaults to AdministratorAccess only when no policy is passed |
| SSM parameter | /cdk-bootstrap/hnb659fds/version | Value 34 after success |

**Trust.** Without --trust, the publishing, lookup and deploy roles trust only principals in the same account. The execution role trusts only cloudformation.amazonaws.com. No cross-account trust is proposed.

**Cost on the Free plan.** S3 storage is a few tens of MB including versions, and requests are negligible. An empty ECR repository, IAM roles and a standard SSM parameter cost nothing. There is no KMS key, no NAT gateway and no always-on compute. Expected cost is well under 1 USD per month, drawn from the remaining credits. The PO confirms service eligibility (section 6).

**Failure reconciliation.** Inspect CDKToolkit events first. From ROLLBACK_COMPLETE, delete only the failed CDKToolkit stack, with PO approval, then retry. A versioned bucket kept by a failed rollback is emptied and removed only with explicit approval. A partially created bucket is never reused blindly. On success verify the SSM value is 34, the bucket's encryption and public access block, and that the execution role has VitalRhythmCfnExecution attached and not AdministratorAccess.

## 3. Execution policy VitalRhythmCfnExecution

The approved execution policy is [option 2](iam/VitalRhythmCfnExecution.bounded.json) with its [workload boundary](iam/VitalRhythmWorkloadBoundary.json). Substitute `<ACCOUNT>` only at execution time. The unbounded alternative is historical.

### Derivation and evidence

- **Sources.** Two public, official, machine-readable references, downloaded read-only into ignored .scratch. The first is the CloudFormation resource-provider schemas for us-east-2 (schema.cloudformation.us-east-2.amazonaws.com/CloudformationSchema.zip), which list each handler's required permissions. The second is the AWS Service Authorization Reference (servicereference.us-east-1.amazonaws.com), which gives action names, resource types and condition keys. The aws-iam skill guided the escalation and PassRole review. The AWS MCP remains unavailable here.
- **Inventory.** 12 resource types in the template: DynamoDB Table ×2, Cognito UserPool and UserPoolClient, Logs LogGroup, IAM Role, Lambda Function, Lambda Permission ×10, and the ApiGatewayV2 Api, Authorizer, Integration, Stage and Route ×10. Every create, read, update and delete handler permission was compared with the grants. Each omission is listed below.
- **Validation.** `node .scratch/policycheck.cjs` found all 98 base actions and all 6 boundary actions in the Service Authorization Reference. There are no wildcard actions. Sizes are 4,457 and 4,708 non-whitespace characters, under the 6,144 limit for managed policies. The new [INFRA-TC16](../../infrastructure/test/stack.test.mjs) ties the JSON to the synthesized template. It checks that every template type has a create grant. It checks that `*` resources appear only in the two justified statements and only in us-east-2. It checks the stack-prefixed names, the explicit denies, the PassRole condition and the bounded guard. It also checks that the runtime role's inline grants fit inside the boundary.

### Physical names and resource scoping

The template names no table, function, role or log group. CloudFormation therefore generates stack-name-prefixed names: VitalRhythm-Users-…, VitalRhythm-Activities-…, VitalRhythm-RuntimeRole-…, VitalRhythm-Backend-… and VitalRhythm-RuntimeLogs-…. Grants use `VitalRhythm-*` for these types. The HTTP API is named VitalRhythm, but its ARN uses a random ID, so /apis/* is scoped by region only. User pool ARNs use a random pool ID, so userpool/* is scoped by account and region.

| Statement | Grants | Justification |
| --- | --- | --- |
| TablesLifecycleWithoutDelete | Create, describe and update tables, plus their tags and read-handler describes | No DeleteTable. Both tables are Retain with deletion protection |
| UserPoolCreateHasNoResourceArn | cognito-idp:CreateUserPool on `*`, us-east-2 only | The action has no resource type in the Service Authorization Reference |
| UserPoolAndClientLifecycleWithoutPoolDelete | Pool describe, update, MFA config and tags. Client create, describe, update and delete | No DeleteUserPool. The pool is Retain with deletion protection. The client is replaceable |
| RuntimeRoleLifecycleInlineOnly | Role create, update and delete, inline policies, tags and lists on role/VitalRhythm-* | No AttachRolePolicy, so no managed policy such as AdministratorAccess can be attached |
| PassRuntimeRoleToLambdaOnly | iam:PassRole on role/VitalRhythm-* with iam:PassedToService lambda.amazonaws.com | Never `*`. No other service |
| FunctionLifecycleAndInvokePermissions | Function lifecycle, read-handler gets, recursion and runtime config, tags, AddPermission and RemovePermission on function:VitalRhythm-* | Covers the function and the 10 invoke permissions |
| ReadLambdaAssetFromBootstrapBucket | s3:GetObject and s3:GetObjectVersion on the bootstrap assets bucket | Lambda fetches code using the caller's permissions |
| LogGroupLifecycle | Create, delete, retention, data-protection read and delete, and tags on log-group:VitalRhythm-* | The log group is replaceable |
| DescribeCallsHaveNoResourceArn | logs:DescribeLogGroups, DescribeIndexPolicies, DescribeResourcePolicies and ec2:DescribeNetworkInterfaces on `*`, us-east-2 only | Read-only and with no resource type. The ec2 call is listed in the Lambda delete handler |
| HttpApiLifecycleAndTags | apigateway GET, POST, PUT, PATCH and DELETE on /apis, /apis/* and /tags/* | HTTP API control plane |
| TagHttpStageOnCreate | apigateway:TagResource on arn:aws:apigateway:us-east-2::/apis/*/stages | Stage collection only. PO-approved Access Analyzer INVALID_ACTION exception for this single grant. Encargo 34 CreateStage failed with 403 under v1. Encargo 36 isolated creation succeeded with this additional grant and all three CloudFormation system tags, confirmed by GetStage and CloudTrail. See the task checkpoint for evidence. |
| ResolveBootstrapVersionParameter | ssm:GetParameters on /cdk-bootstrap/hnb659fds/version | Needed to resolve the BootstrapVersion parameter type |
| NeverDeletePersistentStateOrEscalate | Explicit Deny of DeleteTable, backup deletion and restore, DeleteUserPool, managed-policy and user or group escalation, boundary changes, CreateUser and CreateAccessKey | Holds even if another policy is attached to the execution role later |

### Privilege escalation and the permissions boundary

- **Option 1 alone is not a security boundary.** CreateRole, PutRolePolicy (one of the eight direct escalation actions) and PassRole to Lambda on VitalRhythm-* let any principal who can deploy through the bootstrap deploy role do three things. It can create a VitalRhythm-prefixed role with an arbitrary inline policy, attach it to a VitalRhythm-prefixed function, and run code with it. Option 1 still blocks managed-policy attachment, deletion of persistent state, other service roles and out-of-region writes. It protects against template mistakes, not against a hostile deployer.
- **Option 2 makes the restriction meaningful.** Every role write (create, inline policy put and delete, trust, update, description and delete) requires `iam:PermissionsBoundary` to equal VitalRhythmWorkloadBoundary. The Service Authorization Reference confirms these seven actions carry that condition key. TagRole and UntagRole do not, so a guard would always deny them. They stay unconditioned on VitalRhythm-* because tags grant no permissions. The explicit Deny prevents removing or replacing a boundary. The boundary caps any VitalRhythm role at GetItem, Query, PutItem and DeleteItem on VitalRhythm tables, plus log stream writes. PassRole has no boundary condition key, so it cannot be conditioned directly. It is safe because any passable VitalRhythm-* role can only have been created with the boundary.
- **Option 2 selected by the PO and implemented locally.** [runtime.ts](../../infrastructure/src/runtime.ts) sets RuntimeRole `permissionsBoundary` to arn:PARTITION:iam::ACCOUNT:policy/VitalRhythmWorkloadBoundary through stack.formatArn. INFRA-TC06 now requires it and rejects an unbounded role. INFRA-TC16 checks the guard action list and boundary ARN, and checks that the synthesized boundary matches the guard. Template diff against the previous synthesis: only RuntimeRole changed, by adding PermissionsBoundary. Inline policy, trust, Lambda, outputs and rules are identical. Runtime permissions are unchanged, because the effective permissions are the intersection of the inline grants and the boundary. Every inline action (GetItem, PutItem, Query, DeleteItem, CreateLogStream, PutLogEvents) is in the boundary. The inline resources (the two stack tables and the stack log group's streams) fall within the boundary's VitalRhythm-* patterns. The EnclosingOperation conditions remain in the inline policy. Live IAM evaluation is still proved only in INFRA-T10.
- **Creation order.** VitalRhythmWorkloadBoundary must exist before VitalRhythmCfnExecution is used. CloudFormation passes the boundary ARN in CreateRole, and IAM rejects a boundary policy that does not exist.
- **PassRole exposure check · 2026-12-14 COT.** After the identity check (account ending 5531, us-east-2, profile vital-rhythm), read-only `aws iam list-roles` found 14 roles. None starts with VitalRhythm- and none contains the name in another case. `aws iam list-policies --scope Local` found no VitalRhythm* customer policies. No pre-existing unbounded role is reachable through the PassRole pattern. Recheck in step A before the IAM writes, because a role created later would change this.
- **Context.** The deploying principal observed is AccountFullAccessRole. A boundary on CloudFormation does not reduce what that principal can do directly. It limits what templates, the pipeline and anyone limited to the CDK deploy role can do.

### Rollback and updates

- Creation rollback retains both tables and the pool, because of Retain, and deletes the client, role, function, permissions, log group and API. Retained resources left by a failed first attempt must be reconciled before retry: import them, or delete them with PO approval outside this policy.
- Updates in place are covered for all types. Replacement is covered for the client, role, function, permissions, log group and API. A key change on a table or pool creates a new resource and keeps the old one. INFRA-TC04 and review already reject such diffs.
- Stack deletion cannot remove tables or the pool under this policy, which is intended.

### Omitted handler permissions

Omitted on purpose because the template does not use the feature. If a handler nevertheless calls one, the deploy fails with AccessDenied naming the action, and nothing is broadened silently.

- KMS for customer-managed keys on tables, pool or function. All three use AWS-owned or default encryption.
- Kinesis streaming, replicas, ImportTable and table resource policies. Also DynamoDB data-plane actions, which the handlers use only for import and replica features.
- Lambda VPC (ec2 describes except the delete-handler NetworkInterfaces), container images (ecr), EFS and s3files, layers, code signing, concurrency, scaling config, capacity providers and AssociateRuntimeAlias.
- Cognito SMS and service-linked roles (iam:PassRole, iam:CreateServiceLinkedRole), client secrets through Secrets Manager (GenerateSecret is false) and AddCustomAttributes.
- Logs KMS association, log delivery to Firehose or S3, resource, index and data-protection policy writes, bearer-token auth and deletion protection.
- IAM managed-policy attach and detach, and permissions-boundary edits.
- apigateway:UntagResource remains excluded. The isolated test covered creation only. Reassess any update requiring tag removal separately.

### Explicit uncertainties

1. Whether some provider handlers call a feature action unconditionally (for example lambda:PutFunctionConcurrency or AssociateRuntimeAlias on create). Only the first real deploy proves this. A failure names the action for a reviewed, separately approved addition.
2. That generated physical names start with `VitalRhythm-`. This follows the documented CloudFormation pattern and our short logical IDs, but it is not machine-verified here.
3. That CloudFormation resolves the SSM BootstrapVersion parameter with the execution role (hence the scoped grant), and that Lambda's S3 code fetch needs no kms:Decrypt for the AWS managed aws/s3 key, whose key policy authorizes account principals through S3.
4. That CloudFormation system tags reach the Cognito pool, function, log group and API through the granted tag actions. The schemas declare cloudFormationSystemTags for those types.

## 4. Production synthesis inventory

Synthesized locally with a placeholder account 111111111111, a placeholder origin https://main.d1abcdefexample.amplifyapp.com and matching reviewedOrigin context, into ignored .scratch/prod-synth. No AWS call was made.

- Same 31 deployable resources as the local fixture, with identical logical IDs and types. There are 10 outputs.
- Local-only guard: the NeverDeployFixture rule exists only with `--local`, together with the https://hosting.invalid origin. Production keeps only CDK's CheckBootstrapVersion rule and the BootstrapVersion parameter.
- Production binds CORS to exactly the reviewed origin. Lambda code points to cdk-hnb659fds-assets-ACCOUNT-us-east-2 with the same asset key as the local fixture. The assembly targets the account and us-east-2 through the deploy and cfn-exec roles of qualifier hnb659fds, with bootstrap version 6 or later.
- app.ts guards were exercised. A reviewedOrigin that differs from HOSTING_ORIGIN, and a REVIEWED_ACCOUNT that differs from CDK_DEFAULT_ACCOUNT, both threw "Review the assigned origin and target first". The origin validator rejects wildcards, paths, http, localhost and reserved test domains (INFRA-TC11).

## 5. Ordered deployment procedure

**Consistency rule.** Synthesize once into a dedicated ignored assembly with HOSTING_ORIGIN, REVIEWED_ACCOUNT, `-c reviewedOrigin`, AWS_REGION and the profile all set. Then run diff and deploy with `--app` pointing at that assembly. Diff and deploy then act on exactly the reviewed template and asset and never re-synthesize. The default infrastructure/cdk.out stays the local fixture used by the tests.

Each lettered step needs the approval named. Placeholders in angle brackets become available only during execution. Stop on any mismatch, prompt, unexpected diff or uncertainty.

```powershell
# A. Session and candidate (read-only). Run in the repository root of the approved SHA.
$ErrorActionPreference = 'Stop'
$env:AWS_PAGER = ''; $env:AWS_REGION = 'us-east-2'; $env:AWS_DEFAULT_REGION = 'us-east-2'
$Account = aws sts get-caller-identity --profile vital-rhythm --region us-east-2 --query Account --output text
if ($Account -notmatch '5531$' -or $Account -match '2441$') { throw 'Unexpected AWS account' }
if (git status --porcelain) { throw 'Working tree not clean' }
if ((git rev-parse HEAD) -ne '<APPROVED_SHA>') { throw 'Not the approved revision' }
New-Item -ItemType Directory -Force .scratch/deploy | Out-Null
# Repeat the INFRA-T08 local gate here, including scripts/package_lambda.py and npm --prefix infrastructure test.
```

```powershell
# B. Option 2 policies (IAM writes, PO approval). Boundary first, then the bounded execution policy.
$Unbounded = aws iam list-roles --profile vital-rhythm --region us-east-2 --query "Roles[?starts_with(RoleName,'VitalRhythm-')].RoleName" --output text
if ($Unbounded) { throw 'Existing VitalRhythm-* roles: review their boundaries before continuing' }
(Get-Content specs/infrastructure/iam/VitalRhythmWorkloadBoundary.json -Raw).Replace('<ACCOUNT>', $Account) | Set-Content -NoNewline .scratch/deploy/boundary.json
aws iam create-policy --policy-name VitalRhythmWorkloadBoundary --policy-document file://.scratch/deploy/boundary.json --profile vital-rhythm --region us-east-2
(Get-Content specs/infrastructure/iam/VitalRhythmCfnExecution.bounded.json -Raw).Replace('<ACCOUNT>', $Account) | Set-Content -NoNewline .scratch/deploy/cfn-exec.json
aws iam create-policy --policy-name VitalRhythmCfnExecution --policy-document file://.scratch/deploy/cfn-exec.json --profile vital-rhythm --region us-east-2
```

```powershell
# C. Bootstrap (PO approval), then verify. Run from the repository root: inside infrastructure/ cdk.json makes the CLI synthesize the guarded app first.
npx --no-install cdk bootstrap "aws://$Account/us-east-2" --profile vital-rhythm `
  --cloudformation-execution-policies "arn:aws:iam::${Account}:policy/VitalRhythmCfnExecution" --tags Project=VitalRhythm
aws ssm get-parameter --name /cdk-bootstrap/hnb659fds/version --query Parameter.Value --output text --profile vital-rhythm --region us-east-2
aws iam list-attached-role-policies --role-name "cdk-hnb659fds-cfn-exec-role-$Account-us-east-2" --profile vital-rhythm --region us-east-2
```

```powershell
# D. Reserve hosting (PO approval). Isolated frontend-only directory outside tracked sources.
$Pub = (New-Item -ItemType Directory -Force .scratch/amplify-publish).FullName
Push-Location $Pub
aws amplifygen3 create --name ritmo-vital --profile vital-rhythm --region us-east-2
# Stop if it prompts for a framework adapter, Git source or anything not in this packet.
aws amplifygen3 env list --profile vital-rhythm --region us-east-2
aws amplifygen3 env get --profile vital-rhythm --region us-east-2   # read the target environment's HTTPS domain
Pop-Location
$Origin = '<ASSIGNED_HTTPS_ORIGIN>'   # copied from the output, scheme and host only, no trailing slash
# If no origin exists before first publication, stop and request approval for an inert holding page.
```

```powershell
# E. Synthesize once with the reviewed origin. Use a fresh output directory for each review.
# Disable CDK application usage reporting to preserve the exact 31-resource inventory.
$PSNativeCommandUseErrorActionPreference = $true
$env:HOSTING_ORIGIN = $Origin; $env:REVIEWED_ACCOUNT = $Account
$Assembly = (Resolve-Path .scratch).Path + '\deploy-assembly-33'
if (Test-Path $Assembly) { throw 'Choose a fresh assembly directory. Preserve the reviewed output.' }
Push-Location infrastructure
npm ci --no-audit --no-fund; npm run build; npm run synth:local; npm test
npx --no-install cdk synth VitalRhythm --profile vital-rhythm -c "reviewedOrigin=$Origin" --output $Assembly --no-version-reporting
node -e "const t=require(process.argv[1]+'/VitalRhythm.template.json');const r=t.Resources;const pb=r.RuntimeRole.Properties.PermissionsBoundary?.['Fn::Join']?.[1]?.at(-1)??'';const ok=Object.keys(r).length===31&&!t.Rules.NeverDeployFixture&&r.Api.Properties.CorsConfiguration.AllowOrigins[0]===process.argv[2]&&pb.endsWith(':policy/VitalRhythmWorkloadBoundary');if(!ok)throw Error('Unexpected assembly');console.log('assembly ok')" $Assembly $Origin
node -e "const r=require(process.argv[1]+'/VitalRhythm.template.json').Resources;if(r.CDKMetadata||Object.values(r).some(x=>x.Type==='AWS::CDK::Metadata'))throw Error('Unexpected CDK metadata')" $Assembly
# Review only. Stop within five minutes if change-set creation stalls. Never fall back automatically.
npx --no-install cdk diff VitalRhythm --profile vital-rhythm --app $Assembly --method=change-set
Pop-Location
```

```powershell
# F. Encargo 37 preparation only. Separate PO approval required before execution.
# Run from the clean candidate root after repeating the section A identity and region guard.
# Use only the reviewed 31-add plan. Stop for any other change or replacement.
# Never accept an automatic switch to rollback, direct deployment or a different assembly.
$Assembly = (Resolve-Path .scratch/deploy-assembly-33).Path
if ((git rev-parse HEAD) -ne '6557ec17f93fee7aea9076aaf094cd4164e4c464' -or (git status --porcelain)) { throw 'Candidate mismatch' }
if ((Get-FileHash "$Assembly/VitalRhythm.template.json").Hash -ne 'BDFF49E95CDDDFE6CC7893D1ACF4CD1CA3BC3FBA7CD2ECE01FEA9FC26BC7D444') { throw 'Template mismatch' }
$Assets = @(Get-ChildItem -LiteralPath $Assembly -Filter 'asset.*.zip' -File)
if ($Assets.Count -ne 1 -or (Get-FileHash $Assets[0].FullName).Hash -ne '9592F2E751FEC7F6F0BC967A38C283B0C83AB302C62E695AF905E8FAED4A5643') { throw 'Lambda asset mismatch' }
if (Test-Path .scratch/deploy/outputs.json) { throw 'Review existing outputs first' }
Push-Location infrastructure
npx --no-install cdk deploy VitalRhythm --profile vital-rhythm --app $Assembly --method=change-set --no-rollback --require-approval any-change `
  --outputs-file ..\.scratch\deploy\outputs.json
$deploymentExit = $LASTEXITCODE
Pop-Location
if ($deploymentExit -ne 0) { throw 'Stop and inspect preserved resources. No automatic retry.' }
$Out = (Get-Content .scratch/deploy/outputs.json -Raw | ConvertFrom-Json).VitalRhythm
```

```powershell
# G. Smoke checks (PO approval, synthetic requests only).
curl.exe -s -o NUL -w "%{http_code}`n" "$($Out.ApiOrigin)/health"                                  # expect 200
curl.exe -s -i -X OPTIONS -H "Origin: $Origin" -H "Access-Control-Request-Method: POST" `
  -H "Access-Control-Request-Headers: content-type" "$($Out.ApiOrigin)/api/v1/demo/dashboard"   # allow-origin equals $Origin
curl.exe -s -i -X OPTIONS -H "Origin: https://foreign.example.org" -H "Access-Control-Request-Method: POST" `
  "$($Out.ApiOrigin)/api/v1/demo/dashboard"                                                        # no allow-origin header
curl.exe -s -o NUL -w "%{http_code}`n" "$($Out.ApiOrigin)/api/v1/profile"                          # expect 401
```

```powershell
# H. Hosted build from the outputs (local).
$env:VITE_API_BASE_URL = $Out.ApiOrigin.TrimEnd('/'); $env:VITE_USER_POOL_ID = $Out.UserPoolId
$env:VITE_USER_POOL_CLIENT_ID = $Out.UserPoolClientId; $env:VITE_AWS_REGION = 'us-east-2'
npm --prefix frontend ci --no-audit --no-fund
npm --prefix frontend run api:check; npm --prefix frontend run typecheck; npm --prefix frontend run build:hosted
Get-ChildItem frontend/dist -Recurse -File | Get-FileHash -Algorithm SHA256 | Select-Object Hash, Path | Out-File .scratch/deploy/dist-hashes.txt
```

```powershell
# I. Publish the prebuilt SPA (PO approval). Always name the app, or deploy creates a new one.
aws amplifygen3 deploy --app ritmo-vital --env <APPROVED_ENV> --config "$Pub\amplify.jsonc" `
  --prebuilt (Resolve-Path frontend/dist).Path --profile vital-rhythm --region us-east-2
# Confirm the printed URL equals $Origin. Then stop: INFRA-T10 and F00-T17 need separate approval.
'HOSTING_ORIGIN','REVIEWED_ACCOUNT','VITE_API_BASE_URL','VITE_USER_POOL_ID','VITE_USER_POOL_CLIENT_ID','VITE_AWS_REGION' |
  ForEach-Object { Remove-Item "env:$_" -ErrorAction SilentlyContinue }
```

Notes. The CDK CLI has no --region flag, so AWS_REGION supplies CDK_DEFAULT_REGION, which app.ts requires to be us-east-2. The local help confirms the amplifygen3 flags used (create --name and --config; deploy --app, --env, --config and --prebuilt; env list and get). The exact output field carrying the environment domain could not be checked without an app, so step D reads it by eye and stops if it is absent. Recovery follows design INFRA-E step 5: inspect stack events, the Amplify deployment and outputs before any retry, preserve tables and pool, no destroy or forced recreation.

## 6. Outstanding PO decisions before any write

| # | Decision or check | Why it cannot be closed here |
| --- | --- | --- |
| 1 | Resolved · option 2 selected by the PO. Approve creation of VitalRhythmWorkloadBoundary, then VitalRhythmCfnExecution from the bounded JSON (step B) | IAM writes |
| 2 | Resolved · RuntimeRole permissionsBoundary implemented and verified locally | Live IAM evaluation remains for INFRA-T10 |
| 3 | Accept the explicit uncertainties in section 3, or request a different validation path before the first deploy | Only a real deploy or account-level simulation resolves them |
| 4 | Confirm Free plan eligibility of CloudFormation, S3, ECR, IAM, SSM, Lambda, API Gateway HTTP API, DynamoDB, Cognito Lite and Amplify Hosting | Not exposed through the read-only APIs used |
| 5 | Create a budget or usage alert | Write operation. None exists |
| 6 | Confirm the deploying role may create IAM policies and roles, CloudFormation stacks and Amplify apps | Role permissions were not simulated |
| 7 | Confirm Cognito default email headroom (50 per day account-wide) and two controlled mailboxes | No read API for remaining daily sends |
| 8 | Accept Lambda concurrency 10 or request an increase | Quota request is a write |
| 9 | Approve the Amplify app name ritmo-vital, the environment, and the holding-page fallback if needed | Reservation is a write |
| 10 | Approve the candidate SHA for integration deployment | Only the PO approves deployment revisions |

## 7. INFRA-T09 phase A · preflight and approval packet · 2026-12-14 COT

Candidate 6557ec1, approved by the PO as the integration deployment candidate. Execution policy option 2. Lambda concurrency 10 accepted. Provider-handler uncertainties accepted as controlled risks, not as authority to broaden permissions.

### Preflight results (Claude Code, read-only)

| Check | Result |
| --- | --- |
| Candidate | HEAD and the local origin/develop ref both 6557ec1, working tree clean. `git fetch` needs the PO's SSH session, so the remote ref was not refreshed here |
| Identity | Profile vital-rhythm, us-east-2, account ending 5531, assumed role AccountFullAccessRole. Not 2441 |
| Free plan | FREE, ACTIVE, 199.999 USD credits, expires 2027-05-25. Per-service eligibility is not exposed by the API, and get-free-tier-usage returned no rows |
| Budgets | None |
| Target state | No CDKToolkit, no stacks, no /cdk-bootstrap parameters, no cdk- buckets, no ECR repositories, no Amplify apps, no pools, tables or HTTP APIs, Lambda limit 10 with 0 functions |
| IAM | 14 roles, none VitalRhythm-* or cdk-*. No VitalRhythm* customer policies. PassRole exposure unchanged |
| Deploying principal | AccountFullAccessRole has AdministratorAccess attached and no boundary. It is the operator, not the CloudFormation execution role. simulate-principal-policy allows IAM, STS and Budgets writes |
| Organization guard | An organization SCP explicitly denies regional actions (CloudFormation, S3, ECR, SSM, Amplify, Lambda, DynamoDB, Cognito, API Gateway, SNS) outside us-east-2 and allows them with aws:RequestedRegion us-east-2. This matches the target and adds protection. Every command must keep --region us-east-2 |
| Local gate | Packaging 18 s, SHA-256 9592f2e7…5643 identical to Codex and earlier runs. Package tests exit 0 (1.4 s). CDK 7/7 (11.1 s). Backend 97/97 (8 s). Frontend api:check, typecheck and build pass (5.8 s). Contracts 22/22 (18 s). Browser 65/65 (62.5 s). Hosted 3/3 (7.6 s). Total about 2.5 min plus server start |
| amplifygen3 | `create --name` registers the app with built-in environments preview and production. It states that no website URL exists until the first deployment. `env create` adds further environments with backend options |

### Findings requiring a PO decision

1. **Environment name.** The CLI provides preview and production. The PO proposal "main" would need an extra `env create --name main`, whose options include backend capacity and backups. Recommended: publish to the built-in production environment, with no extra environment. Using "main" needs explicit confirmation and a review of what `env create` provisions.
2. **No origin until first publication.** This is the case foreseen by design INFRA-E. The real HTTPS origin can only be obtained by publishing the inert holding page below. That publication is part of this packet and is listed separately.
3. **Budget recipient.** The alert email address must come from the PO. It is never committed and is entered only at execution time.

### Approval packet P1–P6 (one approval, executed in order, stop on any error)

Shared session, as in step A. This includes the identity guard, `$Account`, `AWS_REGION`, the clean tree and `git rev-parse HEAD` equal to 6557ec17f93fee7aea9076aaf094cd4164e4c464.

```powershell
# P1. Cost monitoring: monthly 5 USD cost budget, credits excluded so real usage is visible. Email alerts, no SNS.
$AlertEmail = '<PO_ALERT_EMAIL>'
@{ BudgetName='VitalRhythm-monthly'; BudgetType='COST'; TimeUnit='MONTHLY'; BudgetLimit=@{Amount='5';Unit='USD'}
   CostTypes=@{IncludeCredit=$false; IncludeRefund=$false} } | ConvertTo-Json -Depth 4 | Set-Content -NoNewline .scratch/deploy/budget.json
@( @{Notification=@{NotificationType='ACTUAL';ComparisonOperator='GREATER_THAN';Threshold=50;ThresholdType='PERCENTAGE'};Subscribers=@(@{SubscriptionType='EMAIL';Address=$AlertEmail})},
   @{Notification=@{NotificationType='FORECASTED';ComparisonOperator='GREATER_THAN';Threshold=100;ThresholdType='PERCENTAGE'};Subscribers=@(@{SubscriptionType='EMAIL';Address=$AlertEmail})} ) |
  ConvertTo-Json -Depth 5 | Set-Content -NoNewline .scratch/deploy/budget-notifications.json
aws budgets create-budget --account-id $Account --budget file://.scratch/deploy/budget.json `
  --notifications-with-subscribers file://.scratch/deploy/budget-notifications.json --profile vital-rhythm --region us-east-2
```

```powershell
# P2–P3. Step B unchanged: re-check that no VitalRhythm-* role exists, create VitalRhythmWorkloadBoundary, then VitalRhythmCfnExecution from the bounded JSON.
aws iam get-policy --policy-arn "arn:aws:iam::${Account}:policy/VitalRhythmCfnExecution" --query 'Policy.[PolicyName,AttachmentCount]' --profile vital-rhythm --region us-east-2
```

```powershell
# P4. Step C unchanged: standard bootstrap with --cloudformation-execution-policies VitalRhythmCfnExecution only.
# Verify: SSM version 34, and cfn-exec role attachments exactly [VitalRhythmCfnExecution]. Stop if AdministratorAccess appears.
```

```powershell
# P5. Reserve hosting (step D). Frontend-only, no Git source, no adapter.
$Pub = (New-Item -ItemType Directory -Force .scratch/amplify-publish).FullName
Push-Location $Pub; aws amplifygen3 create --name ritmo-vital --profile vital-rhythm --region us-east-2; Pop-Location
aws amplifygen3 env list --app ritmo-vital --profile vital-rhythm --region us-east-2   # expect preview and production only
```

```powershell
# P6. Inert holding page to obtain the real origin (design INFRA-E). No scripts, no API, no personal data.
$Hold = (New-Item -ItemType Directory -Force .scratch/holding).FullName
'<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ritmo Vital</title><p>Ritmo Vital estará disponible muy pronto.</p></html>' |
  Set-Content -NoNewline -Encoding utf8 "$Hold\index.html"
aws amplifygen3 deploy --app ritmo-vital --env production --config "$Pub\amplify.jsonc" --prebuilt $Hold --profile vital-rhythm --region us-east-2
aws amplifygen3 env get --app ritmo-vital --env production --profile vital-rhythm --region us-east-2   # read URL
# $Origin = scheme and host of that URL. Verify: HTTPS 200 with the holding text, then pass it through validOrigin before step E.
```

After P6, report the origin. Step E requires authorization for production synthesis, assembly checks and diff. The diff can publish the template to bootstrap storage and create a review change set without executing it. Step F (backend deploy), G (smoke), H–I (real SPA publication) each need the separate approval already defined in section 5.

Rollback for P1–P6 if a step fails: report before any retry. The budget is deleted with delete-budget. The policies are deleted with delete-policy, and only while unattached. Bootstrap follows section 2. The Amplify app is deleted only with PO approval. None of these deletions touches persistent data.

## 8. Bootstrap failure isolation · 2026-12-15 UTC

**Smoke evidence.** PO authorized two disposable stacks, each with a single AWS::CloudFormation::WaitConditionHandle (no cost). Identity …5531, us-east-2, Free plan ACTIVE. The public AWS Health feed listed 2 events, UAE and Bahrain, and none for CloudFormation or Ohio.

| Test | Request id | Start (UTC) | Result |
| --- | --- | --- | --- |
| VitalRhythm-Smoke-ChangeSet, CREATE change set, not executed | 089fe966-09c7-43ec-bc05-9dc7fbbedd33 | 00:31:52 | Within 20 s: CREATE_COMPLETE / AVAILABLE, no StatusReason, 1 change "Add Handle", hooks PLANNED with 0 hooks |
| VitalRhythm-Smoke-Direct, create-stack | 3904ca53-eda6-40fd-891e-1f0eedb694fd | 00:31:53 | CREATE_COMPLETE at 00:31:59, Handle created |

Both stacks were deleted after verification (DELETE_COMPLETE, 0 remaining). CDKToolkit, the budget and the policies were untouched. All 9 bootstrap resource types are LIVE in the registry; AWS::IAM::Policy is NON_PROVISIONABLE, the normal state for that legacy type.

**Interpretation.** A general CloudFormation failure is ruled out. A general change-set failure is ruled out for a minimal template. Account ineligibility for CloudFormation itself is ruled out. The failure is specific to the bootstrap change set: its template or the way it is requested. The failed CDK change sets differ from the smoke change set in three ways. They use the 27.8 kB bootstrap template, with 9 resource types including IAM, ECR, S3, KMS conditions and SSM. They pass 13 parameters and the IAM and auto-expand capabilities. And CDK always sets IncludeNestedStacks true. A service restriction on one of those resource types under the Free plan remains possible but unproven. A restricted service would normally fail with an explicit error rather than a 40-minute Internal Failure.

**Next discriminating tests (proposal, not authorized).** Each is a disposable, non-executed CREATE change set that is then deleted. None creates resources.

1. The smoke template with `--include-nested-stacks`. This isolates the CDK flag.
2. The bootstrap template and the exact 13 parameters, without `--include-nested-stacks`. This isolates the template.
3. Only if 2 also fails: bisect the bootstrap template by resource family (IAM roles and policies; S3 and policy; ECR; KMS-conditional resources; SSM).

**Alternative procedure (prepared, not executed).**

- *Bootstrap without deleting CDKToolkit.* CloudFormation accepts a new CREATE change set on a stack in REVIEW_IN_PROGRESS. If test 1 implicates IncludeNestedStacks, create the bootstrap change set directly with the AWS CLI, using the same template (`cdk bootstrap --show-template`, version 34), the same 13 parameters recorded from the failed change set (CloudFormationExecutionPolicies VitalRhythmCfnExecution, FileAssetsBucketKmsKeyId AWS_MANAGED_KEY, PublicAccessBlockConfiguration true, Qualifier hnb659fds, empty trust lists), CAPABILITY_NAMED_IAM, tag Project=VitalRhythm, and no nested-stack flag. Then review the change set and execute it only with PO approval. Verification as in step C.
- *Application stack.* CDK change-set deploys always set IncludeNestedStacks. If that flag is the cause, the reviewed assembly can be deployed with `cdk deploy --app <assembly> --method=direct`, supported by CLI 2.1149.0, keeping asset publishing, the bootstrap version check and the cfn-exec role. The change-set review is replaced by `cdk diff --app <assembly> --no-change-set`, a template diff, plus the existing assembly assertions. This loses CloudFormation's server-side replacement preview, a reduction in review depth that the PO must accept explicitly. The alternative is a CLI-created change set without the flag, using the template and assets that `cdk deploy --method=prepare-change-set` would publish. That alternative needs further verification.
- *If test 2 fails.* The cause is the template or a service restriction. Escalate to AWS Support with the two failed change-set ids and times, and do not work around it.

## 9. Discriminating tests and bootstrap without IncludeNestedStacks · 2026-12-15 UTC

**Evidence (PO authorized, not executed, cleaned up).** Identity …5531, us-east-2, Free plan ACTIVE. No --debug was used.

| Test | Change set (account redacted) | Start (UTC) | Result |
| --- | --- | --- | --- |
| 1 · VitalRhythm-Diag-Nested: minimal template, IncludeNestedStacks true | changeSet/diag-nested/2e1319e9-a2ba-46e4-a587-daf4737a96b3 | 00:37:57 | CREATE_COMPLETE / AVAILABLE by 00:38:13, "Add Handle" |
| 2 · VitalRhythm-Diag-Bootstrap: bootstrap v34 template, the exact 13 parameters from the failed CDK change set, three capabilities, tag Project=VitalRhythm, no nested flag | changeSet/diag-bootstrap/b5a80201-86ba-4102-8747-4e53f21bb7a0 | 00:37:59 | CREATE_COMPLETE / AVAILABLE by 00:38:13. 11 Adds: CdkBootstrapVersion, CloudFormationExecutionRole, ContainerAssetsRepository, DeploymentActionRole, File and Image publishing roles and default policies, LookupRole, StagingBucket and StagingBucketPolicy. No KMS key, as expected with AWS_MANAGED_KEY |

Both stacks had 0 resources and were deleted (0 remaining). CDKToolkit is still REVIEW_IN_PROGRESS, and no bootstrap resources exist.

**Interpretation.** IncludeNestedStacks alone does not fail, and neither does the bootstrap template with its exact parameters. Two causes remain: the combination of this template with IncludeNestedStacks, or the CDKToolkit stack itself. CDKToolkit was a fresh stack in the first failure and REVIEW_IN_PROGRESS in the second. The combination was not tested. Test 2 nevertheless shows that the exact reviewed operation computes correctly when the nested flag is omitted. The template (SHA-256 4ec3567e…49a1, 27,777 bytes) is byte-identical to the current `cdk bootstrap --show-template` output.

**Bootstrap procedure without IncludeNestedStacks (for PO approval).** It runs on the existing CDKToolkit stack, with no deletion. The template, parameters, capabilities, tags, execution policy, profile and region are those of step C. Only the nested flag is omitted, so the result is a standard CDKToolkit that CDK recognizes through its BootstrapVersion output and SSM parameter.

```powershell
# Session guard as in step A ($Account, identity …5531, us-east-2, clean tree). No --debug.
$p = @('--profile','vital-rhythm','--region','us-east-2')
npx --no-install cdk bootstrap --show-template | Out-String | Set-Content -NoNewline .scratch/bootstrap/exec-template.yaml   # Out-String keeps line breaks
if ((Get-FileHash .scratch/bootstrap/exec-template.yaml -Algorithm SHA256).Hash -ne '4EC3567E028D3F344F7C021B66856ADB34E919593D7A20EC4B07C6389E4449A1') { throw 'Template differs from the reviewed v34 template' }
# Parameters: the 13 recorded values, with the account resolved at execution time.
@(
  @{ParameterKey='InputPermissionsBoundary';ParameterValue=''}, @{ParameterKey='BootstrapVariant';ParameterValue='AWS CDK: Default Resources'},
  @{ParameterKey='ContainerAssetsRepositoryName';ParameterValue=''}, @{ParameterKey='FileAssetsBucketKmsKeyId';ParameterValue='AWS_MANAGED_KEY'},
  @{ParameterKey='PublicAccessBlockConfiguration';ParameterValue='true'}, @{ParameterKey='UseExamplePermissionsBoundary';ParameterValue='false'},
  @{ParameterKey='ApplyPermissionsBoundaryToAllRoles';ParameterValue='false'}, @{ParameterKey='FileAssetsBucketName';ParameterValue=''},
  @{ParameterKey='DenyExternalId';ParameterValue='true'}, @{ParameterKey='CloudFormationExecutionPolicies';ParameterValue="arn:aws:iam::${Account}:policy/VitalRhythmCfnExecution"},
  @{ParameterKey='TrustedAccountsForLookup';ParameterValue=''}, @{ParameterKey='Qualifier';ParameterValue='hnb659fds'}, @{ParameterKey='TrustedAccounts';ParameterValue=''}
) | ConvertTo-Json | Set-Content -NoNewline .scratch/bootstrap/exec-params.json

# C1. Create the change set on CDKToolkit (no IncludeNestedStacks). Observe for at most 5 minutes.
aws cloudformation create-change-set --stack-name CDKToolkit --change-set-name vr-bootstrap-v34 --change-set-type CREATE `
  --template-body file://.scratch/bootstrap/exec-template.yaml --parameters file://.scratch/bootstrap/exec-params.json `
  --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM CAPABILITY_AUTO_EXPAND --tags Key=Project,Value=VitalRhythm @p --query Id --output text
if ($LASTEXITCODE -ne 0) { throw 'C1 failed' }
# Stop and report if the status is still CREATE_IN_PROGRESS after 5 minutes, or FAILED. That would implicate the CDKToolkit stack itself.

# C2. Review: exactly 11 Add actions, the same logical ids as diagnostic test 2, no Modify, Remove or Replacement.
aws cloudformation describe-change-set --stack-name CDKToolkit --change-set-name vr-bootstrap-v34 @p `
  --query '{s:Status,n:IncludeNestedStacks,c:Changes[].ResourceChange.[Action,LogicalResourceId,ResourceType]}' --output json

# C3. Execute, then wait for completion. No disabled rollback.
aws cloudformation execute-change-set --stack-name CDKToolkit --change-set-name vr-bootstrap-v34 @p; if ($LASTEXITCODE -ne 0) { throw 'C3 failed' }
aws cloudformation wait stack-create-complete --stack-name CDKToolkit @p; if ($LASTEXITCODE -ne 0) { throw 'Stack did not reach CREATE_COMPLETE' }

# C4. Verify as in step C.
aws cloudformation describe-stacks --stack-name CDKToolkit @p --query "Stacks[0].[StackStatus,Outputs[?OutputKey=='BootstrapVersion'].OutputValue|[0]]" --output text   # CREATE_COMPLETE 34
aws ssm get-parameter --name /cdk-bootstrap/hnb659fds/version @p --query Parameter.Value --output text                                         # 34
aws iam list-attached-role-policies --role-name "cdk-hnb659fds-cfn-exec-role-$Account-us-east-2" @p --query 'AttachedPolicies[].PolicyName' --output text   # VitalRhythmCfnExecution only
aws s3api get-public-access-block --bucket "cdk-hnb659fds-assets-$Account-us-east-2" @p
aws s3api get-bucket-encryption --bucket "cdk-hnb659fds-assets-$Account-us-east-2" @p
```

If C3 fails, the stack rolls back to ROLLBACK_COMPLETE. Report it and do not retry. The CDK CLI would delete a ROLLBACK_COMPLETE stack on a later bootstrap, so no further `cdk bootstrap` runs without PO approval.

**Consequence for the application deployment.** CDK change-set deploys always set IncludeNestedStacks. If the combination is the trigger, `cdk deploy` of VitalRhythm may stall the same way. Options for later approval, in order of preference:

1. Run `cdk deploy --method=prepare-change-set` to publish assets and create the change set. If it stalls within 5 minutes, use option 2 or 3.
2. Create a change set with the AWS CLI from the reviewed assembly template, without the nested flag, after `cdk-assets` publishes the asset. This keeps the server-side replacement preview.
3. Run `cdk deploy --method=direct` after `cdk diff --no-change-set`. The PO must accept the loss of the server-side replacement preview.

### 9.1 C1–C4 outcome and credential finding · 2026-12-15 UTC

C1 and C2 passed. C3 rolled back within 21 s: every resource failed with IAM InvalidClientTokenId ("security token ... invalid"). The operator profile uses `aws login` credentials. With no --role-arn, CloudFormation creates resources with the caller's forwarded session, which was rejected. The rollback left no resources, and CDKToolkit is ROLLBACK_COMPLETE.

Options for PO decision. Each needs approval.

1. **Preferred.** Repeat C1–C4 with standard STS role credentials instead of the `aws login` session. Examples are an IAM Identity Center profile (`aws sso login`) or a role session obtained with `sts assume-role`. The PO configures and authenticates the credentials. The agent never handles them. CDKToolkit (ROLLBACK_COMPLETE, empty) must first be deleted with `aws cloudformation delete-stack --stack-name CDKToolkit`.
2. Provide a dedicated CloudFormation service role for the bootstrap stack (--role-arn). This is a new IAM role and policy. It broadens IAM and is not proposed unless option 1 is unavailable.

After bootstrap, CDK deployments assume the deploy role and pass the cfn-exec role, so CloudFormation no longer uses the operator session for application resources. The `login` credential is then only used to assume the deploy role. That assumption is to be verified by the first `cdk diff`.
