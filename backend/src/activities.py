"""Activity conversion, bounded pages and versioned mutations."""
from base64 import urlsafe_b64decode, urlsafe_b64encode
from decimal import Decimal
import json

from pydantic import TypeAdapter

from domain import records as domain
from errors import Failure, invalid
from personal import read
from wire import MAX, Entry, PersonalId, Revision

ENTRY = TypeAdapter(Entry)
PERSONAL = TypeAdapter(PersonalId)
REVISION = TypeAdapter(Revision)
META = {"user_id", "activity_key", "activity_id", "created_at", "updated_at",
        "revision", "confirmations"}


def decimal_text(value):
    return format(Decimal(value).normalize(), "f")


def fields(entry):
    data = entry.data()
    if "distance_km" in data:
        data["distance_km"] = decimal_text(data["distance_km"])
    return data


def entity(row):
    args = (row["activity_id"], row["revision"], domain.parse_day(row["activity_date"]))
    if row["activity_type"] == "rest":
        return domain.Rest(*args)
    km = {"km": Decimal(row["distance_km"])} if "distance_km" in row else {}
    return domain.Session(*args, domain.Activity(row["activity_type"]), row["duration_minutes"],
                          domain.Effort(row["effort"]), domain.Discomfort(row["discomfort"]), **km)


def entry_data(row):
    data = {k: v for k, v in row.items() if k not in META}
    if "distance_km" in data:
        if type(data["distance_km"]) not in (Decimal, int):
            raise ValueError
        data["distance_km"] = decimal_text(data["distance_km"])
    return ENTRY.validate_python(data).data()


def checked(row, owner):
    try:
        identifier = PERSONAL.validate_python(row["activity_id"])
        REVISION.validate_python(row["revision"], strict=True)
        if (row["user_id"] != owner or row["activity_key"] != row["activity_date"] + "#" + identifier
                or not row["created_at"] or not row["updated_at"]):
            raise ValueError
        entry_data(row)
        return row
    except (KeyError, ValueError, TypeError, ArithmeticError):
        raise Failure("unavailable") from None


def locate(store, owner, identifier, original, revision):
    key = original + "#" + identifier
    row = store.record(owner, key)
    if row is None:
        raise Failure("activity_missing")
    checked(row, owner)
    if row["revision"] != revision:
        raise Failure("revision_conflict")
    return row


def make_row(owner, data, identifier, today, stamp, old=None):
    if old and old["revision"] >= MAX:
        raise Failure("unavailable")
    row = data | dict(user_id=owner, activity_id=identifier,
                      activity_key=data["activity_date"] + "#" + identifier,
                      revision=old["revision"] + 1 if old else 1,
                      created_at=old["created_at"] if old else stamp, updated_at=stamp)
    if "distance_km" in row:
        row["distance_km"] = Decimal(row["distance_km"])
    entity(row).validate_write(today)
    return row


def modify(store, write, entry, identifier=None, original=None, revision=None, factory=None):
    data = fields(entry) if entry else None

    def change(user):
        today = domain.local_day(write.instant, user["timezone"])
        user.pop("gap", None)
        old = locate(store, write.owner, identifier, original, revision) if identifier else None
        if not data:
            return 200, {"activity_id": identifier}, store.changes(old, None)
        key = identifier or f"a{user['state_version']}-{factory().hex}"
        row = make_row(write.owner, data, key, today, user["updated_at"], old)
        result = {k: row[k] for k in ("activity_id", "activity_date", "revision")}
        return 200 if old else 201, result, store.changes(old, row)

    return write.apply(store, data, change)


def confirmations(row, today, demo=False):
    dates = row.get("confirmations", {})
    try:
        if not isinstance(dates, dict) or len(dates) > 3:
            raise ValueError
        if dates and row.get("discomfort", "none") == "none":
            raise ValueError
        result = []
        for key, values in sorted(dates.items()):
            day = domain.parse_day(key)
            if (day < domain.parse_day(row["activity_date"]) or (day - today).days > 2
                    or not isinstance(values, list) or not 1 <= len(values) <= 3):
                raise ValueError
            for value in values:
                result.append(domain.Confirmation(row["user_id"], demo, row["activity_id"],
                                                  row["revision"], day, domain.Reply(value)))
        return result
    except (ValueError, TypeError):
        raise Failure("unavailable") from None


def record(row, today):
    result = dict(activity_id=row["activity_id"], revision=row["revision"], entry=entry_data(row))
    effective = [a for a in confirmations(row, today) if a.confirmed_on <= today]
    if effective:
        latest = effective[-1].confirmed_on
        replies = {a.reply.value for a in effective if a.confirmed_on == latest}
        if len(replies) == 1:
            result["confirmation"] = dict(confirmed_on=latest.isoformat(), reply=replies.pop())
    return result


def pages(store, owner, low, high, start=None, target=None, reserve=lambda: None):
    """Consume service pages, including empty pages with continuation keys."""
    rows = []
    for _ in range(100):
        reserve()
        limit = target - len(rows) if target else None
        page, following = store.page(owner, low, high, start, limit)
        previous = start
        for row in page:
            key = checked(row, owner)["activity_key"]
            if (previous and key >= previous) or (low and key < low) or (high and key > high):
                raise Failure("unavailable")
            previous = key
            rows.append(row)
        if not following or (target and len(rows) >= target):
            return rows
        if ((start and following >= start) or (previous and page and following > previous)
                or (low and following < low) or (high and following > high)):
            raise Failure("unavailable")
        start = following
    raise Failure("unavailable")


def pack(parts):
    raw = json.dumps(parts, separators=(",", ":")).encode()
    return urlsafe_b64encode(raw).decode().rstrip("=")


def anchor(store, owner, version, filters, cursor):
    try:
        parts = json.loads(urlsafe_b64decode(cursor + "==="))
        current, low, high, count, day, identifier = parts
        if (type(current) is not int or type(count) is not int or not 1 <= current <= MAX
                or [low, high, count] != filters or pack(parts) != cursor):
            raise ValueError
        domain.parse_day(day)
        PERSONAL.validate_python(identifier)
        if (low and day < low) or (high and day > high):
            raise ValueError
    except (TypeError, ValueError, RecursionError):
        raise invalid("/query/cursor") from None
    if current != version:
        raise Failure("stale_state")
    key = day + "#" + identifier
    if not store.record(owner, key):
        raise invalid("/query/cursor")
    return key


def list_page(store, owner, instant, low, high, limit, cursor):
    if low and high and low > high:
        raise invalid("/query/to")
    filters = [low, high, limit]
    for _ in range(2):
        user = read(store, owner)
        version = user["state_version"]
        today = domain.local_day(instant, user["timezone"])
        start = anchor(store, owner, version, filters, cursor) if cursor else None
        rows = pages(store, owner, low, high and high + "#~", start, limit + 1)
        if read(store, owner)["state_version"] == version:
            result = dict(state_version=version, items=[record(r, today) for r in rows[:limit]])
            if len(rows) > limit:
                last = rows[limit - 1]
                result["next_cursor"] = pack([version, *filters, last["activity_date"],
                                              last["activity_id"]])
            return result
        if cursor:
            break
    raise Failure("stale_state")
