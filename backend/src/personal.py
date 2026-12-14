"""Single version and bounded receipt for all writes by one principal."""
from dataclasses import dataclass
from datetime import datetime
from hashlib import sha256
import json

from pydantic import ValidationError

from domain.records import local_day
from errors import Failure
from storage import LostRace
from wire import MAX, ProfileInput


def read(store, owner, *, creating=False):
    row = store.user(owner)
    if row is None:
        if creating:
            return {"user_id": owner, "state_version": 0}
        raise Failure("profile_missing")
    version = row.get("state_version")
    if row.get("user_id") != owner or type(version) is not int or not 1 <= version <= MAX:
        raise Failure("unavailable")
    try:
        ProfileInput.model_validate({k: row[k] for k in ProfileInput.model_fields})
    except (KeyError, ValidationError):
        raise Failure("unavailable") from None
    return row


def profile(user, day):
    return {k: user[k] for k in ProfileInput.model_fields} | {
        "state_version": user["state_version"], "reference_date": day}


@dataclass(frozen=True)
class Write:
    owner: str
    instant: datetime
    expected: int
    key: str
    method: str
    path: str
    query: dict

    def apply(self, store, body, change, *, creating=False):
        command = [self.method, self.path, self.query, self.expected, body]
        fingerprint = sha256(json.dumps(command, sort_keys=True, ensure_ascii=False,
                                        separators=(",", ":")).encode()).hexdigest()

        def replay(row):
            receipt = row.get("receipt")
            if receipt and receipt["key"] == self.key:
                if receipt["digest"] != fingerprint:
                    raise Failure("duplicate_key")
                result = receipt["result"]
                if creating:
                    result = profile(row, result["reference_date"])
                return receipt["status"], result
            if self.expected != row["state_version"]:
                raise Failure("stale_state")

        row = read(store, self.owner, creating=creating)
        hit = replay(row)
        if hit:
            return hit
        if self.expected >= MAX:
            raise Failure("unavailable")
        stamp = self.instant.isoformat().replace("+00:00", "Z")
        user = row | {"state_version": self.expected + 1, "updated_at": stamp}
        user.setdefault("created_at", stamp)
        try:
            status, result, changes = change(user)
        except Failure as exc:
            # A matching concurrent retry may have won during a locator or
            # snapshot read. Check its receipt before reporting a conflict.
            if exc.code in {"activity_missing", "revision_conflict", "stale_state", "answer_conflict"}:
                hit = replay(read(store, self.owner))
                if hit:
                    return hit
            raise
        result = result | {"state_version": user["state_version"]}
        user["receipt"] = dict(key=self.key, digest=fingerprint, status=status, result=result)
        try:
            store.commit(user, changes)
        except LostRace:
            hit = replay(read(store, self.owner))
            if hit:
                return hit
            raise Failure("revision_conflict") from None
        return status, profile(user, result["reference_date"]) if creating else result


def put_profile(store, write, fields):
    def change(user):
        user.update(fields)
        user.pop("gap", None)
        day = local_day(write.instant, user["timezone"])
        return 200 if write.expected else 201, {"reference_date": day.isoformat()}, ()

    return write.apply(store, fields, change, creating=True)
