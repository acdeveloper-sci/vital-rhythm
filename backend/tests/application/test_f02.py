from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from pathlib import Path
from threading import Barrier
from uuid import uuid4

import pytest
from pydantic import ValidationError

from errors import Failure
from guidance_models import ActivityDecision
from messages import REASONS, PRECAUTIONS
from storage import decode, encode

from .support import A, B, DAY, PROFILE, stub
from .test_f01 import WALK, REST, locator

CHECK = "recommendations/check-in"
ALARM = dict(reference_date=DAY, kind="alarm", signal="prior")
CLOSE = dict(reference_date=DAY, kind="alarm_closure", signal_absent=True, professional_guidance=True)


def mild(api, discomfort="mild", day=DAY):
    item = api.write("activities", WALK | dict(discomfort=discomfort, activity_date=day)).json()
    return item, dict(reference_date=DAY, kind="discomfort", activity_id=item["activity_id"],
                      original_date=day, revision=1, reply="present", replace_today=False)


def suggestion(api):
    return api.get("dashboard").json()["recommendation"]


def eligible(api):
    for day, minutes in zip(range(10, 14), [20, 25, 30, 35]):
        assert api.write("activities", WALK | dict(duration_minutes=minutes,
                         activity_date=f"2026-12-{day}")).status_code == 201


def test_tc18(api):
    api.setup()
    _, reply = mild(api, day="2026-11-01")
    api.time = datetime.fromisoformat("2026-12-05T11:00:00Z")
    assert api.write(CHECK, reply | dict(reference_date="2026-12-05")).status_code == 200
    for day, answer in [(12, "resolved"), (13, "increased")]:
        api.time = api.time.replace(day=day)
        assert api.write(CHECK, reply | dict(reference_date=f"2026-12-{day}", reply=answer)).status_code == 200
        if day == 12:
            assert "resolved_today" in suggestion(api)["restrictions"]
    assert suggestion(api)["questions"][0]["confirmation"]["reply"] == "increased"
    # At 11 UTC the +14 and -12 zones observe dates two days apart.
    api.time = api.time.replace(day=14)
    api.write(data=PROFILE | dict(timezone="Pacific/Kiritimati"))
    late = reply | dict(reference_date="2026-12-15", reply="resolved")
    assert api.write(CHECK, late).status_code == 200
    api.write(data=PROFILE | dict(timezone="Etc/GMT+12"))
    key, row = next(iter(api.store.rows.items()))
    api.store.rows[key] = decode(encode(row))
    assert sorted(row["confirmations"]) == ["2026-12-12", DAY, "2026-12-15"]
    assert suggestion(api)["questions"][0]["confirmation"]["reply"] == "increased"
    assert api.write(CHECK, reply | dict(replace_today=True)).status_code == 200
    api.time = api.time.replace(hour=13)
    assert api.write(CHECK, reply | dict(reference_date="2026-12-14")).status_code == 200
    assert sorted(api.store.rows[key]["confirmations"]) == [DAY, "2026-12-14", "2026-12-15"]
    assert suggestion(api)["reason"] == "mild_check"
    api.time += timedelta(days=2)
    assert [q["kind"] for q in suggestion(api)["questions"]] == ["gap"]
    api.store.rows[key]["confirmations"] = {"2026-12-20": ["resolved"]}
    assert api.get("dashboard").status_code == 503


def test_tc19(api):
    api.setup()
    item, reply = mild(api)
    replacement = reply | dict(reply="resolved", replace_today=True)
    assert api.write(CHECK, replacement).status_code == 409
    assert api.write(CHECK, reply).status_code == 200
    assert api.write(CHECK, reply | dict(reply="resolved")).json()["code"] == "answer_conflict"
    assert api.write(CHECK, replacement, 2).status_code == 409
    row = next(iter(api.store.rows.values()))
    row["confirmations"][DAY].append("resolved")
    assert suggestion(api)["reason"] == "conflict"
    assert api.write(CHECK, replacement).status_code == 200
    assert not suggestion(api)["questions"]
    assert api.write(locator(item), WALK, method="PATCH").status_code == 200
    assert api.write(CHECK, reply).json()["code"] == "revision_conflict"
    assert "confirmation" not in api.get("activities").json()["items"][0]


@pytest.mark.parametrize("method", ["PATCH", "DELETE"])
def test_tc19_race(api, method):
    api.setup()
    item, reply = mild(api)
    api.store.before = Barrier(2, timeout=5).wait
    data = REST | dict(activity_date="2026-12-12") if method == "PATCH" else None
    with ThreadPoolExecutor(2) as pool:
        one = pool.submit(api.write, CHECK, reply, 2)
        two = pool.submit(api.write, locator(item), data, 2, method)
        assert sorted([one.result().status_code, two.result().status_code]) == [200, 409]
    assert api.store.user(A)["state_version"] == 3


def test_tc18_tc19_stub(api):
    api.setup()
    _, reply = mild(api)
    store, calls = stub()
    old = next(iter(api.store.rows.values()))
    for answer in [reply, reply | dict(replace_today=True, reply="increased")]:
        assert api.write(CHECK, answer).status_code == 200
        new = next(iter(api.store.rows.values()))
        condition = "activity_id = :id AND revision = :revision AND "
        values = {":revision": 1, ":id": reply["activity_id"]}
        if "confirmations" in old:
            condition += "confirmations = :prior"
            values[":prior"] = old["confirmations"]
        else:
            condition += "attribute_not_exists(confirmations)"
        user = api.store.user(A)
        params = {"TransactItems": [
            {"Put": dict(TableName="Users", Item=encode(user), ConditionExpression="state_version = :version",
                         ExpressionAttributeValues=encode({":version": user["state_version"] - 1}))},
            {"Put": dict(TableName="Activities", Item=encode(new), ConditionExpression=condition,
                         ExpressionAttributeValues=encode(values))}]}
        with calls:
            calls.add_response("transact_write_items", {}, params)
            store.commit(user, store.confirmation_change(old, new))
            calls.assert_no_pending_responses()
        old = new


@pytest.mark.parametrize("severity", ["moderate", "severe", "mild"])
def test_tc20_tc24(api, severity):
    api.setup()
    _, reply = mild(api, severity)
    if severity != "mild":
        assert api.write(CHECK, reply | dict(reply="resolved")).status_code == 200
    api.write(CHECK, ALARM)
    assert suggestion(api)["reason"] == "alarm"
    assert api.write(CHECK, CLOSE).json()["outcome"] == "alarm_closed"
    result = suggestion(api)
    assert result["reason"] == ("mild_check" if severity == "mild" else "discomfort_hold")
    assert "minutes" not in result and "historical_minutes" not in result


def test_tc20_tc22(api):
    api.setup()
    item, reply = mild(api, day="2026-11-01")
    for signal in ["prior", "current", "severe", "prior"]:
        assert api.write(CHECK, ALARM | dict(signal=signal)).status_code == 200
        assert suggestion(api)["reason"] == "alarm"
    assert api.write(CHECK, reply).status_code == 200
    for answer in ["return", "missing_logs"]:
        assert api.write(CHECK, dict(kind="gap", reply=answer, reference_date=DAY)).status_code == 200
        assert answer in suggestion(api)["restrictions"]
    api.write(data=PROFILE)
    assert "gap" in suggestion(api)["restrictions"]
    api.write("activities", REST)
    api.write("activities", WALK)
    item = api.write(locator(item), REST, method="PATCH").json()
    api.write(locator(item), None, method="DELETE")
    api.time += timedelta(days=30)
    assert api.store.user(A)["alarm"]["signal"] == "severe"
    assert suggestion(api)["precautions"][0]["code"] == "urgent_attention"
    assert api.get("dashboard").json()["alarm_state"] == "active"
    api.owner = B
    api.setup()
    assert api.get("dashboard").json()["alarm_state"] == "inactive"
    assert api.write(CHECK, CLOSE | dict(reference_date="2027-01-12")).status_code == 409
    assert "alarm" in api.store.user(A)


def test_tc21_tc24(api):
    api.setup()
    eligible(api)
    first = suggestion(api)
    assert (first["historical_minutes"], first["minutes"]) == ("27.5", 28)
    assert first == suggestion(api)
    for key in ["minutes", "historical_minutes"]:
        with pytest.raises(ValidationError):
            ActivityDecision.model_validate({k: v for k, v in first.items() if k != key})
    for patch in [dict(minutes=27), dict(restrictions=["recent_intense"])]:
        with pytest.raises(ValidationError):
            ActivityDecision.model_validate(first | patch)
    text = next((Path(__file__).resolve().parents[3] / "specs").glob("F02*/design.md")).read_text("utf8")
    for k, v in (REASONS | PRECAUTIONS).items():
        assert f"| {k} | {v} |" in text
    assert len(REASONS) == 15 and len(PRECAUTIONS) == 7
    api.write(CHECK, ALARM)
    assert api.write(CHECK, CLOSE).json()["outcome"] == "alarm_closed"
    result = api.get("dashboard").json()
    assert result["alarm_state"] == "closed_today" and "no constituye" in result["alarm_notice"]
    restricted = result["recommendation"]
    assert restricted["focus"] == "gentle" and restricted["activity"] == first["activity"]
    assert "post_closure_today" in restricted["restrictions"]
    assert "minutes" not in restricted and "histórica" not in restricted["explanation"]
    api.time += timedelta(days=1)
    assert suggestion(api)["minutes"] == 28
    assert api.get("dashboard").json()["alarm_state"] == "inactive"
    api.write(CHECK, ALARM | dict(reference_date="2026-12-14"))
    assert suggestion(api)["reason"] == "alarm"


def test_tc23(api):
    api.setup()
    assert api.write(CHECK, CLOSE).json()["code"] == "alarm_not_active"
    api.write(CHECK, ALARM)
    for key in ["signal_absent", "professional_guidance"]:
        for value in [False, 1, "true", None]:
            assert api.write(CHECK, CLOSE | {key: value}).status_code == 422
        assert api.write(CHECK, {k: v for k, v in CLOSE.items() if k != key}).status_code == 422
    assert api.write(CHECK, CLOSE | dict(details="x")).status_code == 422
    assert api.write(CHECK, CLOSE | dict(reference_date="2026-12-12")).status_code == 409
    assert api.write(CHECK, CLOSE, 1).status_code == 409

    def fail():
        raise Failure("unavailable")

    api.store.before = fail
    key = str(uuid4())
    assert api.write(CHECK, CLOSE, 2, key=key).status_code == 503
    assert suggestion(api)["reason"] == "alarm"
    api.store.before = lambda: None
    api.store.after = fail
    assert api.write(CHECK, CLOSE, 2, key=key).status_code == 503
    for _ in range(2):
        assert api.write(CHECK, CLOSE, 2, key=key).json()["outcome"] == "alarm_closed"
    user = api.store.user(A)
    assert user["state_version"] == 3 and "alarm" not in user
    assert "professional_guidance" not in str(user) and "signal_absent" not in str(user)


@pytest.mark.parametrize("other", [CLOSE, ALARM | dict(signal="severe")])
def test_tc23_race(api, other):
    api.setup()
    api.write(CHECK, ALARM)
    api.store.before = Barrier(2, timeout=5).wait
    with ThreadPoolExecutor(2) as pool:
        a, b = pool.map(lambda cmd: api.write(CHECK, cmd, 2), [CLOSE, other])
    assert sorted([a.status_code, b.status_code]) == [200, 409]
    if other["kind"] == "alarm" and b.status_code == 200:
        assert api.store.user(A)["alarm"]["signal"] == "severe"
    else:
        assert api.store.user(A)["closed_on"] == DAY


def test_tc18_two_future_dates_after_zone_reversal(api):
    api.setup()
    _, reply = mild(api, day="2026-11-01")
    api.time = datetime.fromisoformat("2026-12-05T11:00:00Z")
    api.write(CHECK, reply | dict(reference_date="2026-12-05"))
    api.write(data=PROFILE | dict(timezone="Pacific/Kiritimati"))
    for day in [13, 14]:
        api.time = api.time.replace(day=day)
        result = api.write(CHECK, reply | dict(reference_date=f"2026-12-{day + 1}", reply="resolved"))
        assert result.status_code == 200
    api.write(data=PROFILE | dict(timezone="Etc/GMT+12"))
    assert suggestion(api)["questions"][0]["confirmation"] == dict(
        confirmed_on="2026-12-05", reply="present")
    assert api.write(CHECK, reply | dict(reply="increased")).status_code == 200
    assert suggestion(api)["questions"][0]["confirmation"]["reply"] == "increased"
    assert len(next(iter(api.store.rows.values()))["confirmations"]) == 3


def test_tc20_tc24_independent_gates(api):
    api.setup()
    assert api.write(CHECK, dict(reference_date=DAY, kind="gap", reply="return")).status_code == 422
    api.write(CHECK, ALARM)
    api.write(CHECK, CLOSE)
    assert suggestion(api)["reason"] == "insufficient_history"
    for day in [1, 2, 3]:
        api.write("activities", WALK | dict(activity_date=f"2026-12-0{day}"))
    api.write(CHECK, ALARM)
    assert api.write(CHECK, dict(reference_date=DAY, kind="gap", reply="return")).status_code == 200
    api.write(CHECK, CLOSE)
    assert suggestion(api)["reason"] == "return"
    api.time += timedelta(days=1)
    assert suggestion(api)["reason"] == "gap"
    for _ in range(3):
        api.write("activities", WALK | dict(effort="intense"))
    api.write(CHECK, ALARM | dict(reference_date="2026-12-14"))
    api.write(CHECK, CLOSE | dict(reference_date="2026-12-14"))
    assert suggestion(api)["kind"] == "rest"
    assert "gap" not in api.store.user(A)


def test_tc23_conditional_closure_reread(api):
    api.setup()
    api.write(CHECK, ALARM)
    memory = api.store
    active = memory.user(A)
    key = str(uuid4())
    expected = api.write(CHECK, CLOSE, 2, key=key).json()
    winner = memory.user(A)
    api.store, calls = stub()
    lookup = dict(TableName="Users", Key=encode({"user_id": A}), ConsistentRead=True)
    query = dict(TableName="Activities", ConsistentRead=True, ScanIndexForward=False,
                 KeyConditionExpression="user_id = :owner AND activity_key <= :high",
                 ExpressionAttributeValues=encode({":owner": A, ":high": DAY + "#~"}))
    transaction = {"TransactItems": [{"Put": dict(
        TableName="Users", Item=encode(winner), ConditionExpression="state_version = :version",
        ExpressionAttributeValues=encode({":version": 2}))}]}
    with calls:
        for _ in range(2):
            calls.add_response("get_item", {"Item": encode(active)}, lookup)
        calls.add_response("query", {"Items": []}, query)
        calls.add_response("get_item", {"Item": encode(active)}, lookup)
        calls.add_client_error("transact_write_items", "TransactionCanceledException",
                               expected_params=transaction,
                               modeled_fields={"CancellationReasons": [{"Code": "ConditionalCheckFailed"}]})
        calls.add_response("get_item", {"Item": encode(winner)}, lookup)
        assert api.write(CHECK, CLOSE, 2, key=key).json() == expected
        calls.assert_no_pending_responses()
    api.store = memory
    assert api.write(CHECK, ALARM | dict(signal="severe")).status_code == 200
    assert api.write(CHECK, CLOSE, 2, key=key).json()["code"] == "stale_state"
    assert api.get("dashboard").json()["alarm_state"] == "active"
    assert suggestion(api)["precautions"][0]["code"] == "urgent_attention"
