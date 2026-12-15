"""Validated civil dates and immutable activity values."""

from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from enum import Enum, StrEnum
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


class DomainError(ValueError):
    def __init__(self, field: str, reason: str = "invalid"):
        self.field = field
        self.reason = reason
        super().__init__(f"{field}.{reason}")


def require(condition: bool, field: str, reason: str = "invalid") -> None:
    if not condition:
        raise DomainError(field, reason)


def identifier(value: str, field: str) -> None:
    require(type(value) is str and bool(value.strip()), field)


def zone(name: str) -> ZoneInfo:
    identifier(name, "timezone")
    try:
        return ZoneInfo(name)
    except (ValueError, ZoneInfoNotFoundError):
        raise DomainError("timezone") from None


def local_day(instant: datetime, timezone: str) -> date:
    require(isinstance(instant, datetime) and instant.utcoffset() is not None, "instant")
    return instant.astimezone(zone(timezone)).date()


def parse_day(value: str) -> date:
    require(type(value) is str, "date")
    try:
        day = date.fromisoformat(value)
    except ValueError:
        raise DomainError("date") from None
    require(day.isoformat() == value, "date")
    return day


class Activity(StrEnum):
    WALK = "walk"
    LIGHT_JOG = "light_jog"
    CALISTHENICS = "calisthenics"
    TAI_CHI = "tai_chi"


class Effort(StrEnum):
    GENTLE = "gentle"
    NORMAL = "normal"
    INTENSE = "intense"


class Discomfort(StrEnum):
    NONE = "none"
    MILD = "mild"
    MODERATE = "moderate"
    SEVERE = "severe"


@dataclass(frozen=True)
class ProfileFacts:
    age_years: int
    preferred_types: tuple[Activity, ...]
    timezone: str

    def __post_init__(self):
        require(type(self.age_years) is int and self.age_years > 0, "age_years")
        prefs = self.preferred_types
        require(type(prefs) is tuple and all(type(a) is Activity for a in prefs)
                and len(set(prefs)) == len(prefs), "preferred_types")
        zone(self.timezone)


@dataclass(frozen=True)
class Entry:
    id: str
    revision: int
    day: date

    def __post_init__(self):
        identifier(self.id, "id")
        require(type(self.revision) is int and self.revision > 0, "revision")
        require(type(self.day) is date, "date")

    def validate_write(self, today: date) -> None:
        require(type(today) is date and self.day <= today, "date", "future")


class Omitted(Enum):
    VALUE = 0


@dataclass(frozen=True)
class Rest(Entry):
    """A deliberate rest record has no physical fields."""


@dataclass(frozen=True)
class Session(Entry):
    activity: Activity
    minutes: int
    effort: Effort
    discomfort: Discomfort
    km: Decimal | Omitted = Omitted.VALUE

    def __post_init__(self):
        super().__post_init__()
        require(type(self.activity) is Activity, "activity")
        require(type(self.minutes) is int and self.minutes > 0, "minutes")
        require(type(self.effort) is Effort, "effort")
        require(type(self.discomfort) is Discomfort, "discomfort")
        if self.km is not Omitted.VALUE:
            require(self.activity in (Activity.WALK, Activity.LIGHT_JOG)
                    and type(self.km) is Decimal and self.km.is_finite() and self.km > 0, "km")


@dataclass(frozen=True)
class History:
    """A complete snapshot for one owner or one fictional instance."""

    owner: str
    entries: tuple[Rest | Session, ...] = ()
    demo: bool = False
    complete: bool = True

    def __post_init__(self):
        identifier(self.owner, "owner")
        require(type(self.demo) is bool and self.complete is True, "context")
        require(type(self.entries) is tuple
                and all(type(e) in (Rest, Session) for e in self.entries), "entries")
        require(len({e.id for e in self.entries}) == len(self.entries), "id", "duplicate")
        ordered = sorted(self.entries, key=lambda e: (e.day, e.id))
        object.__setattr__(self, "entries", tuple(ordered))

    def through(self, day: date) -> tuple[Rest | Session, ...]:
        require(type(day) is date, "date")
        return tuple(e for e in self.entries if e.day <= day)

    def get(self, day: date, record_id: str) -> Rest | Session:
        for e in self.entries:
            if (e.day, e.id) == (day, record_id):
                return e
        raise DomainError("entry", "missing")

    def add(self, entry: Rest | Session, today: date) -> "History":
        entry.validate_write(today)
        return History(self.owner, (*self.entries, entry), self.demo)

    def remove(self, day: date, record_id: str, revision: int) -> "History":
        current = self.get(day, record_id)
        require(type(revision) is int and current.revision == revision, "revision", "conflict")
        return History(self.owner, tuple(e for e in self.entries if e != current), self.demo)

    def edit(self, day: date, revision: int, new: Rest | Session, today: date) -> "History":
        remaining = self.remove(day, new.id, revision)
        require(new.revision > revision, "revision", "conflict")
        return remaining.add(new, today)


class Reply(StrEnum):
    RESOLVED = "resolved"
    PRESENT = "present"
    INCREASED = "increased"


@dataclass(frozen=True)
class Confirmation:
    owner: str
    demo: bool
    record_id: str
    revision: int
    confirmed_on: date
    reply: Reply

    def __post_init__(self):
        identifier(self.owner, "owner")
        identifier(self.record_id, "record_id")
        require(type(self.demo) is bool, "context")
        require(type(self.revision) is int and self.revision > 0, "revision")
        require(type(self.confirmed_on) is date, "confirmed_on")
        require(type(self.reply) is Reply, "reply")
