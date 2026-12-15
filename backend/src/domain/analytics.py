"""As-of projections over complete single-context histories."""

from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal
from itertools import groupby

from .records import Activity, Discomfort, Effort, History, Rest, Session, require


@dataclass(frozen=True)
class Day:
    day: date
    entries: tuple[Rest | Session, ...]

    @property
    def sessions(self) -> int:
        return sum(isinstance(e, Session) for e in self.entries)

    @property
    def rests(self) -> int:
        return len(self.entries) - self.sessions

    @property
    def state(self) -> str:
        if self.sessions:
            return "active"
        return "rest" if self.rests else "unknown"


@dataclass(frozen=True)
class Totals:
    sessions: int
    minutes: int
    applicable: int
    measured: int
    km: Decimal | None


def totals(rows: tuple[Session, ...]) -> Totals:
    distances = [s.km for s in rows if isinstance(s.km, Decimal)]
    return Totals(
        len(rows), sum(s.minutes for s in rows),
        sum(s.activity in (Activity.WALK, Activity.LIGHT_JOG) for s in rows),
        len(distances), sum(distances, Decimal(0)) if distances else None,
    )


@dataclass(frozen=True)
class Timeline:
    days: tuple[Day, ...]
    total: Totals
    by_type: tuple[tuple[Activity, Totals], ...]

    @property
    def types(self) -> frozenset[Activity]:
        return frozenset(a for a, t in self.by_type if t.sessions)

    @property
    def rest_entries(self) -> int:
        return sum(d.rests for d in self.days)

    def count(self, state: str) -> int:
        return sum(d.state == state for d in self.days)


def summarize(history: History, reference: date) -> Timeline:
    first = reference - timedelta(days=13)
    rows = tuple(e for e in history.through(reference) if e.day >= first)
    buckets = {d: tuple(group) for d, group in groupby(rows, key=lambda e: e.day)}
    days = tuple(first + timedelta(days=i) for i in range(14))
    physical = tuple(e for e in rows if isinstance(e, Session))
    return Timeline(
        tuple(Day(d, buckets.get(d, ())) for d in days), totals(physical),
        tuple((a, totals(tuple(s for s in physical if s.activity == a))) for a in Activity),
    )


def continuity(timeline: Timeline) -> tuple[int, int]:
    """Trailing and longest observed active runs, without any reward signal."""
    run = longest = 0
    for day in timeline.days:
        run = run + 1 if day.sessions else 0
        longest = max(longest, run)
    return run, longest


@dataclass(frozen=True)
class Window:
    sessions: tuple[Session, ...]

    @property
    def dates(self) -> frozenset[date]:
        return frozenset(s.day for s in self.sessions)

    def count(self, activity: Activity) -> int:
        return sum(s.activity == activity for s in self.sessions)

    def durations(self, activity: Activity) -> tuple[int, ...]:
        return tuple(s.minutes for s in self.sessions if s.activity == activity
                     and s.effort != Effort.INTENSE and s.discomfort == Discomfort.NONE)


@dataclass(frozen=True)
class HistoryFacts:
    reference: date
    recent: Window
    diversity: Window
    history: Window
    last_entries: tuple[Rest | Session, ...]
    last_by_type: tuple[tuple[Activity, date], ...]
    reports: tuple[Session, ...]

    @property
    def last_active(self) -> date | None:
        return max((day for _, day in self.last_by_type), default=None)

    @property
    def intense(self) -> int:
        return sum(s.effort == Effort.INTENSE for s in self.recent.sessions)


def facts(snapshot: History, reference: date, recent: int = 3,
          diversity: int = 7, history: int = 14) -> HistoryFacts:
    entries = snapshot.through(reference)
    sessions = tuple(e for e in entries if isinstance(e, Session))
    last = {s.activity: s.day for s in sessions}

    def window(days: int) -> Window:
        require(type(days) is int and days > 0, "window")
        return Window(tuple(s for s in sessions if (reference - s.day).days < days))

    return HistoryFacts(
        reference, window(recent), window(diversity), window(history),
        tuple(e for e in entries if e.day == entries[-1].day),
        tuple(sorted(last.items())),
        tuple(s for s in sessions if s.discomfort != Discomfort.NONE),
    )
