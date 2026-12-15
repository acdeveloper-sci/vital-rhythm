<p align="center"><img src="assets/ritmo-vital-logo.png" alt="Ritmo Vital 60+" width="260"></p>

# Ritmo Vital 60+

**Your companion for staying active.**

A digital companion for adults aged 60 and over who want to stay active, build a varied routine and make informed everyday decisions at their own pace.

[Español](README.es.md) · [Open the application](https://ritmo-vital.amplify.app) · [API health](https://vilyeb7v5f.execute-api.us-east-2.amazonaws.com/health) · [Specifications](specs/README.md)

**AWS Código Facilito Hackathon 2026 · Team Z668 · Social impact**

## The challenge

Staying active is not about doing more every day. It is also about recognizing when to vary an activity, slow down or rest. Conventional fitness tools often emphasize targets, competition and performance metrics rather than autonomy and understandable guidance.

Ritmo Vital brings everyday activity tracking and explainable recommendations together in a Spanish-language experience designed around older adults, without requiring a wearable device.

## What makes it different

- **Simple activity logging:** walking, light jogging, calisthenics, tai chi and explicit rest; record perceived effort and discomfort, and edit or delete entries.
- **Personalized guidance:** a deterministic recommendation engine considers recent activity, preferences, effort, rest and reported discomfort to suggest an activity or a more conservative alternative for the next day.
- **A rhythm, not a score:** a visual 14-day history distinguishes active days, recorded rest and missing information. It shows totals, variety and individual records without inventing a health score.
- **Personal accounts:** email-based identity and protected personal records, designed for access across devices.
- **Accessible experience:** responsive layouts, readable typography and clear interaction states, designed with older adults in mind. Formal accessibility certification is not claimed.

Ritmo Vital provides general wellness guidance, not medical diagnosis, treatment or individualized clinical exercise prescriptions. Its rules are not clinically validated. The recommendation engine does not depend on generative AI.

## Experience Ritmo Vital

Open the [application](https://ritmo-vital.amplify.app) and explore its fictional demo profiles without entering personal information:

| Profile | Scenario | What to explore |
|---|---|---|
| Carlos, 68 | Regular and varied activity | Activity registration and suggestions for variety |
| Elena, 65 | Recent intense effort | Rest and recovery-oriented guidance |
| Luis, 72 | Irregular activity and a recent break | Conservative return-to-activity guidance |

The demo supports editing and resetting fictional records. Personal accounts are separate from demo scenarios.

### User experience

The following contact sheets are from the real application running locally at revision `f423d08`, captured during automated Playwright interactions. They are not screenshots of the hosted production environment.

<p align="center"><img src="assets/PW02_recommendation.jpg" alt="Recommendation and responsive desktop and mobile layouts" width="900"></p>

<p align="center"><img src="assets/PW03_history.jpg" alt="Interactive fourteen-day activity history" width="900"></p>

[Activity registration](assets/PW01_activity.jpg) · [Recovery scenario](assets/PW04_recovery.jpg)

## AWS architecture

<p align="center"><img src="assets/aws-architecture.svg" alt="Ritmo Vital AWS architecture" width="1000"></p>

| Service | Responsibility |
|---|---|
| AWS Amplify | Static web application hosting |
| Amazon Cognito | User identity and authentication |
| Amazon API Gateway | HTTP API and JWT authorization for protected routes |
| AWS Lambda | FastAPI backend and deterministic recommendation engine |
| Amazon DynamoDB | User profiles and activity records |
| Amazon CloudWatch | Operational logs |

Infrastructure is defined using AWS CDK and provisioned through AWS CloudFormation in `us-east-2`. The deployment uses restricted IAM permissions, a workload permissions boundary, scoped Lambda invocation permissions and an explicit CORS origin. DynamoDB tables and the Cognito user pool have deletion protection.

### Deployment and verification status

The production backend was reported deployed successfully on December 14, 2026 (Colombia time), with 31 CloudFormation resources and 10 outputs verified. The five production smoke checks passed: public health, fictional demo, unauthenticated protected-route rejection, allowed-origin CORS and foreign-origin CORS rejection.

The Amplify hosting environment and HTTPS origin were provisioned. Full hosted frontend acceptance and real-account end-to-end verification must be confirmed separately. This is a hackathon MVP, not a clinically validated or formally security-certified product.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Vue 3, TypeScript, Vite, CSS, AWS Amplify Auth |
| Backend | Python 3.13, FastAPI, Pydantic, Mangum, Boto3 |
| Data | DynamoDB, on-demand capacity |
| Infrastructure | AWS CDK, TypeScript, CloudFormation |
| Quality | pytest, Playwright, API contracts, CDK assertions |
| Packaging | uv, npm, reproducible Lambda ZIP for Linux ARM64 |

## Engineering and quality

The project follows specification-driven development with human-supervised coding agents. Requirements, acceptance criteria, implementation tasks and tests are tracked independently. Automated browser interactions and visual evidence complement backend and infrastructure tests.

Production deployment was gated by package integrity checks, CloudFormation change-set review, least-privilege IAM review and live smoke tests. The recommendation engine is deterministic and testable; optional generative assistance is not part of the delivered core.

## Getting started locally

Prerequisites: Python 3.13, uv, Node.js and npm. Run each service from the repository root in a separate PowerShell terminal. No AWS credentials are needed for the local demo workflow.

```powershell
cd backend
uv sync --locked --python 3.13
uv run --locked --python 3.13 pytest -q
uv run --locked --python 3.13 uvicorn main:app --app-dir src
```

In another terminal:

```powershell
cd frontend
npm ci --no-audit --no-fund
npm run typecheck
npm run build
npm run dev -- --host 127.0.0.1 --strictPort
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The local backend health endpoint is [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health).

See the [specifications](specs/README.md) for requirements and implementation checkpoints. Consult the infrastructure readiness procedure before any AWS deployment; do not deploy with unrestricted execution policies.

## Hackathon

Built for the AWS Código Facilito Hackathon 2026, social impact category, team Z668. An independently developed MVP focused on autonomy, understandable guidance and responsible use of cloud technology.

## Author

**Adolfo J. Cardozo S.**

Scientific Computing · Applied Artificial Intelligence · Software Development

Creator and developer of Ritmo Vital.

Individual participant — Team Z668  
AWS Hackathon 2026 · Código Facilito

[Website](https://acscicomp.com) · [GitHub](https://github.com/acdeveloper-sci)

## License

This project is licensed under the [MIT License](LICENSE).