# IMP-05 · Infrastructure requirements

INFRA is a delivery workstream outside the product feature numbering. INFRA-A is this specification gate. PO approved d783fef for T01–T08. Source decisions [A1–A5 and I1–I6](../README.md) and the IMP-05.1 assignment govern this draft.

As the operator, I want a reproducible and reviewable release so that users can access the approved application without exposing personal data or losing records. Excludes product redesign, AI, custom domains, CI/CD and changes to accepted contracts. This draft authorizes no implementation or deployment.

## INFRA-R01 — Package the locked runtime

Source — I2

When local packaging starts, the delivery process shall produce a reproducible Linux ARM64 archive.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R01-AC01 | Windows and locked inputs | Export and filter production pins for Linux CPython 3.13 | Exactly 19 matching pins and hashes at baseline. Reject changed locks, missing wheels, sdists and hash mismatches. |
| INFRA-R01-AC02 | Two clean builds | Compare sorted manifests, digests and native headers | Equal ZIP hashes, correct root and fixture, AArch64 ELF only. Reject nested src, missing assets and Windows files. |

## INFRA-R02 — Protect persistent state

Source — I1, I3

When CDK defines storage, the delivery process shall preserve personal data across stack changes.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R02-AC01 | Synthesized tables | Assert resource count, key types and billing | Only the two specified on-demand key schemas exist, without TTL or indexes. |
| INFRA-R02-AC02 | Proposed replacement or removal | Inspect policies and simulate a logical ID change in test fixtures | Both retain policies and deletion protection hold. Review rejects any destructive diff. |

## INFRA-R03 — Limit compute and access

Source — I1–I3

When the API invokes the backend, the delivery process shall run the reviewed archive under a narrowly scoped role.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R03-AC01 | Local assembly | Check asset hash, handler, runtime, environment, timeout, memory and logs | Exactly one application Lambda matches design, seven-day logs, no Function URL. |
| INFRA-R03-AC02 | Synthesized permissions | Expand statements by table and compare with storage calls | Only listed operations and resources pass. A Scan grant, unrelated table or unbounded invoke fails. |

## INFRA-R04 — Provision the public client

Source — A1–A3, I3

When users authenticate, the delivery process shall match the approved account and recovery policies.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R04-AC01 | Pool and client template | Assert tier, flows, attributes, recovery and password flags | Email verification, verified email recovery, public SRP and refresh only, minimum 12, no composition, secret or Identity Pool. |
| INFRA-R04-AC02 | Client configuration | Check explicit units, MFA, refresh compatibility and email budget | 60/60 minutes and seven days, MFA off, compatible refresh and approved send budget before live use. |

## INFRA-R05 — Route and authorize requests

Source — I1, I3, A5

When a route is configured, the delivery process shall enforce the accepted API trust boundary.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R05-AC01 | OpenAPI and application decorators | Compare exact method/path sets to synthesized resources | Ten explicit keys, two public and eight JWT, payload 2.0 and default stage. Reject catch-alls and extra routes. |
| INFRA-R05-AC02 | Authorizer and function environment | Compare issuer, audience and client references under both claim shapes | Matching trust configuration. Missing or unexpected audience blocks readiness. ID tokens cannot authorize personal data. |

## INFRA-R06 — Restrict browser access

Source — I1, I3

When the stage receives browser traffic, the delivery process shall allow only the reviewed origin and throttle demo replay.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R06-AC01 | Approved hosting origin | Assert CORS settings and reject wildcard, localhost or path-bearing input | One exact HTTPS origin, five methods, four headers and no credentials. |
| INFRA-R06-AC02 | Default stage | Inspect effective route settings | Only public demo has the initial 5 requests/s and burst 10 override. |

## INFRA-R07 — Connect static hosting

Source — I3–I4, A4–A5

When the SPA is built, the delivery process shall bind demo and personal calls to the deployed API.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R07-AC01 | Public build inputs | Run real browser requests with the development proxy absent | Demo and preview reach the configured API without auth. Personal calls use access tokens. No configuration preserves local replay. |
| INFRA-R07-AC02 | Static output | Inspect bundle and test direct hash navigation and reload | Four validated inputs only, no secrets or mocks, hash routes work and no additional backend is generated. |

## INFRA-R08 — Review local readiness

Source — I2–I6

When a candidate is submitted, the delivery process shall block publication until local checks and cost review pass.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R08-AC01 | Clean revision and locked tools | Run assertions, offline synth, template audit and regressions | All checks pass, original 184 identities retained, no credentials, lookups or unapproved resources. |
| INFRA-R08-AC02 | Target readiness | Review bootstrap, role permissions, regional limits, plan and rollback evidence | Each prerequisite documented and approved or explicitly blocking. No implicit paid upgrade. |

## INFRA-R09 — Control deployment and recovery

Source — I3–I6

When the PO authorizes a specific deployment, the delivery process shall publish in dependency order and reconcile interruptions.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R09-AC01 | Approved SHA and environment | Verify identity, bootstrap, hosting origin, change set, outputs and publication | Matching target and approved artifacts throughout. No temporary open origin or automatic production promotion. |
| INFRA-R09-AC02 | Interrupted deployment exercise | Reconcile failed stack, unknown job and stale output examples | Inspect actual state before retry, restore compatible artifacts and preserve data. No blind recreation. |

## INFRA-R10 — Verify live integration

Source — A1–A5, I1–I6

When an authorized environment is available, the delivery process shall require live evidence before acceptance.

| Criterion | Given | When | Then |
| --- | --- | --- | --- |
| INFRA-R10-AC01 | Deployed HTTPS and synthetic accounts | Probe routes, preflight, native runtime, logs and persistence | Expected authorization matrix, functional ARM64 and demo recovery, cross-user denial and no sensitive logs. |
| INFRA-R10-AC02 | Live evidence packet | Review F00-TC41–42, all mixed cases and rollback findings | F00-T17 verified and blockers closed before PO decision. Only explicit PO acceptance changes acceptance states. |
