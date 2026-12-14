from copy import deepcopy
from datetime import datetime
from threading import Lock
from uuid import uuid4

import boto3
from botocore.stub import Stubber
from fastapi.testclient import TestClient

from http_api import clock, principal, storage
from main import create_app
from storage import Dynamo, LostRace, decode

A, B = str(uuid4()), str(uuid4())
PROFILE = dict(display_name="Ana", age=68, preferred_activities=["walk"], timezone="America/Bogota")
DAY = "2026-12-13"
BASE = "/api/v1/"


def headers(version, key=None):
    return {"X-State-Version": str(version), "Idempotency-Key": key or str(uuid4())}


def stub():
    client = boto3.client("dynamodb", region_name="us-east-1", aws_access_key_id="test",
                          aws_secret_access_key="test")
    return Dynamo(client, "Users", "Activities"), Stubber(client)


class Memory(Dynamo):
    """Serialize conditional transactions over independent deep copies."""
    def __init__(self):
        super().__init__(None, "Users", "Activities")
        self.users_by_id = {}
        self.rows = {}
        self.lock = Lock()
        self.before = lambda: None
        self.after = lambda: None

    def user(self, owner):
        with self.lock:
            return deepcopy(self.users_by_id.get(owner))

    def record(self, owner, key):
        return deepcopy(self.rows.get((owner, key)))

    def page(self, owner, low, high, start, limit):
        rows = [deepcopy(row) for (subject, key), row in sorted(self.rows.items(), reverse=True)
                if subject == owner and (not low or key >= low) and (not high or key <= high)
                and (not start or key < start)]
        if limit and len(rows) > limit:
            return rows[:limit], rows[limit - 1]["activity_key"]
        return rows, None


    def commit(self, user, changes=()):
        self.before()
        owner = user["user_id"]
        with self.lock:
            if self.users_by_id.get(owner, {}).get("state_version", 0) != user["state_version"] - 1:
                raise LostRace
            rows = deepcopy(self.rows)
            for action in changes:
                kind, args = next(iter(action.items()))
                value = decode(args["Item" if kind == "Put" else "Key"])
                assert owner == value["user_id"]
                key = (owner, value["activity_key"])
                old = rows.get(key)
                expected = decode(args.get("ExpressionAttributeValues", {}))
                if ":revision" in expected:
                    if not old or old["revision"] != expected[":revision"]:
                        raise LostRace
                elif old:
                    raise LostRace
                if kind == "Put":
                    rows[key] = value
                else:
                    del rows[key]
            self.users_by_id[owner] = deepcopy(user)
            self.rows = rows
        self.after()


class Server:
    def __init__(self):
        self.owner = A
        self.time = datetime.fromisoformat("2026-12-13T18:00:00Z")
        self.store = Memory()
        self.app = create_app()
        self.app.dependency_overrides.update({
            principal: lambda: self.owner, clock: lambda: self.time, storage: lambda: self.store})
        self.client = TestClient(self.app)

    def get(self, path="profile", **kwargs):
        return self.client.get(BASE + path, **kwargs)

    def write(self, path="profile", data=PROFILE, version=None, method=None, key=None):
        if version is None:
            version = (self.store.user(self.owner) or {}).get("state_version", 0)
        return self.client.request(method or ("PUT" if path == "profile" else "POST"),
                                   BASE + path, json=data, headers=headers(version, key))

    def setup(self):
        assert self.write().status_code == 201
