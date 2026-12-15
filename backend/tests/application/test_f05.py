from datetime import timedelta
import json
from pathlib import Path
import subprocess
import sys

import pytest

from http_api import principal, storage

from .support import BASE, DAY
from .test_f01 import REST, WALK
from .test_f02 import ALARM, CLOSE

URL = BASE + "demo/dashboard"
BASELINE = dict(scenario="DEMO-01", version=1, timezone="America/Bogota", reference_date=DAY,
                operations=[])
ADD = dict(op="add", entry=WALK)
TARGET = dict(activity_id="new-1", revision=1, original_date=DAY)


def answer(command):
    return dict(op="answer", answer=command)


def demo(api, *operations, scenario="DEMO-01"):
    result = api.client.post(URL, json=BASELINE | dict(scenario=scenario, operations=list(operations)))
    assert result.status_code == 200, result.text
    return result.json()["dashboard"]


@pytest.mark.parametrize("index", [0, 1, 2])
def test_tc07(api, index):
    template = json.loads((Path(__file__).parents[2] / "src/domain/scenarios.v1.json").read_bytes())[index]
    scenario = template["scenario"]
    initial = demo(api, scenario=scenario)
    items = [row for d in initial["timeline"]["days"] for row in d["entries"]]
    assert len(items) == len(template["rows"])
    for actual, expected in zip(items, template["rows"], strict=True):
        assert actual["activity_id"] == expected["id"] and actual["revision"] == 1
        assert actual["entry"]["activity_date"] == (api.time.date() + timedelta(
            days=expected["offset"])).isoformat()
    assert initial["timeline"]["total"]["minutes"] == sum(r.get("minutes", 0) for r in template["rows"])
    assert initial["recommendation"]["kind"] == ["activity", "rest", "caution"][index]
    if not index:
        assert initial["recommendation"]["activity"] == "tai_chi"
    if index == 1:
        last = items[-1]
        edit = dict(op="edit", entry=last["entry"] | dict(discomfort="moderate"),
                    activity_id=last["activity_id"], revision=1, original_date=last["entry"]["activity_date"])
        assert demo(api, edit, scenario=scenario)["recommendation"]["reason"] == "discomfort_hold"
    if index == 2:
        for reply in ["return", "missing_logs"]:
            action = answer(dict(reference_date=DAY, kind="gap", reply=reply))
            assert demo(api, action, scenario=scenario)["recommendation"]["reason"] == reply
            assert demo(api, action, ADD, scenario=scenario)["recommendation"]["reason"] != reply
    api.time += timedelta(days=1)
    assert demo(api, scenario=scenario) == initial


def test_tc07_edits(api):
    edit = dict(op="edit", **TARGET, entry=WALK | dict(discomfort="mild"))
    reply = dict(kind="discomfort", **TARGET, reference_date=DAY,
                 reply="present", replace_today=False) | dict(revision=2)
    log = [ADD, edit, answer(reply)]
    assert demo(api, *log)["recommendation"]["reason"] == "mild_check"
    log.append(answer(reply | dict(reply="resolved", replace_today=True)))
    assert "resolved_today" in demo(api, *log)["recommendation"]["restrictions"]
    log.append(dict(op="delete", **(TARGET | dict(revision=2))))
    assert demo(api, *log)["timeline"] == demo(api)["timeline"]
    assert demo(api, *log, ADD)["state_version"] == 6


def test_tc08(api):
    def forbidden():
        pytest.fail("personal dependency")
    api.app.dependency_overrides.update({principal: forbidden, storage: forbidden})
    api.client.headers["Authorization"] = "Bearer ignored"
    initial = demo(api)
    changed = demo(api, ADD)
    assert changed != initial and demo(api) == initial and demo(api, ADD) == changed
    assert api.client.get("/health").status_code == 200
    script = """
import json, socket, sys
def denied(*args, **kwargs):
    raise AssertionError("network")
socket.socket.connect = denied
socket.getaddrinfo = denied
from datetime import datetime
from uuid import uuid4
from replay import DemoRequest, replay
result = replay(DemoRequest.model_validate(json.load(sys.stdin)),
                datetime.fromisoformat('2026-12-13T18:00:00Z'), uuid4)
print(result.dashboard.model_dump_json(exclude_none=True))
"""
    data = subprocess.check_output([sys.executable, "-X", "utf8", "-B", "-c", script],
                                   cwd=Path(__file__).parents[2] / "src",
                                   input=json.dumps(BASELINE | dict(operations=[ADD])).encode())
    assert json.loads(data) == changed


def test_tc09(api):
    assert demo(api, *([ADD] * 32))["state_version"] == 32
    result = api.client.post(URL, json=BASELINE | dict(operations=[ADD] * 33))
    assert result.status_code == 422 and result.json()["code"] == "demo_operation_limit"
    assert api.client.post(URL, content=b" " * 32769).status_code == 413
    for patch in [dict(user_id="foreign"), dict(fictional=True), dict(version=True), dict(version=2),
                  dict(scenario="real"), dict(reference_date="0001-01-13"), dict(reference_date="2026-12-14"),
                  dict(operations=[dict(op="load")]), dict(operations=[ADD | dict(activity_id="new-1")]),
                  dict(operations=[ADD | dict(entry=WALK | dict(distance_km="0.0"))]),
                  dict(operations=[ADD | dict(entry=REST | dict(activity_date="2026-11-29"))])]:
        result = api.client.post(URL, json=BASELINE | patch)
        assert result.status_code == 422 and "foreign" not in result.text
    for log in [[answer(CLOSE)], [dict(op="delete", **TARGET)],
                [ADD, dict(op="delete", **TARGET), dict(op="delete", **TARGET)]]:
        result = api.client.post(URL, json=BASELINE | dict(operations=log))
        assert result.status_code == 409 and result.json()["code"] == "invalid_replay"
    assert demo(api, ADD, ADD)["timeline"]["total"]["minutes"] == (
        demo(api)["timeline"]["total"]["minutes"] + 40)


def test_tc09_alarm(api):
    baseline = demo(api)
    log = [answer(ALARM | dict(signal="severe")), answer(ALARM)]
    assert demo(api, *log)["recommendation"]["precautions"][0]["code"] == "urgent_attention"
    log.append(answer(CLOSE))
    closed = demo(api, *log)
    assert closed["alarm_state"] == "closed_today"
    assert "minutes" not in closed["recommendation"]
    assert "post_closure_today" in closed["recommendation"]["restrictions"]
    assert demo(api, *log, answer(ALARM))["alarm_state"] == "active"
    assert demo(api) == baseline


def test_tc07_personal_demo_parity(api):
    personal = api.write(data=dict(display_name="Carlos", age=68, timezone="America/Bogota",
                                   preferred_activities=["walk", "calisthenics", "tai_chi"]))
    assert personal.status_code == 201
    fictional = demo(api)
    for day in fictional["timeline"]["days"]:
        for row in day["entries"]:
            assert api.write("activities", row["entry"]).status_code == 201
    assert api.get("dashboard").json()["recommendation"] == fictional["recommendation"]
    for cmd in (ALARM, CLOSE):
        assert api.write("recommendations/check-in", cmd).status_code == 200
    same = demo(api, answer(ALARM), answer(CLOSE))
    assert api.get("dashboard").json()["recommendation"] == same["recommendation"]
