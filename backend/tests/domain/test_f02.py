from collections import Counter
from dataclasses import replace
from datetime import date, timedelta
from fractions import Fraction as Q
from itertools import groupby, pairwise, permutations
from random import Random

import pytest

from domain.analytics import facts
from domain.engine import recommend
from domain.ranking import candidates, duration, select, visible_minutes, weighted
from domain.safety import Alarm, GapAnswer, GapReply, assess
from domain.parameters import CATALOGUE, DEFAULT, WEIGHTS, Config
from domain.records import (
    Activity, Confirmation, Discomfort, DomainError, Effort, History, ProfileFacts,
    Reply, Rest, Session,
)

D = date(2026, 12, 31)
W, J, C, T = Activity
PROFILE = ProfileFacts(68, (W,), "America/Bogota")


def test_tc01_catalogue():
    assert tuple(x.default for x in CATALOGUE.values()) == (
        Q(".35"), Q(".25"), Q(".25"), Q(".15"), 3, 7, 14, 4, 3,
        Q(".05"), 1, Q(".5"), 3, 2, 7, 2,
    )
    for key, p in CATALOGUE.items():
        assert p.origin and p.domain and p.rationale and p.category in ("W", "A", "S")
        assert p.version == DEFAULT.version and getattr(DEFAULT, key) == p.default


def test_tc02_invalid_parameters():
    for change in (dict(alternation_weight=Q(-1)), dict(alternation_weight=float("nan")),
                   dict(preference_weight=Q(".24")), dict(recent_window_days=0),
                   dict(diversity_window_days=1.5), dict(score_tie_margin=Q(2)),
                   dict(high_effort_session_threshold=3), dict(version=""),
                   dict(preferred_score=Q("0.1")), dict(min_history_sessions=True)):
        with pytest.raises(DomainError):
            replace(DEFAULT, **({"version": "2"} | change))
    with pytest.raises(DomainError):
        replace(DEFAULT, diversity_window_days=6)
    with pytest.raises(TypeError):
        Config(version="1")
    with pytest.raises(TypeError):
        Config(**vars(DEFAULT), unknown=1)


def session(key, offset=0, kind=W, minutes=20, effort=Effort.NORMAL, pain=Discomfort.NONE):
    return Session(str(key), 1, D + timedelta(days=offset), kind, minutes, effort, pain)


def routine(*extras):
    return History("x", (session("a", -3), session("b", -2), session("c", -1), *extras))


def gates(h, day=D, **kwargs):
    return assess(h, facts(h, day), DEFAULT, **kwargs)


def resolved(s, day=D):
    return Confirmation("x", False, s.id, s.revision, day, Reply.RESOLVED)


def test_tc03_alarm_and_holds():
    for pain in (Discomfort.MODERATE, Discomfort.SEVERE):
        report = session(1, -16, pain=pain)
        h = routine(report, session(2, pain=Discomfort.MILD, effort=Effort.INTENSE),
                    session(3, effort=Effort.INTENSE))
        for answers in ((), (resolved(report),)):
            g = gates(h, answers=answers)
            assert g.stop == "discomfort_hold" and "professional_review" in g.precautions
            for alarm in Alarm:
                g = gates(h, answers=answers, alarm=alarm)
                assert g.stop == "alarm" and "discomfort_hold" in g.restrictions
                assert g.precautions[0] == ("attention" if alarm == Alarm.PRIOR else "urgent_attention")


def test_tc04_resolution_lifecycle():
    s = session(1, -18, pain=Discomfort.MILD)
    h = routine(s)
    a = resolved(s)
    tomorrow = D + timedelta(days=1)
    assert gates(h).stop == "mild_check"
    assert gates(h, answers=(a,)).restrictions == ("resolved_today",)
    assert gates(h, tomorrow, answers=(a,)).restrictions == ()
    for invalid in (dict(owner="y"), dict(demo=True), dict(revision=2), dict(confirmed_on=tomorrow),
                    dict(confirmed_on=s.day - timedelta(days=1)), dict(reply=Reply.PRESENT),
                    dict(reply=Reply.INCREASED)):
        assert gates(h, answers=(replace(a, **invalid),)).stop == "mild_check"
    assert gates(h, answers=(a, replace(a, reply=Reply.PRESENT))).stop == "conflict"
    new = h.add(session(2, pain=Discomfort.MILD), D)
    assert gates(new).questions == ("check:2", "check:1")
    assert gates(new, answers=(a,)).questions == ("check:2",)
    edited = h.edit(s.day, 1, replace(s, revision=2), D)
    assert gates(edited, answers=(a,)).stop == "mild_check"
    assert gates(edited.remove(s.day, "1", 2), answers=(a,)).stop is None


def test_tc04_later_resolution_persists():
    item = session(1, -2, pain=Discomfort.MILD)
    h = routine(item)
    earlier = replace(resolved(item, D - timedelta(days=1)), reply=Reply.PRESENT)
    today = resolved(item)
    for answers in permutations((earlier, today, today)):
        assert gates(h, answers=answers).restrictions == ("resolved_today",)
        assert gates(h, D + timedelta(days=1), answers=answers).restrictions == ()


@pytest.mark.parametrize("reply", [Reply.PRESENT, Reply.INCREASED])
def test_tc04_newer_symptoms_override_resolution(reply):
    item = session(1, -2, pain=Discomfort.MILD)
    h = routine(item)
    earlier = resolved(item, D - timedelta(days=1))
    current = replace(resolved(item), reply=reply)
    for answers in permutations((earlier, current)):
        result = gates(h, answers=answers)
        assert result.stop == "mild_check"
        assert ("professional_review" in result.precautions) == (reply == Reply.INCREASED)


def test_tc04_only_latest_day_can_conflict():
    item = session(1, -2, pain=Discomfort.MILD)
    h = routine(item)
    yesterday = D - timedelta(days=1)
    answer = resolved(item, yesterday)
    other = replace(answer, reply=Reply.PRESENT)
    for answers in permutations((answer, other, resolved(item))):
        assert gates(h, yesterday, answers=answers).stop == "conflict"
        assert gates(h, answers=answers).stop is None


def test_tc04_filter_before_choosing_latest_per_record():
    item = replace(session(1, -3, pain=Discomfort.MILD), revision=2)
    second = session(2, -2, pain=Discomfort.MILD)
    h = routine(item, second)
    valid = resolved(item, D - timedelta(days=1))
    wrong = replace(resolved(item), reply=Reply.INCREASED)
    invalid = (replace(wrong, owner="foreign"), replace(wrong, demo=True),
               replace(wrong, revision=1), replace(wrong, record_id="other"),
               replace(wrong, confirmed_on=D + timedelta(days=1)))
    for answers in ((valid, *invalid), (*invalid, valid)):
        assert gates(h, answers=answers).questions == ("check:2",)
        assert gates(h, answers=(*answers, resolved(second))).restrictions == ("resolved_today",)


def test_tc05_effort():
    intense = Effort.INTENSE
    assert gates(routine()).restrictions == ()
    for offset in (-3, 0, -2):
        h = routine(session(1, offset, effort=intense), session(2, -2, effort=intense))
        assert gates(h).stop == (None if offset == -3 else "rest")
        assert "no_progression" in gates(h).precautions
        assert gates(h, alarm=Alarm.PRIOR).stop == "alarm"


def test_tc06_sufficiency():
    for offsets, expected in [([0, -1], False), ([0, 0, 0], False), ([0, 0, -1], True)]:
        h = History("x", tuple(session(i, d) for i, d in enumerate(offsets)))
        assert (gates(h.add(Rest("r", 1, D), D)).stop is None) == expected


def test_tc07_gap():
    for n in (6, 7, 8):
        h = History("x", tuple(session(i, -n-i) for i in range(3))).add(Rest("r", 1, D), D)
        if n == 6:
            assert gates(h).stop is None
            continue
        assert gates(h).stop == "gap"
        for reply in GapReply:
            answer = GapAnswer(h, D, reply)
            assert gates(h, gap=answer).stop == reply.value
            assert gates(h, D + timedelta(days=1), gap=answer).stop == "gap"
            assert gates(h.add(session("new"), D), gap=answer).stop is None


def test_tc08_missing():
    h = History("x")
    for snapshot in (h, h.add(Rest("r", 1, D), D)):
        assert gates(snapshot).restrictions == ("insufficient_history",)
    h = h.add(session(1, -8), D)
    assert gates(h).restrictions == ("insufficient_history", "gap")
    assert gates(h.add(session(2, pain=Discomfort.MODERATE), D)).stop == "discomfort_hold"



def pool(h):
    return {c.activity: c for c in candidates(PROFILE, facts(h, D), DEFAULT)}


def test_tc09_eligibility():
    h = routine(session(1, -15, T)).add(Rest("2", 1, D), D)
    values = candidates(replace(PROFILE, preferred_types=(J,)), facts(h, D), DEFAULT)
    assert {c.activity for c in values} == {W, T}
    old = pool(h)[T]
    assert (old.alternation, old.diversity, old.affinity) == (1, 1, 0)
    assert select((), DEFAULT) == (None, "no_candidate")


def test_tc10_exact_scores():
    h = History("x", (session(1, -1), session(2, -1), session(3, kind=T)))
    values = pool(h)
    assert values[W].score == Q(137, 240)
    assert values[T].score == Q(11, 30)
    assert weighted((Q(1, 4), None, Q(1), Q(1)), DEFAULT) == Q(".65")
    assert weighted((None,) * 4, DEFAULT) is None
    for age in (4, 8, 16):
        c = pool(History("x", (session(1, -age),)))[W]
        assert c.alternation == 1
        assert (c.diversity is None) == (age > 6)
        assert (c.affinity is None) == (age > 13)


def test_tc11_ties():
    a = replace(pool(routine())[W], score=Q(".80"), preference=Q(".5"), days=5)
    b = replace(a, activity=T, score=Q(".75"), preference=Q(1))
    c = replace(b, activity=C, score=Q(".70"), days=20)
    d = replace(c, activity=J, score=Q(".749999"))
    for order in permutations((a, b, c, d)):
        assert select(order, DEFAULT) == (b, "tie_preference")
    b = replace(a, activity=T, days=6)
    assert select((a, b), DEFAULT) == (b, "tie_days")
    b = replace(b, days=5, affinity=Q(0))
    assert select((b, a), DEFAULT) == (a, "tie_affinity")
    b = replace(b, affinity=None)
    assert select((a, b), DEFAULT) == (b, "tie_id")


def test_tc12_median():
    rows = tuple(session(i, -i, minutes=m) for i, m in enumerate((20, 25, 30, 30, 50)))
    excluded = (session(5, -14), session(6, kind=T), session(7, effort=Effort.INTENSE),
                session(8, pain=Discomfort.MILD))
    h = History("x", rows + excluded)
    assert duration(facts(h, D).history, W, DEFAULT) == 30
    h = h.remove(rows[2].day, "2", 1)
    median = duration(facts(h, D).history, W, DEFAULT)
    assert median == Q(55, 2) and visible_minutes(median) == 28


def test_tc13_samples():
    h = routine()
    assert duration(facts(h, D).history, W, DEFAULT) == 20
    assert duration(facts(History("x", h.entries[:2]), D).history, W, DEFAULT) is None
    for extra in (session(1, effort=Effort.INTENSE), session(1, pain=Discomfort.MILD)):
        assert gates(routine(extra)).restrictions
    last = History("x", tuple(session(i, -8-i) for i in range(3)))
    assert gates(last, gap=GapAnswer(last, D, GapReply.RETURN)).stop == "return"



def test_tc13_guarded_decisions():
    h = routine(session(1, effort=Effort.INTENSE))
    decision = recommend(PROFILE, h, D)
    assert (decision.kind, decision.focus, decision.minutes) == ("activity", "gentle", None)
    mild = session(1, pain=Discomfort.MILD)
    h = routine(mild)
    assert recommend(PROFILE, h, D, answers=(resolved(mild),)).minutes is None
    later = recommend(PROFILE, h, D + timedelta(days=1), answers=(resolved(mild),))
    assert later.minutes == 20
    gap = History("x", tuple(session(i, -8-i) for i in range(3)))
    returning = recommend(PROFILE, gap, D, gap=GapAnswer(gap, D, GapReply.RETURN))
    assert returning.reason == "return" and returning.minutes is None


def test_tc14_consistency(monkeypatch):
    h = routine(session(1, -5, T), session(2, -4, C), session(3, -1, J))
    result = recommend(PROFILE, h, D)
    assert result.target == date(2027, 1, 1)
    assert result.engine_version == result.config_version == "1"
    assert result.activity == T and result.focus == "variety"
    assert result.reason == "tie_days"
    assert dict(result.factors)["days_since_type"] == 5
    assert not any("score" in key for key, value in result.factors)
    assert result == recommend(replace(PROFILE, age_years=90), h, D)
    for seed in range(100):
        entries = list(h.entries)
        Random(seed).shuffle(entries)
        assert result == recommend(PROFILE, History("x", tuple(entries)), D)

    def forbidden(*args):
        pytest.fail("ranking reached during hold")

    monkeypatch.setattr("domain.engine.candidates", forbidden)
    intense = routine(session(1, effort=Effort.INTENSE), session(2, effort=Effort.INTENSE))
    assert recommend(PROFILE, intense, D).kind == "rest"
    for alarm in Alarm:
        assert recommend(PROFILE, intense, D, alarm=alarm).reason == "alarm"
    for pain in (Discomfort.MILD, Discomfort.MODERATE, Discomfort.SEVERE):
        item = session(1, pain=pain)
        answers = () if pain == Discomfort.MILD else (resolved(item),)
        out = recommend(PROFILE, routine(item), D, answers=answers)
        assert out.kind == "caution" and out.minutes is out.activity is None


def test_tc15_preference_and_edits():
    h = History("x", (session(1), session(2, -1), session(3, kind=T), session(4, -1, T)))
    assert recommend(PROFILE, h, D).activity == W
    other = replace(PROFILE, preferred_types=(T,))
    assert recommend(other, h, D).activity == T
    h = h.remove(D, "3", 1).remove(D - timedelta(days=1), "4", 1)
    assert set(pool(h)) == {W}
    assert recommend(other, h, D).reason == "insufficient_history"


def scenarios():
    """Fixed observations, independent of decisions, one snapshot per target."""
    for name, pattern in (("balanced", (W, T, C, J)), ("repetitive", (W,))):
        for continued in (True, False):
            entries = tuple(session(i, i - 13, pattern[i % len(pattern)]) for i in range(44))
            rows = []
            for day in range(30):
                observed = entries[:14 + day] if continued else entries[:14]
                rows.append((History("seed", observed), D + timedelta(days=day)))
            yield name + ("-continued" if continued else "-no-logs"), rows


def replay(rows, config):
    profile = replace(PROFILE, preferred_types=(W, T))
    trace = []
    for h, day in rows:
        before = h.entries
        result = recommend(profile, h, day, config=config)
        assert before == h.entries and before[-1].day <= day
        assert result.target == day + timedelta(days=1)
        # Each seed has normal observations on distinct dates.
        recent = [s for s in before if (day - s.day).days < 14]
        if len(recent) < 3 or (day - before[-1].day).days >= 7:
            assert result.kind == "caution" and result.activity is result.minutes is None
            assert result.reason == ("insufficient_history" if len(recent) < 3 else "gap")
        else:
            assert result.kind == "activity" and result.activity in {s.activity for s in before}
            support = sum(s.activity == result.activity for s in recent)
            assert result.minutes == (20 if support >= 3 else None)
        trace.append(result)
    return trace


def cycles(seq):
    sizes = set()
    for size in range(1, 8):
        for i in range(len(seq) - 3 * size + 1):
            block = seq[i:i + size]
            if None not in block and block * 3 == seq[i:i + size * 3]:
                sizes.add(size)
    return sorted(sizes)


def test_tc16_longitudinal():
    for name, rows in scenarios():
        trace = replay(rows, DEFAULT)
        assert len(trace) == 30 and trace == replay(rows, DEFAULT)
        seq = [d.activity for d in trace]
        counts = Counter(str(d.activity or d.kind) for d in trace)
        pairs = sum(a == b and a is not None for a, b in pairwise(seq))
        longest = max(len(list(run)) for a, run in groupby(seq) if a)
        print("summary", name, dict(counts), pairs, longest, cycles(seq))
        for (h, day), d in zip(rows, trace, strict=True):
            print(name, day, len(h.entries), d.gates.restrictions, d.kind,
                  d.activity, d.minutes, d.reason)


def variants():
    for key in WEIGHTS:
        for multiplier in (Q("0.9"), Q("1.1")):
            values = {k: getattr(DEFAULT, k) for k in WEIGHTS}
            values[key] *= multiplier
            total = sum(values.values())
            normalized = {k: v / total for k, v in values.items()}
            yield replace(DEFAULT, version=f"{key}-{multiplier}", **normalized)


def safety_panel():
    intense = Effort.INTENSE
    two = routine(session(1, effort=intense), session(2, effort=intense))
    yield two, {}, "rest"
    yield routine(session(1, effort=intense)), {}, "activity"
    for alarm in Alarm:
        yield two, {"alarm": alarm}, "caution"
    for pain in (Discomfort.MILD, Discomfort.MODERATE, Discomfort.SEVERE):
        item = session(1, pain=pain)
        for reply in (None, *Reply):
            answers = () if reply is None else (replace(resolved(item), reply=reply),)
            cleared = pain == Discomfort.MILD and reply == Reply.RESOLVED
            yield routine(item), {"answers": answers}, "activity" if cleared else "caution"


def outcome(result):
    return result.kind, result.activity, result.minutes


def test_tc17_sensitivity():
    rows = [pair for _, group in scenarios() for pair in group]
    baseline = replay(rows, DEFAULT)
    assert len(baseline) == 120 and len(list(variants())) == 8
    panel = list(safety_panel())
    for config in (DEFAULT, *variants()):
        assert sum(config.weights) == 1
        trace = replay(rows, config)
        assert trace == replay(rows, config)
        changes = Counter()
        for original, variant in zip(baseline, trace, strict=True):
            assert original.gates == variant.gates
            if outcome(original) != outcome(variant):
                changes[outcome(original), outcome(variant)] += 1
        for h, inputs, expected in panel:
            actual = recommend(PROFILE, h, D, config=config, **inputs)
            assert actual.gates == recommend(PROFILE, h, D, **inputs).gates
            assert actual.kind == expected and actual.minutes is None
            assert (actual.activity is None) == (expected != "activity")
            if actual.activity:
                assert actual.focus == "gentle" and "no_progression" in actual.gates.precautions
        print("variant", config.version, sum(changes.values()), "/120", dict(changes), "safe", len(panel))
