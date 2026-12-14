from datetime import timedelta
from types import SimpleNamespace

import pytest

import guidance
from errors import Failure
from storage import encode

from .support import A, DAY, PROFILE, stub
from .test_f01 import WALK, REST, locator


def test_tc07(api):
    api.setup()
    old = dict(activity_type="tai_chi", activity_date="2026-10-01",
               duration_minutes=20, discomfort="mild", effort="normal")
    added = api.write("activities", old).json()
    for day in [11, 12, 13]:
        api.write("activities", WALK | dict(activity_date=f"2026-12-{day}"))
    memory = api.store
    rows = list(reversed(memory.rows.values()))
    api.store, calls = stub()
    args = dict(TableName="Activities", ConsistentRead=True, ScanIndexForward=False,
                KeyConditionExpression="user_id = :owner AND activity_key <= :high",
                ExpressionAttributeValues=encode({":owner": A, ":high": DAY + "#~"}))
    key = encode(dict(user_id=A, activity_key=rows[2]["activity_key"]))
    lookup = dict(TableName="Users", Key=encode({"user_id": A}), ConsistentRead=True)
    with calls:
        user = {"Item": encode(memory.user(A))}
        calls.add_response("get_item", user, lookup)
        calls.add_response("query", dict(Items=list(map(encode, rows[:3])), LastEvaluatedKey=key), args)
        calls.add_response("query", {"Items": [encode(rows[3])]}, args | dict(ExclusiveStartKey=key))
        calls.add_response("get_item", user, lookup)
        result = api.get("dashboard").json()
        calls.assert_no_pending_responses()
    assert result["timeline"]["types"] == ["walk"]
    assert result["recommendation"]["questions"][0]["activity_id"] == added["activity_id"]
    api.store = memory
    assert api.write("recommendations/check-in", dict(reference_date=DAY, kind="discomfort",
                     activity_id=added["activity_id"], revision=1, original_date="2026-10-01",
                     replace_today=False, reply="resolved")).status_code == 200
    api.write(data=PROFILE | dict(preferred_activities=["tai_chi"]))
    assert api.get("dashboard").json()["recommendation"]["activity"] == "tai_chi"


@pytest.mark.parametrize("fault", ["once", "twice", "page", "corrupt", "pages", "size", "clock"])
def test_tc08(api, fault, monkeypatch):
    api.setup()
    api.write("activities", WALK)
    original = api.store.page
    count = 0

    def page(*args):
        nonlocal count
        count += 1
        if fault == "pages":
            return [], "2026-12-12#" + str(1000 - count)
        if fault == "page":
            raise Failure("unavailable")
        rows, key = original(*args)
        if fault == "corrupt":
            rows[0]["user_id"] = "foreign"
        if fault == "twice" or (fault == "once" and count == 1):
            api.store.users_by_id[A]["state_version"] += 1
        return rows, key

    api.store.page = page
    if fault == "size":
        monkeypatch.setattr(guidance, "MAX_OUTPUT", 100)
    if fault == "clock":
        context = SimpleNamespace(get_remaining_time_in_millis=lambda: 999)
        reserve = guidance.budget(SimpleNamespace(scope={"aws.context": context}))
        with pytest.raises(Failure, match="unavailable"):
            guidance.snapshot(api.store, A, api.time, reserve)
        assert count == 0
        return
    result = api.get("dashboard")
    if fault == "once":
        assert count == 2 and result.json()["state_version"] == 3
    else:
        assert result.status_code == (409 if fault == "twice" else 503)
        assert "recommendation" not in result.json()
    if fault == "pages":
        assert count == 100


def test_tc09(api):
    api.setup()
    empty = api.get("dashboard").json()
    assert empty["timeline"]["unknown_days"] == 14
    assert empty["recommendation"]["reason"] == "insufficient_history"
    assert "km" not in empty["timeline"]["total"]
    api.write("activities", REST)
    api.write("activities", {k: v for k, v in WALK.items() if k != "distance_km"})
    added = api.write("activities", WALK).json()
    timeline = api.get("dashboard").json()["timeline"]
    assert [d["date"] for d in timeline["days"]] == [
        (api.time.date() - timedelta(days=i)).isoformat() for i in reversed(range(14))]
    assert timeline["total"] == dict(minutes=40, measured=1, applicable=2, sessions=2, km="1.25")
    assert timeline["by_type"]["walk"] == timeline["total"] and len(timeline["by_type"]) == 4
    assert timeline["rest_entries"] == 1 and timeline["rest_days"] == 0
    assert timeline["trailing_run"] == timeline["longest_run"] == timeline["active_days"] == 1
    assert len(timeline["days"][-1]["entries"]) == 3
    moved = api.write(locator(added), REST | dict(activity_date="2026-12-12"), method="PATCH")
    assert api.get("dashboard").json()["timeline"]["rest_days"] == 1
    assert api.write(locator(moved.json()), None, method="DELETE").status_code == 200
    assert "km" not in api.get("dashboard").json()["timeline"]["total"]
