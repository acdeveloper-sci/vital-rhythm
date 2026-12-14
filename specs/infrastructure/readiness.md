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

**Proposed operation.** Run from infrastructure after the separately approved execution policy below exists. Account placeholder is filled only at execution time and never committed.

```powershell
npx --no-install cdk bootstrap aws://<ACCOUNT>/us-east-2 --profile vital-rhythm `
  --cloudformation-execution-policies arn:aws:iam::<ACCOUNT>:policy/VitalRhythmCfnExecution `
  --tags Project=VitalRhythm
```

**Template.** Modern CDK bootstrap template, BootstrapVersion 34, extracted locally with `cdk bootstrap --show-template` into ignored .scratch/bootstrap/template.yaml (810 lines). Default qualifier hnb659fds. Stack name CDKToolkit.

| Resource | Physical name pattern | Notes |
| --- | --- | --- |
| S3 StagingBucket and bucket policy | cdk-hnb659fds-assets-ACCOUNT-us-east-2 | Public access block on, versioning on, noncurrent versions expire after 30 days, TLS-only policy. Holds the 21.4 MB Lambda ZIP and templates |
| KMS key | Not created | The CLI passes AWS_MANAGED_KEY by default. No key cost |
| ECR ContainerAssetsRepository | cdk-hnb659fds-container-assets-ACCOUNT-us-east-2 | Always created by the template, unused here because there are no image assets. Empty repository has no storage charge |
| IAM FilePublishingRole | cdk-hnb659fds-file-publishing-role-ACCOUNT-us-east-2 | Writes assets to the bucket |
| IAM ImagePublishingRole | cdk-hnb659fds-image-publishing-role-ACCOUNT-us-east-2 | Unused here |
| IAM LookupRole | cdk-hnb659fds-lookup-role-ACCOUNT-us-east-2 | ReadOnlyAccess for context lookups. The app performs no lookups |
| IAM DeploymentActionRole | cdk-hnb659fds-deploy-role-ACCOUNT-us-east-2 | Creates and executes change sets, passes the execution role |
| IAM CloudFormationExecutionRole | cdk-hnb659fds-cfn-exec-role-ACCOUNT-us-east-2 | Gets the policies passed with --cloudformation-execution-policies. Defaults to AdministratorAccess when none are passed |
| SSM parameter | /cdk-bootstrap/hnb659fds/version | Value 34 after success |

**Trust.** Without --trust, the publishing, lookup and deploy roles trust only principals in the same account. The execution role trusts only cloudformation.amazonaws.com. No cross-account trust is proposed.

**Execution permissions.** AdministratorAccess is not proposed and must not be approved implicitly. Options for PO decision:

1. **Recommended.** Create a customer-managed policy VitalRhythmCfnExecution first. This is an IAM write that needs its own approval. Pass it to the execution role. Draft scope: DynamoDB table lifecycle on table/VitalRhythm-*. Cognito CreateUserPool on * and the remaining pool and client lifecycle on userpool/*. Lambda function lifecycle, permissions and tags on function:VitalRhythm-*. HTTP API lifecycle on apigateway /apis and /apis/*. Logs group lifecycle and retention on log-group:VitalRhythm-*. DescribeLogGroups on *. IAM role lifecycle and inline policies on role/VitalRhythm-*. iam:PassRole on role/VitalRhythm-* limited to lambda.amazonaws.com. s3:GetObject on the staging bucket. Exact JSON is reviewed with the policy approval. A missing action fails the stack during creation. Retained tables and pool protect data, but a retained empty resource left by a failed first attempt must be reconciled before retry.
2. Option 1 plus `--custom-permissions-boundary` naming a boundary policy that caps roles created by the execution role. This is stronger, needs a second IAM policy and has more to review.
3. Default AdministratorAccess. Simplest and fewest failure modes, but broadest blast radius. Only on explicit PO choice.

**Cost on the Free plan.** S3 storage is a few tens of MB including versions, and requests are negligible. Empty ECR, IAM and the standard SSM parameter cost nothing. No KMS key, NAT or always-on compute. Expected cost is well under 1 USD per month and draws on remaining credits. Eligibility of each service under the Free plan must be confirmed by the PO in the console (section 4).

**Failure reconciliation.** If bootstrap fails, inspect CDKToolkit events and status first. In ROLLBACK_COMPLETE, delete only the failed CDKToolkit stack after PO approval, then retry. A versioned bucket retained by a failed rollback must be emptied and removed only with explicit approval. Never reuse a partially created bucket blindly. On success verify the SSM value 34, the bucket encryption and public access block, the execution role's attached policy and the absence of AdministratorAccess under options 1 or 2.

## 3. Ordered deployment procedure

Each step needs the approval named. Every AWS CLI or CDK invocation uses --profile vital-rhythm and region us-east-2. Run the identity check before each account phase. Stop on mismatch, uncertainty or an unexpected diff.

1. **Freeze the candidate.** PO approves a develop SHA. Clean tree. Repeat the INFRA-T08 local gate on that SHA. Rebuild the Lambda ZIP and confirm the manifest hash.
2. **Bootstrap** under section 2 approvals. Verify the SSM version.
3. **Reserve hosting.** With explicit approval, prepare an isolated frontend-only working directory outside the repository containing only the built output and a minimal amplify.jsonc. Run `aws amplifygen3 create --name ritmo-vital --profile vital-rhythm --region us-east-2`. It creates the app and its IAM roles (role-permissions-mode scoped by default). Read the assigned environment domain with `aws amplifygen3 env get` or `aws amplifygen3 app get`. If no HTTPS origin is assigned before the first publication, stop. Request separate approval to publish an inert static holding page and read the origin from that result. Never guess the domain.
4. **Bind CORS.** In infrastructure set HOSTING_ORIGIN to the exact origin and REVIEWED_ACCOUNT to the verified account. Pass `-c reviewedOrigin=<origin>`. app.ts rejects synthesis unless origin, context, account and us-east-2 agree. Run build, test, then `npx --no-install cdk synth` and `cdk diff`. Confirm 31 resources, no replacements and no AdministratorAccess.
5. **Deploy backend** with explicit approval: `npx --no-install cdk deploy VitalRhythm --profile vital-rhythm --require-approval any-change`. Review the IAM and security change summary before confirming. Record outputs privately.
6. **Smoke checks** with approval: GET /health returns 200. Preflight OPTIONS from the hosting origin is allowed, and from a foreign origin it is not. A personal route without a token returns 401.
7. **Build the SPA** from the outputs: set VITE_API_BASE_URL to ApiOrigin without a trailing slash, VITE_USER_POOL_ID, VITE_USER_POOL_CLIENT_ID and VITE_AWS_REGION to us-east-2. Then `npm --prefix frontend ci`, api:check, typecheck and `npm --prefix frontend run build:hosted`. The gate rejects missing, extra or invalid inputs. Inspect and hash frontend/dist.
8. **Publish** with explicit approval: `aws amplifygen3 deploy --app ritmo-vital --env <approved env> --prebuilt frontend/dist --profile vital-rhythm --region us-east-2`. Always pass --app, because deploy creates a new app when none resolves. Confirm the printed URL equals HOSTING_ORIGIN.
9. **Stop.** INFRA-T10 and F00-T17 live verification need separate approval.

Recovery follows design INFRA-E step 5. Inspect stack events, the Amplify deployment and outputs before any retry. Preserve tables and pool. No destroy or forced recreation. Restore the last good static artifact first when safe.

## 4. Remaining PO checks before any write

| # | Check | Why it cannot be closed here |
| --- | --- | --- |
| 1 | Free plan eligibility of CloudFormation, S3, ECR, IAM, SSM, Lambda, API Gateway HTTP API, DynamoDB, Cognito Lite and Amplify Hosting | Not exposed by read-only APIs used. Confirm in the Billing console |
| 2 | Create a budget or usage alert, for example at 5 USD and a credit-consumption threshold | Write operation. None exists |
| 3 | Choose execution-permission option 1, 2 or 3 and approve the IAM policy JSON | IAM write and security decision |
| 4 | Confirm the deploying role may create IAM roles, CloudFormation stacks and Amplify apps | Role permissions were not simulated |
| 5 | Confirm Cognito default email headroom (50 per day account-wide) and two controlled mailboxes | No read API for remaining daily sends |
| 6 | Accept the Lambda concurrency limit of 10 or request an increase | Quota request is a write |
| 7 | Approve the Amplify app name and environment, and the holding-page fallback if needed | Reservation is a write |
| 8 | Approve the candidate SHA for integration deployment | Only the PO approves deployment revisions |
