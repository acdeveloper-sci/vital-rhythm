"""Rebuild each anonymous request from an immutable fictional fixture."""
from datetime import date
import json
from pathlib import Path
from typing import Annotated, Literal

from pydantic import ConfigDict, Field, field_validator, model_validator

from activities import fields, make_row
from domain.demo import materialize
from domain.records import Session, local_day, parse_day
from errors import Failure, invalid
from guidance import confirm, episode, project
from guidance_models import CheckIn, Dashboard, DiscomfortCheck
from wire import DayString, DemoId, Entry, Model, ProfileInput, Revision, Timezone

Scenario = Literal["DEMO-01", "DEMO-02", "DEMO-03"]


class DemoAdd(Model):
    op: Literal["add"]
    entry: Entry


class Locator(Model):
    activity_id: DemoId
    original_date: DayString
    revision: Revision


class DemoEdit(Locator):
    op: Literal["edit"]
    entry: Entry


class DemoRemove(Locator):
    op: Literal["delete"]


class DemoAnswer(Model):
    op: Literal["answer"]
    answer: CheckIn


class DemoRequest(Model):
    model_config = ConfigDict(json_schema_extra={
        "if": {"properties": {"operations": {"minItems": 1}}},
        "then": {"required": ["reference_date"]},
    })
    scenario: Scenario
    version: Literal[1]
    timezone: Timezone
    reference_date: DayString = None
    operations: Annotated[list[DemoAdd | DemoEdit | DemoRemove | DemoAnswer],
                          Field(min_length=0, max_length=32)]

    @field_validator("version", mode="before")
    @classmethod
    def integer(cls, value):
        if type(value) is not int:
            raise ValueError("integer")
        return value

    @model_validator(mode="after")
    def anchored(self):
        if self.operations and not self.reference_date:
            raise ValueError("missing anchor")
        return self


class DemoResult(Model):
    scenario: Scenario
    version: Literal[1]
    fictional: Literal[True]
    profile: ProfileInput
    dashboard: Dashboard


def baseline(entry, owner, day):
    data = dict(activity_date=entry.day.isoformat(), activity_type="rest")
    if isinstance(entry, Session):
        data.update(activity_type=entry.activity.value, duration_minutes=entry.minutes,
                    effort=entry.effort.value, discomfort=entry.discomfort.value)
    return make_row(owner, data, entry.id, day, day.isoformat())


def find(rows, locator):
    row = rows.get(locator.activity_id)
    if (not row or row["revision"] != locator.revision
            or row["activity_date"] != locator.original_date):
        raise Failure("invalid_replay")
    return row


def apply(user, rows, day, index, action):
    if isinstance(action, DemoAnswer):
        answer = action.answer
        if answer.reference_date != day.isoformat():
            raise Failure("invalid_replay")
        try:
            if isinstance(answer, DiscomfortCheck):
                row = find(rows, answer)
                rows[answer.activity_id] = confirm(row, answer, day)
            else:
                episode(user, answer, day, rows.values(), demo=True)
        except Failure as exc:
            if exc.code in ("alarm_not_active", "answer_conflict"):
                raise Failure("invalid_replay") from None
            raise
        return

    user.pop("gap", None)
    old = None if isinstance(action, DemoAdd) else find(rows, action)
    if isinstance(action, DemoRemove):
        del rows[action.activity_id]
        return
    identifier = action.activity_id if old else f"new-{index}"
    if not 0 <= (day - parse_day(action.entry.activity_date)).days <= 13:
        raise invalid(f"/operations/{index - 1}/entry/activity_date", "out_of_range")
    rows[identifier] = make_row(user["user_id"], fields(action.entry), identifier, day,
                                day.isoformat(), old)


def replay(data, instant, factory):
    today = local_day(instant, data.timezone)
    day = parse_day(data.reference_date) if data.reference_date else today
    if not date(1, 1, 14) <= day <= today or day == date.max:
        raise invalid("/reference_date", "out_of_range")
    templates = json.loads(Path(__file__).with_name("domain").joinpath("scenarios.v1.json").read_bytes())
    template = next(t for t in templates if t["scenario"] == data.scenario)
    owner = "demo-" + factory().hex
    demo = materialize(template, day, owner, data.timezone)
    profile = ProfileInput(display_name=demo.alias, age=demo.profile.age_years,
                           preferred_activities=[a.value for a in demo.profile.preferred_types],
                           timezone=data.timezone)
    user = profile.data() | dict(user_id=owner, state_version=len(data.operations),
                                 updated_at=day.isoformat())
    rows = {entry.id: baseline(entry, owner, day) for entry in demo.current.entries}
    for index, action in enumerate(data.operations, 1):
        apply(user, rows, day, index, action)
    return DemoResult(scenario=data.scenario, version=1, fictional=True, profile=profile,
                      dashboard=project(user, rows.values(), day, demo=True))
