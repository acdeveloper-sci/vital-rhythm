from dataclasses import fields
from datetime import date, datetime, timedelta
from decimal import Decimal
from itertools import product

import pytest

from domain.records import (
    Activity, Discomfort, DomainError, Effort, ProfileFacts, Rest, Session, local_day, parse_day,
)

D = date(2026, 12, 13)
ZONE = "America/Bogota"


def test_tc01_projection():
    for prefs in ((), (Activity.WALK, Activity.TAI_CHI)):
        p = ProfileFacts(68, prefs, ZONE)
        assert p.preferred_types == prefs
        assert [f.name for f in fields(p)] == ["age_years", "preferred_types", "timezone"]


def test_tc02_invalid_profile():
    for age in (0, -1, True, 1.5, "68"):
        with pytest.raises(DomainError):
            ProfileFacts(age, (), ZONE)
    for prefs in (None, ("rest",), ("other",), (Activity.WALK,) * 2):
        with pytest.raises(DomainError):
            ProfileFacts(68, prefs, ZONE)
    with pytest.raises(DomainError):
        ProfileFacts(68, (), "Invalid/Zone")
    with pytest.raises(TypeError):
        ProfileFacts(68)


def test_tc03_midnight():
    before = datetime.fromisoformat("2026-12-14T04:59Z")
    assert local_day(before, ZONE) == D
    Rest("a", 1, D).validate_write(D)
    tomorrow = Rest("b", 1, D + timedelta(days=1))
    with pytest.raises(DomainError):
        tomorrow.validate_write(D)
    tomorrow.validate_write(local_day(before + timedelta(minutes=1), ZONE))
    Rest("c", 1, parse_day("2024-02-29")).validate_write(D)
    with pytest.raises(DomainError):
        local_day(datetime(2026, 1, 1), ZONE)
    for invalid in ("2025-02-29", "20261213", "bad"):
        with pytest.raises(DomainError):
            parse_day(invalid)


def test_tc04_dst():
    start = datetime.fromisoformat("2026-03-08T05:00Z")
    ny = "America/New_York"
    assert local_day(start + timedelta(hours=23), ny) - local_day(start, ny) == timedelta(days=1)


def test_tc05_matrix():
    for kind, effort, discomfort in product(Activity, Effort, Discomfort):
        args = ("s", 1, D, kind, 10, effort, discomfort)
        Session(*args)
        if kind in (Activity.WALK, Activity.LIGHT_JOG):
            Session(*args, Decimal("1.25"))
        else:
            with pytest.raises(DomainError):
                Session(*args, Decimal("1.25"))


def test_tc06_invalid_fields():
    valid = dict(id="s", revision=1, day=D, activity=Activity.WALK,
                 minutes=20, effort=Effort.NORMAL, discomfort=Discomfort.NONE)
    for key in ("activity", "minutes", "effort", "discomfort", "km", "extra"):
        with pytest.raises(TypeError):
            Rest("r", 1, D, **{key: None})
    for key in ("effort", "discomfort", "minutes"):
        with pytest.raises(TypeError):
            Session(**{k: v for k, v in valid.items() if k != key})
    for key in ("minutes", "km", "activity", "effort", "discomfort", "revision"):
        for value in (None, "10", 0, True, 1.2, -1, Decimal("NaN"), Decimal("Infinity"), Decimal("-1")):
            with pytest.raises(DomainError):
                Session(**(valid | {key: value}))


def test_tc07_move():
    from domain.records import History

    args = (1, D, Activity.WALK, 20, Effort.NORMAL, Discomfort.NONE)
    original = History("a").add(Session("1", *args), D).add(Session("2", *args), D)
    mixed = original.add(Rest("r", 1, D), D)
    old = D - timedelta(days=14)
    moved = Session("1", 2, old, *args[2:])
    updated = mixed.edit(D, 1, moved, D).remove(D, "2", 1)
    assert len(mixed.entries) == 3
    assert updated.entries == (moved, Rest("r", 1, D))
    assert updated.through(old) == (moved,)
    assert mixed.through(old) == ()


def test_tc08_conflicts():
    from domain.records import History

    h = History("a", (Rest("1", 1, D),))
    new = h.edit(D, 1, Rest("1", 2, D), D)
    yesterday = D - timedelta(days=1)
    with pytest.raises(DomainError, match="duplicate"):
        h.add(Rest("1", 2, yesterday), D)
    with pytest.raises(DomainError, match="conflict"):
        new.remove(D, "1", 1)
    for day, key in ((yesterday, "1"), (D, "missing")):
        with pytest.raises(DomainError, match="missing"):
            new.remove(day, key, 2)
    with pytest.raises(DomainError, match="future"):
        new.edit(D, 2, Rest("1", 3, D + timedelta(days=1)), D)
    assert new.get(D, "1").revision == 2
    assert h.get(D, "1").revision == 1
