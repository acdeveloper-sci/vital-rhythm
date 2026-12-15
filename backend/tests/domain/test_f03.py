from dataclasses import replace
from datetime import date, timedelta
from decimal import Decimal

import pytest

from domain.analytics import summarize
from domain.records import Activity, Discomfort, DomainError, Effort, History, Rest, Session

D = date(2026, 12, 13)


def walk(i, offset=0, minutes=20):
    return Session(str(i), 1, D + timedelta(days=offset), Activity.WALK,
                   minutes, Effort.NORMAL, Discomfort.NONE)


def test_tc01_mixed_days():
    past = D - timedelta(days=1)
    t = summarize(History("x", (walk(1), walk(2), Rest("a", 1, D),
                                Rest("b", 1, past), Rest("c", 1, past))), D)
    assert [t.count(k) for k in ("active", "rest", "unknown")] == [1, 1, 12]
    assert t.rest_entries == 3
    assert sum(len(d.entries) for d in t.days) == 5


def test_tc02_bounds():
    empty = summarize(History("x"), D)
    assert len(empty.days) == empty.count("unknown") == 14
    assert empty.total.sessions == 0 and empty.total.km is None
    h = History("x", tuple(walk(i, i) for i in (-14, -13, 0, 1)))
    t = summarize(h, D)
    assert t.total.sessions == 2
    assert t.days[0].entries == (walk(-13, -13),)
    assert t.days[-1].entries == (walk(0),)
    with pytest.raises(DomainError):
        History("x", complete=False)


def example():
    return History("x", (replace(walk(1), km=Decimal("1.2")), walk(2, minutes=10),
                         replace(walk(3, minutes=15), activity=Activity.LIGHT_JOG,
                                 km=Decimal("0.8")), Rest("4", 1, D)))


def test_tc03_totals():
    t = summarize(example(), D)
    assert (t.total.minutes, t.total.sessions, len(t.types)) == (45, 3, 2)
    assert (t.total.measured, t.total.applicable, t.total.km) == (2, 3, Decimal("2"))
    assert dict(t.by_type)[Activity.WALK].sessions == 2
    assert summarize(History("x", (walk(1),)), D).total.km is None
    assert summarize(History("x", (Rest("4", 1, D),)), D).total.minutes == 0


def test_tc04_edits():
    h = example()
    first = replace(h.get(D, "1"), minutes=25, revision=2)
    edited = h.edit(D, 1, first, D)
    assert summarize(edited, D).total.minutes == 50
    t = summarize(edited.remove(D, "3", 1), D)
    assert t.total.minutes == 35 and t.types == {Activity.WALK}
    assert t == summarize(History("x", (first, walk(2, minutes=10), Rest("4", 1, D))), D)


def test_tc05_runs():
    from domain.analytics import continuity, facts

    h = History("x", (walk(1, -4), walk(2, -3), Rest("r", 1, D - timedelta(days=1)), walk(3)))
    assert continuity(summarize(h, D)) == (1, 2)
    h = h.remove(D, "3", 1)
    assert continuity(summarize(h, D)) == (0, 2)
    assert facts(h, D).last_active == D - timedelta(days=3)
    assert facts(h, D).last_entries[0].day == D - timedelta(days=1)


def test_tc06_windows():
    from domain.analytics import facts

    old = replace(walk("old", -14), activity=Activity.TAI_CHI)
    rows = (old,) + tuple(walk(i, i) for i in (-13, -7, -6, -3, -2, 0))
    h = History("x", rows)
    f = facts(h, D)
    assert [len(w.sessions) for w in (f.recent, f.diversity, f.history)] == [2, 4, 6]
    assert dict(f.last_by_type) == {Activity.TAI_CHI: old.day, Activity.WALK: D}
    assert summarize(h, D).count("unknown") == 8
    assert f == facts(History("x", rows[::-1]), D)
