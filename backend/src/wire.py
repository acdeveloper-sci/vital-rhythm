"""Strict JSON boundary. Missing optional fields are omitted on output."""
from typing import Annotated, Literal
from unicodedata import category

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from domain.records import parse_day, zone

MAX = 9007199254740991
Version = Annotated[int, Field(ge=0, le=MAX)]
Revision = Annotated[int, Field(ge=1, le=MAX)]
DayString = Annotated[str, Field(pattern=r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
                                 json_schema_extra={"format": "date"}),
                      AfterValidator(lambda value: parse_day(value).isoformat())]
Timezone = Annotated[str, Field(min_length=1, max_length=64),
                     AfterValidator(lambda value: zone(value).key)]
Physical = Literal["walk", "light_jog", "calisthenics", "tai_chi"]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    def data(self):
        return self.model_dump(exclude_none=True)


class Health(Model):
    status: Literal["ok"]


class ProfileInput(Model):
    display_name: Annotated[str, Field(min_length=1, max_length=80)]
    age: Annotated[int, Field(ge=1, le=999)]
    preferred_activities: Annotated[list[Physical], Field(
        min_length=0, max_length=4, json_schema_extra={"uniqueItems": True})]
    timezone: Timezone

    @field_validator("display_name")
    @classmethod
    def name(cls, value):
        if not value.strip() or any(category(c) in ("Cc", "Cs") for c in value):
            raise ValueError("invalid name")
        return value.strip()

    @field_validator("preferred_activities")
    @classmethod
    def unique(cls, values):
        if len(set(values)) != len(values):
            raise ValueError("duplicate")
        return sorted(values)


class Profile(ProfileInput):
    state_version: Version
    reference_date: DayString


class Issue(Model):
    path: Annotated[str, Field(min_length=1, max_length=160)]
    code: Literal["required", "invalid", "unexpected", "out_of_range", "not_applicable"]


class Error(Model):
    code: Literal[
        "malformed_request", "unauthorized", "forbidden", "profile_missing",
        "activity_missing", "stale_state", "revision_conflict", "duplicate_key",
        "date_changed", "answer_conflict", "invalid_replay", "payload_too_large",
        "unsupported_media", "invalid_input", "rate_limited", "unavailable",
        "internal_error", "alarm_not_active", "demo_operation_limit",
    ]
    message: Annotated[str, Field(min_length=1, max_length=240)]
    fields: Annotated[list[Issue], Field(min_length=0, max_length=20)]
    request_id: Annotated[str, Field(min_length=1, max_length=100)]


PersonalId = Annotated[str, Field(pattern=r"^a[1-9][0-9]{0,15}-[0-9a-f]{32}$", max_length=50)]
DemoId = Annotated[str, Field(pattern=r"^(DEMO-0[123]-[0-9]{2}|new-([1-9]|[12][0-9]|3[0-2]))$",
                              max_length=10)]
Cursor = Annotated[str, Field(pattern=r"^[A-Za-z0-9_-]+$", min_length=1, max_length=512)]
Reply = Literal["resolved", "present", "increased"]


class Rest(Model):
    activity_date: DayString
    activity_type: Literal["rest"]


class Exercise(Model):
    activity_date: DayString
    duration_minutes: Annotated[int, Field(ge=1, le=999999)]
    effort: Literal["gentle", "normal", "intense"]
    discomfort: Literal["none", "mild", "moderate", "severe"]


class Travel(Exercise):
    activity_type: Literal["walk", "light_jog"]
    distance_km: Annotated[str, Field(min_length=1, max_length=10,
        pattern=r"^([1-9][0-9]{0,5}([.][0-9]{1,3})?|0[.]([1-9][0-9]{0,2}|0[1-9][0-9]?|00[1-9]))$") ] = None


class Stationary(Exercise):
    activity_type: Literal["calisthenics", "tai_chi"]


Entry = Rest | Travel | Stationary


class Confirmation(Model):
    confirmed_on: DayString
    reply: Reply


class Record(Model):
    activity_id: PersonalId | DemoId
    revision: Revision
    entry: Entry
    confirmation: Confirmation = None


class Page(Model):
    state_version: Version
    items: Annotated[list[Record], Field(min_length=0, max_length=100)]
    next_cursor: Cursor = None


class Removed(Model):
    state_version: Version
    activity_id: PersonalId


class Mutation(Removed):
    revision: Revision
    activity_date: DayString
