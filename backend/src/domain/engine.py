"""Single public decision path for personal and fictional snapshots."""

from dataclasses import dataclass
from datetime import date, timedelta
from fractions import Fraction

from .analytics import facts
from .parameters import DEFAULT, ENGINE_VERSION, Config
from .ranking import candidates, duration, select, visible_minutes
from .records import Activity, Confirmation, History, ProfileFacts, require
from .safety import Alarm, GapAnswer, Gates, assess


@dataclass(frozen=True)
class Decision:
    reference: date
    target: date
    engine_version: str
    config_version: str
    kind: str
    focus: str
    reason: str
    factors: tuple[tuple[str, int | bool], ...]
    gates: Gates
    activity: Activity | None = None
    historical_minutes: Fraction | None = None

    @property
    def minutes(self) -> int | None:
        return visible_minutes(self.historical_minutes)


def recommend(profile: ProfileFacts, snapshot: History, reference: date, *,
              answers: tuple[Confirmation, ...] = (), alarm: Alarm | None = None,
              gap: GapAnswer | None = None, config: Config = DEFAULT) -> Decision:
    require(type(profile) is ProfileFacts, "profile")
    require(type(snapshot) is History, "snapshot")
    require(type(reference) is date and reference < date.max, "reference")
    require(type(config) is Config, "config")
    f = facts(snapshot, reference, config.recent_window_days,
              config.diversity_window_days, config.history_window_days)
    gates = assess(snapshot, f, config, answers, alarm, gap)
    context = (reference, reference + timedelta(days=1), ENGINE_VERSION, config.version)
    factors = (
        ("sessions", len(f.history.sessions)),
        ("active_days", len(f.history.dates)),
        ("recent_intense", f.intense),
    )
    if f.last_active:
        factors += (("days_since_activity", (reference - f.last_active).days),)

    if gates.stop:
        kind = "rest" if gates.stop == "rest" else "caution"
        gentle = gates.stop in ("insufficient_history", "return", "missing_logs", "gap")
        return Decision(*context, kind, "gentle" if gentle else "recovery",
                        gates.stop, factors, gates)

    winner, reason = select(candidates(profile, f, config), config)
    if winner is None:
        return Decision(*context, "caution", "gentle", reason, factors, gates)

    activity = winner.activity
    factors += (
        ("preferred", activity in profile.preferred_types),
        ("days_since_type", winner.days),
        ("weekly_type_sessions", f.diversity.count(activity)),
        ("weekly_sessions", len(f.diversity.sessions)),
        ("history_type_sessions", f.history.count(activity)),
        ("duration_samples", len(f.history.durations(activity))),
    )
    if gates.restrictions:
        focus, minutes = "gentle", None
    else:
        last = dict(f.last_by_type)[activity]
        focus = "habitual" if last == f.last_active else "variety"
        minutes = duration(f.history, activity, config)
    return Decision(*context, "activity", focus, reason, factors, gates, activity, minutes)
