# F00 — Identity and profile tasks

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

Implementation authorized. Acceptance pending. Verify dependencies in order. Each task includes its mapped tests. [Requirements](requirements.md) · [Design](design.md)

## F00-T01 — Define HTTP validation, error mapping and the trusted principal dependency

- State — VERIFIED
- Depends on — None
- Scope — IMP-02.2. Complete when each linked local case passes and evidence is recorded.

## F00-T02 — Implement conditional profile service and Users adapter

- State — VERIFIED
- Depends on — F00-T01
- Scope — IMP-02.2. Complete when each linked local case passes and evidence is recorded.

## F00-T03 — Check contract parity, isolation and backend regression

- State — VERIFIED
- Depends on — F01-T04, F02-T07, F03-T04, F05-T04
- Scope — IMP-02.6. Complete when each linked local case passes and evidence is recorded.

### Backend trace and evidence

Target path from backend on Python 3.13 with external network denied, `uv run --locked --offline --python 3.13 pytest -q tests/application/test_f00.py`. Name or parameterize cases by TC ID. Record command, environment, revision, date, result and sanitized evidence for every run including failures. Live checks have a [separate gate](../README.md#verification-levels).

| Requirement | Criterion | Task | Case | Evidence |
|---|---|---|---|---|
| F00-R01 | F00-R01-AC01 | F00-T01 | F00-TC01 | IMP-02.2 local evidence below |
| F00-R01 | F00-R01-AC02 | F00-T03 | F00-TC02 | IMP-02.6 local evidence below |
| F00-R02 | F00-R02-AC01 | F00-T01 | F00-TC03 | IMP-02.2 local evidence below |
| F00-R02 | F00-R02-AC02 | F00-T01 | F00-TC04 | IMP-02.2 local evidence below |
| F00-R03 | F00-R03-AC01 | F00-T02 | F00-TC05 | IMP-02.2 local evidence below |
| F00-R03 | F00-R03-AC02 | F00-T02 | F00-TC06 | IMP-02.2 local evidence below |
| F00-R04 | F00-R04-AC01 | F00-T03 | F00-TC07 | IMP-02.6 local evidence below |

### IMP-02.1 checkpoint — 2026-12-13 (UTC−05:00)

Specification only. No application, storage or live verification performed. See index for document checks. B1–B5 approved. Proceed after the baseline commit.

### IMP-02.2 local verification · 2026-12-13

On develop, Windows / Python 3.13, ran `uv run --locked --offline --python 3.13 pytest -q --tb=short tests/application/test_f00.py tests/test_health.py`. 8 passed. Based on 7f82545. External connections blocked. Initial guard blocked Windows asyncio loopback (8 failures). Allowed local wake-up sockets. Two 8-pass runs had nonzero shutdown, then explicit Runner gave exit 0. Starlette httpx and Mangum event-loop deprecations observed. Boto3 1.44.23 locked with six transitives. Verified synthetic claims, body rejection, conditional profile and races. Next F01-T03. All-route checks in F00-T03.

### IMP-02.6 local verification · 2026-12-13

Based on ff64a25. Initial `pytest -q --tb=short tests/application/test_contract.py` via the same locked runner passed 2 and failed 1 on missing x-max-bytes metadata. Corrected runtime declarations on five bodies. `pytest -q --tb=short tests/application` via that runner passed 52. Full suite passed 96, then 97 after adding conditional closure receipt reconciliation and explicit audience configuration checks. Existing Starlette and Mangum deprecations only. Next PO review and acceptance.

### Final backend checkpoint · 2026-12-13

VERIFIED locally in IMP-02.6 on develop. The final `uv run --locked --offline --python 3.13 pytest -q` from backend passed all 97 tests, including every linked local case above. See the [index](../README.md) for group revisions, combined command results, parity and limitations. Live validation remains deferred. No local blockers. Await PO acceptance.
