import json
from dataclasses import replace
from datetime import date, timedelta
from fractions import Fraction as Q
from pathlib import Path

import pytest

from domain.analytics import facts, summarize
from domain.demo import materialize
from domain.engine import recommend
from domain.parameters import DEFAULT
from domain.ranking import candidates
from domain.safety import GapAnswer, GapReply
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


def totals(h):
    t = summarize(h, D)
    return (t.total.minutes, t.total.sessions, t.count("active"), t.count("rest"),
            t.count("unknown"), len(t.types))


def test_tc04_carlos():
    a = demo(0)
    h = a.current
    assert totals(h) == (425, 12, 11, 2, 1, 4)
    pool = candidates(a.profile, facts(h, D), DEFAULT)
    assert {c.activity.value: c.score for c in pool} == {
        "walk": Q(157, 240), "light_jog": Q(7, 12),
        "calisthenics": Q(127, 240), "tai_chi": Q(221, 240),
    }
    baseline = recommend(a.profile, h, D)
    assert (baseline.activity, baseline.minutes) == ("tai_chi", 20)
    h = h.add(replace(h.entries[0], id="new", day=D, minutes=10), D)
    assert totals(h)[:3] == (435, 13, 11)
    day = D - timedelta(days=6)
    target = h.get(day, "DEMO-01-08")
    h = h.edit(day, 1, replace(target, revision=2, minutes=30), D)
    assert totals(h)[0] == 445 and recommend(a.profile, h, D).minutes == 20
    h = h.remove(day, target.id, 2)
    result = recommend(a.profile, h, D)
    assert (totals(h)[0], result.activity, result.minutes) == (415, "tai_chi", None)
    assert recommend(a.profile, replace(a, current=h).reset().current, D) == baseline


def test_tc05_elena(monkeypatch):
    a = demo(1)
    h = a.current
    assert totals(h) == (225, 7, 7, 1, 6, 4)
    monkeypatch.setattr("domain.engine.candidates", lambda *_: pytest.fail("unexpected ranking"))
    result = recommend(a.profile, h, D)
    assert result.kind == "rest" and result.minutes is None
    changed = replace(h.entries[-1], revision=2, discomfort=Discomfort.MODERATE)
    result = recommend(a.profile, h.edit(D, 1, changed, D), D)
    assert result.reason == "discomfort_hold" and result.activity is result.minutes is None


def test_tc06_luis():
    a = demo(2)
    h = a.current
    assert totals(h) == (70, 3, 3, 1, 10, 2)
    out = recommend(a.profile, h, D)
    assert out.reason == "gap" and dict(out.factors)["days_since_activity"] == 8
    for reply in GapReply:
        out = recommend(a.profile, h, D, gap=GapAnswer(h, D, reply))
        assert out.reason == reply.value and out.activity is out.minutes is None
    first = h.entries[0]
    reduced = h.remove(first.day, first.id, 1)
    assert totals(reduced)[:2] == (45, 2)
    assert recommend(a.profile, reduced, D).reason == "insufficient_history"
