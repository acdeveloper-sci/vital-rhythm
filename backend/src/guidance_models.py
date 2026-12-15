"""Wire-only types for check-ins and deterministic recommendations."""
from decimal import Decimal, ROUND_HALF_UP
from typing import Annotated, Literal

from pydantic import ConfigDict, Field, field_validator, model_validator

from wire import Confirmation, DayString, DemoId, Model, PersonalId, Physical, Record, Reply
from wire import Revision, Timezone, Version


class DiscomfortCheck(Model):
    kind: Literal["discomfort"]
    reference_date: DayString
    activity_id: PersonalId | DemoId
    original_date: DayString
    revision: Revision
    reply: Reply
    replace_today: bool


class GapCheck(Model):
    kind: Literal["gap"]
    reference_date: DayString
    reply: Literal["return", "missing_logs"]


class AlarmCheck(Model):
    kind: Literal["alarm"]
    reference_date: DayString
    signal: Literal["prior", "current", "severe"]


class AlarmClosure(Model):
    kind: Literal["alarm_closure"]
    reference_date: DayString
    professional_guidance: Literal[True]
    signal_absent: Literal[True]

    @field_validator("professional_guidance", "signal_absent", mode="before")
    @classmethod
    def affirmative(cls, value):
        if value is not True:
            raise ValueError("affirmation required")
        return value


CheckIn = DiscomfortCheck | GapCheck | AlarmCheck | AlarmClosure


class Acknowledgement(Model):
    state_version: Version
    reference_date: DayString
    outcome: Literal["saved", "alarm_closed"]


class Totals(Model):
    sessions: Version
    minutes: Version
    applicable: Version
    measured: Version
    km: Annotated[str, Field(min_length=1, max_length=32,
                             pattern=r"^(0|[1-9][0-9]*)([.][0-9]{1,3})?$")] = None


class ByType(Model):
    walk: Totals
    light_jog: Totals
    calisthenics: Totals
    tai_chi: Totals


class Day(Model):
    date: DayString
    state: Literal["active", "rest", "unknown"]
    sessions: Version
    rests: Version
    entries: Annotated[list[Record], Field(min_length=0)]


Days = Annotated[int, Field(ge=0, le=14)]


class Timeline(Model):
    days: Annotated[list[Day], Field(min_length=14, max_length=14)]
    total: Totals
    by_type: ByType
    active_days: Days
    rest_days: Days
    unknown_days: Days
    rest_entries: Version
    types: Annotated[list[Physical], Field(min_length=0, max_length=4,
                                           json_schema_extra={"uniqueItems": True})]
    trailing_run: Days
    longest_run: Days


class MildQuestion(Model):
    kind: Literal["discomfort"]
    activity_id: PersonalId | DemoId
    original_date: DayString
    revision: Revision
    text: Annotated[str, Field(min_length=1, max_length=200)]
    confirmation: Confirmation = None


class GapQuestion(Model):
    kind: Literal["gap"]
    text: Annotated[str, Field(min_length=1, max_length=200)]


class Precaution(Model):
    code: Literal["attention", "urgent_attention", "professional_review",
                  "review_conflicting_reports", "gradual_return", "update_logs", "no_progression"]
    text: Annotated[str, Field(min_length=1, max_length=240)]


class FactorBase(Model):
    sessions: Version
    active_days: Version
    recent_intense: Version
    days_since_activity: Version = None


class ActivityFactors(Model):
    sessions: Version
    active_days: Version
    recent_intense: Version
    days_since_activity: Version
    preferred: bool
    days_since_type: Version
    weekly_type_sessions: Version
    weekly_sessions: Version
    history_type_sessions: Version
    duration_samples: Version


Restriction = Literal["alarm", "discomfort_hold", "conflict", "mild_check",
                      "insufficient_history", "gap", "return", "missing_logs",
                      "rest", "recent_intense", "resolved_today"]
Text = Annotated[str, Field(min_length=1, max_length=512)]


class Guidance(Model):
    reference_date: DayString
    target_date: DayString
    engine_version: Annotated[str, Field(min_length=1, max_length=32)]
    config_version: Annotated[str, Field(min_length=1, max_length=32)]
    explanation: Text
    questions: Annotated[list[MildQuestion | GapQuestion], Field(min_length=0)]
    precautions: Annotated[list[Precaution], Field(min_length=0)]
    restrictions: Annotated[list[Restriction], Field(min_length=0)]


class ActivityDecision(Guidance):
    model_config = ConfigDict(json_schema_extra={
        "dependentRequired": {"historical_minutes": ["minutes"], "minutes": ["historical_minutes"]},
        "if": {"properties": {"restrictions": {"minItems": 1}}},
        "then": {"not": {"required": ["minutes"]}},
    })
    kind: Literal["activity"]
    focus: Literal["gentle", "habitual", "variety"]
    reason: Literal["weighted_selection", "tie_days", "tie_preference", "tie_affinity", "tie_id"]
    restrictions: Annotated[list[Literal[Restriction, "post_closure_today"]], Field(min_length=0)]
    activity: Physical
    factors: ActivityFactors
    historical_minutes: Annotated[str, Field(min_length=1, max_length=8,
                                              pattern=r"^[1-9][0-9]{0,5}([.]5)?$")] = None
    minutes: Annotated[int, Field(ge=1, le=999999)] = None

    @model_validator(mode="after")
    def paired(self):
        if (self.minutes is None) != (self.historical_minutes is None):
            raise ValueError("unpaired minutes")
        if self.minutes is not None:
            visible = Decimal(self.historical_minutes).quantize(Decimal(1), rounding=ROUND_HALF_UP)
            if self.restrictions or visible != self.minutes:
                raise ValueError("invalid minutes")
        return self


class RestDecision(Guidance):
    kind: Literal["rest"]
    focus: Literal["recovery"]
    reason: Literal["rest"]
    factors: FactorBase


class CautionDecision(Guidance):
    kind: Literal["caution"]
    focus: Literal["gentle", "recovery"]
    reason: Literal["alarm", "discomfort_hold", "conflict", "mild_check",
                    "insufficient_history", "gap", "return", "missing_logs", "no_candidate"]
    factors: FactorBase


class Dashboard(Model):
    model_config = ConfigDict(json_schema_extra={
        "if": {"properties": {"alarm_state": {"const": "inactive"}}},
        "then": {"not": {"required": ["alarm_notice"]}}, "else": {"required": ["alarm_notice"]},
    })
    state_version: Version
    reference_date: DayString
    timezone: Timezone
    timeline: Timeline
    recommendation: ActivityDecision | RestDecision | CautionDecision
    alarm_state: Literal["inactive", "active", "closed_today"]
    alarm_notice: Text = None

    @model_validator(mode="after")
    def alarm(self):
        if (self.alarm_state == "inactive") != (self.alarm_notice is None):
            raise ValueError("inconsistent notice")
        return self
