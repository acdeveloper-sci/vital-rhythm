"""Expand trusted synthetic templates passed by the caller, without file access."""

from dataclasses import dataclass, replace
from datetime import date, timedelta

from .records import (
    Activity, Confirmation, Discomfort, DomainError, Effort, History, ProfileFacts,
    Rest, Session, identifier, require,
)


@dataclass(frozen=True)
class Demo:
    scenario: str
    alias: str
    reference: date
    profile: ProfileFacts
    baseline: History
    current: History
    answers: tuple[Confirmation, ...] = ()

    def __post_init__(self):
        require(self.baseline.demo and self.current.demo
                and self.current.owner == self.baseline.owner, "context")
        require(type(self.answers) is tuple and all(
            a.demo and a.owner == self.current.owner for a in self.answers
        ), "answers")

    def reset(self) -> "Demo":
        return replace(self, current=replace(self.baseline), answers=())


def _entry(row: dict, key: str, reference: date) -> Rest | Session:
    base = {"id", "offset", "activity"}
    require(type(row) is dict and base <= row.keys() and row["id"] == key, "row")
    offset = row["offset"]
    require(type(offset) is int and -13 <= offset <= 0, "offset")
    day = reference + timedelta(days=offset)
    if row["activity"] == "rest":
        require(row.keys() == base, "rest")
        return Rest(key, 1, day)
    require(row.keys() == base | {"minutes", "effort", "discomfort"}, "session")
    return Session(key, 1, day, Activity(row["activity"]), row["minutes"],
                   Effort(row["effort"]), Discomfort(row["discomfort"]))


def materialize(template: dict, reference: date, instance: str, timezone: str) -> Demo:
    fields = {"scenario", "version", "fictional", "alias", "age", "preferences", "rows"}
    require(type(template) is dict and template.keys() == fields, "template")
    require(type(reference) is date, "reference")
    key = template["scenario"]
    require(key in ("DEMO-01", "DEMO-02", "DEMO-03"), "scenario")
    require(type(template["version"]) is int and template["version"] == 1, "version")
    require(template["fictional"] is True, "fictional")
    identifier(template["alias"], "alias")
    require(type(template["preferences"]) is list, "preferences")
    require(type(template["rows"]) is list and bool(template["rows"]), "rows")
    try:
        prefs = tuple(Activity(a) for a in template["preferences"])
        entries = tuple(_entry(row, f"{key}-{i:02}", reference)
                        for i, row in enumerate(template["rows"], 1))
    except DomainError:
        raise
    except (TypeError, ValueError):
        raise DomainError("template") from None
    profile = ProfileFacts(template["age"], prefs, timezone)
    original = History(instance, entries, demo=True)
    return Demo(key, template["alias"], reference, profile, original, replace(original))
