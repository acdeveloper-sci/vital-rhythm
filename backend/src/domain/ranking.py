"""Internal exact scores. Only facts and decision reasons leave the engine."""

from dataclasses import dataclass
from fractions import Fraction as Q

from .analytics import HistoryFacts, Window
from .parameters import Config
from .records import Activity, ProfileFacts


@dataclass(frozen=True)
class Candidate:
    activity: Activity
    days: int
    alternation: Q
    diversity: Q | None
    preference: Q
    affinity: Q | None
    score: Q


def weighted(terms: tuple[Q | None, ...], config: Config) -> Q | None:
    active = [(v, w) for v, w in zip(terms, config.weights, strict=True) if v is not None]
    denominator = sum(w for _, w in active)
    return sum(v * w for v, w in active) / denominator if denominator else None


def candidates(profile: ProfileFacts, f: HistoryFacts, config: Config) -> tuple[Candidate, ...]:
    total = len(f.diversity.sessions)
    peak = max(f.history.count(a) for a in Activity)
    result = []
    for activity, last in f.last_by_type:
        days = (f.reference - last).days
        a = min(Q(days, config.alternation_saturation_days), Q(1))
        d = 1 - Q(f.diversity.count(activity), total) if total else None
        p = (config.preferred_score if activity in profile.preferred_types
             else config.nonpreferred_known_score)
        h = Q(f.history.count(activity), peak) if peak else None
        score = weighted((a, d, p, h), config)
        if score is not None:
            result.append(Candidate(activity, days, a, d, p, h, score))
    return tuple(result)


def select(pool: tuple[Candidate, ...], config: Config) -> tuple[Candidate | None, str]:
    if not pool:
        return None, "no_candidate"
    best = max(c.score for c in pool)
    tied = [c for c in pool if best - c.score <= config.score_tie_margin]
    if len(tied) == 1:
        return tied[0], "weighted_selection"
    for key in ("preference", "days", "affinity"):
        values = [getattr(c, key) for c in tied]
        if None in values:
            continue
        highest = max(values)
        tied = [c for c in tied if getattr(c, key) == highest]
        if len(tied) == 1:
            return tied[0], "tie_" + key
    return min(tied, key=lambda c: c.activity.value), "tie_id"


def duration(window: Window, activity: Activity, config: Config) -> Q | None:
    values = sorted(window.durations(activity))
    n = len(values)
    if n < config.min_duration_sessions:
        return None
    return Q(values[(n - 1) // 2] + values[n // 2], 2)


def visible_minutes(value: Q | None) -> int | None:
    return int(value + Q(1, 2)) if value is not None else None
