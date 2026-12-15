# Ritmo Vital

Help independent older adults understand recent physical activity and sustain varied habits. Protect the P0 core before optional P1 assistance. Write code, agent instructions and technical documentation in English. Write UI and help in Spanish.

## Working agreement

- The Product Owner (PO) directs priorities, approves product and design decisions, scope changes and deployments, and alone accepts work. The advisor supports planning and review. Lead Codex owns operational specs, implementation, integration, tests and evidence.
- Treat versioned repository artifacts as the persistent source of truth. Surface conflicts with approved requirements to the PO before proceeding. Keep private references read-only and transfer only approved, relevant constraints.
- **Mandatory SDD** — explicitly read the [spec-driven-development skill](.agents/skills/spec-driven-development/SKILL.md) even if activation fails. Follow Resume on entry and Checkpoint before compaction, handoff or stopping. Start with the [feature index](specs/README.md), then load only relevant specs and dependencies.
- Specify each increment just in time. Write requirements and acceptance criteria, then design, then tasks. Obtain PO review and approval of the spec or task group before coding. Keep stable links from Fxx-Rnn through Fxx-Rnn-ACnn and Fxx-Tnn to Fxx-TCnn and evidence.
- Resolve reversible implementation details locally. Escalate changes to scope, architecture or approved behavior before implementation. Record approval and update affected specs and tests.

## Lightweight GitFlow

- Reserve `main` for stable, verified, PO-approved revisions. Use `develop` for daily development and integration. Use optional `feature/*` branches from `develop` only when independent work warrants isolation. Integrate them back into `develop`.
- For the empty repository, once authorized, make the initial configuration commit on `main`, then create `develop` from that commit. This setup commit is not a functional product release.
- Keep commits focused and reference applicable SDD task IDs (`Fxx-Tnn`) in commit messages.
- Obtain explicit PO approval for each integration into `main`, release tag and production deployment. Deploy to production only from an approved revision of `main`.

## Architecture boundaries

- Serverless modular monolith. Static Vue 3, TypeScript, Vite, CSS, Fetch and Amplify Auth on Amplify Gen 3. No SSR. Use a Cognito User Pool Lite public client without a secret.
- JSON over API Gateway HTTP API to one Linux ARM64 Lambda running Python 3.13, FastAPI, Mangum and Pydantic. Use uv and target-compatible dependencies. Use TypeScript CDK for backend infrastructure and Amplify CLI for hosting.
- Require JWT authorization for personal routes. Scope DynamoDB On-Demand access via Boto3 to the authenticated subject from Gateway. Enforce conditional writes. Validate and limit public inputs. Keep demo changes in sessionStorage with fictional fixtures, isolated from personal storage.
- Keep analytics and deterministic recommendations pure, calculated on demand with versioned parameters. No AWS or AI dependency in domain tests. Isolate optional Gemini 3.5 Flash-Lite (google-genai 3.9.0) behind an adapter with deterministic fallback. Use only server-controlled fictional context for public generation.

## Verification and coordination

- Run pytest unit and integration tests as applicable. Exercise isolation and concurrency. For UI changes run Playwright interactions, including errors and responsive states, and review screenshots. Record actual commands, outcomes, sanitized evidence and gaps. A build alone cannot verify behavior.
- Delegate only when authorized and independent work shortens the critical path. Normally use one concurrent subagent, exceptionally two. No nested delegation. Define inputs, disjoint write boundaries, exclusions, criteria, checks and return format. Use separate ignored scratch directories. Lead Codex reviews diffs, integrates and reruns checks. Never delegate deployments or share secrets.
- Keep secrets, private documents and real user data out of Git, logs, prompts, screenshots and client builds. Use least privilege and SSM SecureString for the Gemini key. Review proposed changes for sensitive content before staging.
- Coordinate authenticated Git operations with the PO, who handles interactive SSH authentication. Never request credentials in chat or change keys, SSH settings, credential stores or agents. Obtain explicit approval before destructive actions or deployments. Verify target identity and region before authorized deployment.

## AWS operating boundaries

- Use only relevant AWS skills. Keep AWS MCP read-only for official documentation and regional information. Its signing region is us-east-1. Use AWS CLI for authorized identity checks and diagnostics. Never enable extra MCP capabilities or broaden IAM to compensate for missing tools.
- Before authorized account operations, run `aws sts get-caller-identity --profile vital-rhythm --region us-east-2`. Verify the project account ends in 5531 and the target region is us-east-2. Stop on uncertainty or mismatch. Always specify the project profile and region explicitly. Never use the default profile or the excluded training account ending in 2441. Keep credentials, full identifiers and global configuration out of Git.
- TypeScript CDK owns backend infrastructure. Review packaging, bootstrap state, permissions, quotas, costs and replacement risk before any authorized write. Require explicit PO approval for bootstrap and deployment. Preserve persistent tables during rollback. Check live behavior with synthetic data before claiming cloud verification.
- Use a Cognito access token on every personal route and verify effective HTTP API JWT issuer and audience. Restrict Lambda invocation to Gateway, expose no Function URL and allow only approved CORS origins and contract headers. Keep sensitive payloads out of telemetry. Follow the [operational baseline](specs/README.md) for the separate local and cloud gates.
