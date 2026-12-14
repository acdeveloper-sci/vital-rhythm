import asyncio
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from uuid import uuid4

import pytest
from mangum import Mangum

from http_api import principal
from storage import encode

from .support import A, B, BASE, PROFILE, headers, stub


def event(api, monkeypatch):
    monkeypatch.setenv("JWT_ISSUER", "issuer")
    monkeypatch.setenv("JWT_CLIENT_ID", "client")
    monkeypatch.setenv("JWT_AUDIENCE", "audience")
    now = int(api.time.timestamp())
    claims = dict(iss="issuer", client_id="client", token_use="access", sub=A,
                  exp=str(now + 10), iat=str(now))
    return {"version": "2.0", "rawPath": BASE + "profile", "rawQueryString": "",
            "routeKey": "GET " + BASE + "profile", "headers": {"authorization": "Bearer test"},
            "requestContext": {"http": {"method": "GET", "path": BASE + "profile",
                                        "sourceIp": "127.0.0.1"},
                               "authorizer": {"jwt": {"claims": claims}}}}


@pytest.fixture
def gateway_loop():
    with asyncio.Runner() as runner:
        runner.get_loop()
        yield


def test_tc01(api, monkeypatch, gateway_loop):
    api.setup()
    del api.app.dependency_overrides[principal]
    assert api.get(headers={"X-User-Id": A}).status_code == 401
    invoke = Mangum(api.app, lifespan="off")
    assert invoke(event(api, monkeypatch), {})["statusCode"] == 200
    api.store.user = lambda owner: pytest.fail("unexpected read")
    for bad in [dict(token_use="id"), dict(sub="invalid"), dict(exp="1"), dict(iat=False),
                dict(aud="wrong"), dict(client_id="other"), dict(iss="other"), dict(nbf=10**10)]:
        data = event(api, monkeypatch)
        data["requestContext"]["authorizer"]["jwt"]["claims"].update(bad)
        assert invoke(data, {})["statusCode"] == 401


def test_tc03(api):
    api.store = None
    result = api.client.get("/health")
    assert result.json() == {"status": "ok"}
    assert result.headers["cache-control"] == "no-store"


def test_tc04(api):
    for raw, status in [(b"{", 400), (b'{"age":2,"age":3}', 400), (b"NaN", 400),
                        (b"[" * 13 + b"]" * 13, 400), ("á".encode() * 4096 + b" ", 413)]:
        r = api.client.put(BASE + "profile", content=raw,
                           headers=headers(0) | {"Content-Type": "application/json"})
        assert r.status_code == status and r.json()["message"].startswith(("No", "La"))
    assert api.client.put(BASE + "profile", content="hello").status_code == 415
    assert api.get("profile?owner=bad").status_code == 422
    for bad in [dict(age=True), dict(age=2.0), dict(age="2"), dict(age=None), dict(private="private")]:
        result = api.write(data=PROFILE | bad)
        assert result.status_code == 422 and result.json()["fields"]
        assert "private" not in result.text
    assert not api.store.users_by_id


def test_tc05(api):
    assert api.get().status_code == 404
    api.setup()
    assert api.get().json()["state_version"] == 1
    original = api.store.user(A)
    api.time = api.time.replace(day=14, hour=1)
    r = api.write(data=PROFILE | dict(timezone="UTC", preferred_activities=[]))
    assert r.status_code == 200 and r.json()["reference_date"] == "2026-12-14"
    assert r.json()["state_version"] == 2 and A not in r.text
    assert api.store.user(A)["created_at"] == original["created_at"]
    api.owner = B
    assert api.get().status_code == 404


@pytest.mark.parametrize("start", [0, 1])
def test_tc06(api, start):
    for bad in [dict(age=0), dict(timezone="Bogus"), dict(preferred_activities=["rest"]),
                dict(display_name=" "), dict(preferred_activities=["walk"] * 2)]:
        assert api.write(data=PROFILE | bad).status_code == 422
    if start:
        api.setup()
    api.store.before = Barrier(2, timeout=5).wait
    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(lambda age: api.write(data=PROFILE | dict(age=age), version=start),
                                [65, 66]))
    assert sorted(r.status_code for r in results) == [200 if start else 201, 409]
    assert api.write(version=start).json()["code"] == "stale_state"


def test_tc05_tc06_stub(api):
    key = str(uuid4())
    assert api.write(key=key).status_code == 201
    user = api.store.user(A)
    api.store, calls = stub()
    lookup = dict(TableName="Users", Key=encode({"user_id": A}), ConsistentRead=True)
    put = dict(TableName="Users", Item=encode(user), ConditionExpression="attribute_not_exists(user_id)")
    with calls:
        calls.add_response("get_item", {}, lookup)
        calls.add_response("transact_write_items", {}, {"TransactItems": [{"Put": put}]})
        calls.add_response("get_item", {"Item": encode(user)}, lookup)
        assert api.write(version=0, key=key).status_code == 201
        assert api.write(version=0, key=key).status_code == 201
        calls.assert_no_pending_responses()


def test_tc01_all_routes(api, monkeypatch, gateway_loop, caplog):
    import json
    import logging

    from http_api import storage
    from .test_f01 import WALK
    from .test_f02 import ALARM

    caplog.set_level(logging.INFO, logger="mangum.http")
    del api.app.dependency_overrides[principal]

    def no_storage():
        pytest.fail("unexpected personal access")

    api.app.dependency_overrides[storage] = no_storage
    invoke = Mangum(api.app, lifespan="off")
    identifier = "a2-" + uuid4().hex
    paths = [
        ("GET", "profile", None), ("PUT", "profile", PROFILE),
        ("GET", "activities", None), ("POST", "activities", WALK),
        ("PATCH", "activities/{activity_id}", WALK), ("DELETE", "activities/{activity_id}", None),
        ("GET", "dashboard", None), ("POST", "recommendations/check-in", ALARM),
    ]
    for method, template, body in paths:
        path = BASE + template.format(activity_id=identifier)
        for claims in [None, {"token_use": "id"}, {"exp": "1"}, {"iss": "wrong"},
                       {"client_id": "other"}, {"sub": False}]:
            data = event(api, monkeypatch)
            data["routeKey"] = method + " " + BASE + template
            data["rawPath"] = path
            data["requestContext"]["http"].update(method=method, path=path)
            data["headers"].update(headers(1) | {"x-user-id": A, "content-type": "application/json"})
            if body:
                data["body"] = json.dumps(body)
            if "{" in template:
                data["rawQueryString"] = "original_date=2026-12-13&revision=1"
            if claims:
                data["requestContext"]["authorizer"]["jwt"]["claims"].update(claims)
            else:
                del data["requestContext"]["authorizer"]
            assert invoke(data, {})["statusCode"] == 401
    assert identifier not in caplog.text and A not in caplog.text and "Bearer test" not in caplog.text
    data = event(api, monkeypatch)
    data["requestContext"]["authorizer"]["jwt"]["claims"]["aud"] = "audience"
    monkeypatch.delenv("JWT_AUDIENCE")
    assert invoke(data, {})["statusCode"] == 503
    data = event(api, monkeypatch)
    monkeypatch.delenv("JWT_ISSUER")
    assert invoke(data, {})["statusCode"] == 503


def test_tc02(api):
    from .test_f01 import WALK, locator
    from .test_f02 import CHECK, mild

    api.setup()
    item, answer = mild(api)
    owner = api.store.user(A)
    row = api.store.record(A, item["activity_date"] + "#" + item["activity_id"])
    api.owner = B
    assert api.get("dashboard").status_code == 404
    api.setup()
    for path, data, method in [(locator(item), WALK, "PATCH"), (locator(item), None, "DELETE"),
                               (CHECK, answer, "POST")]:
        result = api.write(path, data, method=method)
        assert result.status_code == 404 and result.json()["code"] == "activity_missing"
        assert item["activity_id"] not in result.text
    assert api.get("activities").json()["items"] == []
    assert api.write("activities", WALK | dict(user_id=A)).status_code == 422
    assert api.store.user(A) == owner and list(api.store.rows.values()) == [row]
    user = api.store.user(B)
    api.store, calls = stub()
    params = dict(TableName="Users", Key=encode(dict(user_id=B)), ConsistentRead=True)
    with calls:
        calls.add_response("get_item", {"Item": encode(user)}, params)
        calls.add_response("get_item", {}, dict(TableName="Activities", ConsistentRead=True,
                           Key=encode(dict(user_id=B, activity_key=row["activity_key"]))))
        calls.add_response("get_item", {"Item": encode(user)}, params)
        assert api.write(CHECK, answer, version=1).status_code == 404
        calls.assert_no_pending_responses()


def test_tc04_headers_and_failed_writes(api):
    api.setup()
    for name in ("X-State-Version", "Idempotency-Key"):
        original = headers(1)
        duplicate = list(original.items()) + [(name, original[name])]
        assert api.client.put(BASE + "profile", json=PROFILE, headers=duplicate).status_code == 400
    assert api.client.request("GET", BASE + "profile", content="{}").status_code == 400
    assert api.client.put(BASE + "profile", json=PROFILE, headers=headers("01")).status_code == 422
    assert api.client.put(BASE + "profile", json=PROFILE, headers=headers(1) | {
        "Content-Encoding": "gzip"}).status_code == 415
    assert api.store.user(A)["state_version"] == 1


def test_tc07_wire_error_and_dashboard(api):
    import json
    from pathlib import Path

    schema = json.loads((Path(__file__).resolve().parents[3] / "docs/openapi.json").read_bytes())
    models = schema["components"]["schemas"]
    api.setup()
    assert api.get("dashboard").json() == models["Dashboard"]["example"]
    result = api.write(version=0).json()
    result["request_id"] = "example-1"
    assert result == models["Error"]["example"]
