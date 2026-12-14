import json
from dataclasses import replace
from datetime import date, timedelta
from pathlib import Path

import pytest

from domain.demo import materialize
from domain.records import Confirmation, Discomfort, DomainError, History, Reply, Rest, Session

D = date(2026, 12, 13)
ZONE = "America/Bogota"


def templates():
    return json.loads((Path(__file__).parents[2] / "src/domain/scenarios.v1.json").read_text())


def demo(index, instance="a", day=D):
    return materialize(templates()[index], day, instance, ZONE)


def test_tc01_vectors():
    expected = [
        "-13W45 -12T20 -11C30 -11W35 -10R -9T20 -8J30 -6T20 -5W55 -4R -3C40 -2J35 -1W55 0C40",
        "-13W35 -11C25 -9T20g -7W40 -5R -4C30 -2J35i 0C40i",
        "-13W25 -11T15 -8W30 -7R",
    ]
    for i, vector in enumerate(expected):
        a = demo(i)
        assert a == demo(i)
        assert (a.alias, a.profile.age_years) == [("Carlos", 68), ("Elena", 65), ("Luis", 72)][i]
        tokens = []
        for e in a.current.entries:
            token = str((e.day - D).days)
            if isinstance(e, Session):
                assert e.discomfort == Discomfort.NONE
                token += ("J" if e.activity == "light_jog" else e.activity[0].upper())
                token += str(e.minutes) + {"normal": "", "gentle": "g", "intense": "i"}[e.effort]
            else:
                token += "R"
            tokens.append(token)
        assert tokens == vector.split()
        for delta in (1, 20):
            shifted = demo(i, day=D + timedelta(days=delta))
            assert shifted.current.entries == tuple(
                replace(e, day=e.day + timedelta(days=delta)) for e in a.current.entries)


def test_tc02_bad_input():
    for patch in ({"version": 2}, {"scenario": "unknown"}, {"fictional": False}, {"email": ""}):
        with pytest.raises(DomainError):
            materialize(templates()[0] | patch, D, "a", ZONE)
    for patch in ({"offset": 1}, {"offset": -0.5}, {"minutes": 5}, {"id": "DEMO-01-01"}):
        data = templates()[0]
        data["rows"][4].update(patch)
        with pytest.raises(DomainError):
            materialize(data, D, "a", ZONE)


def test_tc03_isolation():
    a, b, c = demo(0), demo(0, "b"), demo(1, "c")
    added = a.current.add(Rest("new", 1, D), D)
    b_changed = b.current.remove(D, "DEMO-01-14", 1)
    last = added.get(D, "DEMO-01-14")
    edited = added.edit(D, 1, replace(last, revision=2, discomfort=Discomfort.MILD), D)
    answer = Confirmation("a", True, last.id, 2, D, Reply.RESOLVED)
    changed = replace(a, current=edited, answers=(answer,))
    assert changed.reset().reset() == a == demo(0)
    assert changed.reset().reference == D
    assert b_changed != b.current and b == demo(0, "b") and c == demo(1, "c")
    for invalid in (b.current, History("a")):
        with pytest.raises(DomainError):
            replace(a, current=invalid)
