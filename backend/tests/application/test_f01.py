from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from threading import Barrier
from uuid import uuid4

import pytest

from activities import pack, pages
from errors import Failure
from http_api import identifiers
from storage import LostRace, encode

from .support import A, B, DAY, stub

WALK = dict(activity_date=DAY, activity_type="walk", duration_minutes=20,
            effort="normal", discomfort="none", distance_km="1.25")
REST = dict(activity_date=DAY, activity_type="rest")


def locator(result):
    return ("activities/" + result["activity_id"] + "?original_date=" + result["activity_date"]
            + "&revision=" + str(result["revision"]))


def test_tc09(api):
    api.setup()
    key = str(uuid4())
    api.store.before = Barrier(2, timeout=5).wait
    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(lambda _: api.write("activities", WALK, 1, key=key), range(2)))
    api.store.before = lambda: None
    assert [r.status_code for r in results] == [201, 201]
    assert results[0].json() == results[1].json()
    assert api.write("activities", REST, 1, key=key).json()["code"] == "duplicate_key"
    assert api.write("activities", WALK | dict(distance_km="1.250"), 1, key=key).status_code == 201
    assert api.write("activities", WALK).status_code == 201
    assert len(api.store.rows) == 2
    assert api.write("activities", WALK, 1, key=key).json()["code"] == "stale_state"


def test_tc10(api):
    api.setup()
    api.time = datetime.fromisoformat("2026-12-14T04:59:00Z")
    tomorrow = REST | dict(activity_date="2026-12-14")
    assert api.write("activities", tomorrow).status_code == 422
    api.time = api.time.replace(hour=5, minute=0)
    assert api.write("activities", tomorrow).status_code == 201
    for value in ["0", "0.000", "1.0001", "01", "1e2", 1.25, None, "-3"]:
        assert api.write("activities", WALK | dict(distance_km=value)).status_code == 422
    for bad in [REST | dict(effort="normal"), WALK | dict(activity_type="tai_chi"),
                WALK | dict(activity_date="2026-02-29"), WALK | dict(duration_minutes=True)]:
        assert api.write("activities", bad).status_code == 422
    for value in ["0.001", "999999.999", "10.00"]:
        assert api.write("activities", WALK | dict(activity_type="light_jog",
                                                    distance_km=value)).status_code == 201
    assert api.get("activities").json()["items"][1]["entry"]["distance_km"] == "10"


def test_tc11(api):
    api.setup()
    for _ in range(3):
        api.write("activities", REST)
    first = api.get("activities?limit=2").json()
    cursor = first["next_cursor"]
    assert api.get("activities?limit=1&cursor=" + cursor).status_code == 422
    assert api.get("activities?from=" + DAY + "&limit=2&cursor=" + cursor).status_code == 422
    second = api.get("activities?limit=2&cursor=" + cursor).json()
    assert first["items"] + second["items"] == api.get("activities").json()["items"]
    for suffix in ["limit=00", "limit=0", "limit=101", "limit=1&limit=1", "cursor=x",
                   "from=2026-12-14&to=" + DAY, "from=2026-02-30"]:
        assert api.get("activities?" + suffix).status_code == 422
    api.write("activities", REST)
    assert api.get("activities?limit=2&cursor=" + cursor).status_code == 409
    api.owner = B
    api.setup()
    foreign = pack([1, None, None, 2, DAY, first["items"][0]["activity_id"]])
    assert api.get("activities?limit=2&cursor=" + foreign).status_code == 422


def test_tc11_service_pages(api):
    api.setup()
    for _ in range(3):
        api.write("activities", WALK)
    rows = list(reversed(api.store.rows.values()))
    store, calls = stub()
    args = dict(TableName="Activities", KeyConditionExpression="user_id = :owner",
                ExpressionAttributeValues=encode({":owner": A}), ConsistentRead=True,
                ScanIndexForward=False, Limit=3)
    with calls:
        for group, last in [([rows[0]], rows[0]["activity_key"]), ([], DAY + "#a3~"),
                            (rows[1:], None)]:
            response = {"Items": [encode(row) for row in group]}
            if last:
                response["LastEvaluatedKey"] = encode(dict(user_id=A, activity_key=last))
            calls.add_response("query", response, args.copy())
            if last:
                args.update(ExclusiveStartKey=response["LastEvaluatedKey"], Limit=2)
        assert pages(store, A, None, None, target=3) == rows
        calls.assert_no_pending_responses()


def test_tc12_tc13(api):
    api.setup()
    fixed = uuid4()
    api.app.dependency_overrides[identifiers] = lambda: lambda: fixed
    original = api.write("activities", WALK).json()
    path = locator(original)
    row = next(iter(api.store.rows.values()))
    row["confirmations"] = {DAY: ["present"]}
    row["discomfort"] = "mild"
    assert api.write(path[:-1] + "2", REST, method="PATCH").status_code == 409
    assert api.write(path.replace(DAY, "2026-12-11"), REST, method="PATCH").status_code == 404
    moved = REST | dict(activity_date="2026-12-12")
    destination = (A, "2026-12-12#" + original["activity_id"])
    api.store.rows[destination] = row.copy()
    assert api.write(path, moved, method="PATCH").json()["code"] == "revision_conflict"
    assert len(api.store.rows) == 2
    del api.store.rows[destination]
    result = api.write(path, moved, method="PATCH").json()
    assert result["revision"] == 2 and len(api.store.rows) == 1
    assert "confirmations" not in api.store.rows[destination]
    assert api.write(path, None, method="DELETE").status_code == 404
    key = str(uuid4())
    for _ in range(2):
        assert api.write(locator(result), None, 3, "DELETE", key).status_code == 200
    assert not api.store.rows
    assert api.write("activities", WALK).json()["activity_id"] != original["activity_id"]


def test_tc09_tc12_transactions(api):
    api.setup()
    original = api.write("activities", WALK).json()
    old = next(iter(api.store.rows.values()))
    user = api.store.user(A)
    store, calls = stub()
    put_user = dict(TableName="Users", Item=encode(user), ConditionExpression="state_version = :version",
                    ExpressionAttributeValues=encode({":version": 1}))
    absent = dict(TableName="Activities", Item=encode(old),
                  ConditionExpression="attribute_not_exists(activity_key)")
    with calls:
        calls.add_response("transact_write_items", {}, {"TransactItems": [
            {"Put": put_user}, {"Put": absent}]})
        store.commit(user, store.changes(None, old))
        api.write(locator(original), REST | dict(activity_date="2026-12-11"), method="PATCH")
        new = next(iter(api.store.rows.values()))
        user = api.store.user(A)
        delete = dict(TableName="Activities", Key=encode(dict(user_id=A, activity_key=old["activity_key"])),
                      ConditionExpression="activity_id = :id AND revision = :revision",
                      ExpressionAttributeValues=encode({":id": original["activity_id"], ":revision": 1}))
        params = {"TransactItems": [{"Put": put_user | dict(Item=encode(user),
                    ExpressionAttributeValues=encode({":version": 2}))},
                    {"Delete": delete}, {"Put": absent | dict(Item=encode(new))}]}
        for code in ["TransactionConflict", "TransactionConflict", "ConditionalCheckFailed"]:
            calls.add_client_error("transact_write_items", "TransactionCanceledException",
                                   expected_params=params,
                                   modeled_fields={"CancellationReasons": [{"Code": code}]})
        with pytest.raises(Failure, match="unavailable"):
            store.commit(user, store.changes(old, new))
        with pytest.raises(LostRace):
            store.commit(user, store.changes(old, new))
        calls.assert_no_pending_responses()
