"""Low-level DynamoDB access. No client or credential lookup at import."""
from decimal import Decimal
from functools import lru_cache
from os import environ

import boto3
from boto3.dynamodb.types import TypeDeserializer, TypeSerializer
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError

from errors import Failure


class LostRace(Exception):
    pass


def encode(row):
    return {k: TypeSerializer().serialize(v) for k, v in row.items()}


def decode(item):
    def numbers(v):
        if isinstance(v, Decimal) and v == v.to_integral_value():
            return int(v)
        if isinstance(v, dict):
            return {k: numbers(n) for k, n in v.items()}
        if isinstance(v, list):
            return [numbers(n) for n in v]
        return v

    return numbers({k: TypeDeserializer().deserialize(v) for k, v in item.items()})


class Dynamo:
    def __init__(self, client, users, activities):
        self.client = client
        self.users = users
        self.activities = activities

    def get(self, table, key):
        result = self.client.get_item(TableName=table, Key=encode(key), ConsistentRead=True)
        if "Item" not in result:
            return None
        try:
            row = decode(result["Item"])
        except (KeyError, ValueError, TypeError, ArithmeticError):
            raise Failure("unavailable") from None
        if any(row.get(k) != v for k, v in key.items()):
            raise Failure("unavailable")
        return row

    def user(self, owner):
        return self.get(self.users, {"user_id": owner})

    def record(self, owner, key):
        return self.get(self.activities, {"user_id": owner, "activity_key": key})

    def page(self, owner, low, high, start, limit):
        bounds = "user_id = :owner"
        values = {":owner": owner}
        if low and high:
            bounds += " AND activity_key BETWEEN :low AND :high"
        elif low:
            bounds += " AND activity_key >= :low"
        elif high:
            bounds += " AND activity_key <= :high"
        if low:
            values[":low"] = low
        if high:
            values[":high"] = high
        args = dict(TableName=self.activities, ConsistentRead=True, ScanIndexForward=False,
                    KeyConditionExpression=bounds, ExpressionAttributeValues=encode(values))
        if limit:
            args["Limit"] = limit
        if start:
            args["ExclusiveStartKey"] = encode({"user_id": owner, "activity_key": start})
        result = self.client.query(**args)
        try:
            rows = [decode(row) for row in result["Items"]]
            cursor = decode(result.get("LastEvaluatedKey", {}))
        except (KeyError, ValueError, TypeError, ArithmeticError):
            raise Failure("unavailable") from None
        if cursor and (cursor.get("user_id") != owner or not cursor.get("activity_key")):
            raise Failure("unavailable")
        return rows, cursor.get("activity_key")

    def changes(self, old, new):
        actions = []
        if old:
            condition = dict(ConditionExpression="activity_id = :id AND revision = :revision",
                             ExpressionAttributeValues=encode({":id": old["activity_id"],
                                                               ":revision": old["revision"]}))
            if new and new["activity_key"] == old["activity_key"]:
                return [{"Put": dict(TableName=self.activities, Item=encode(new), **condition)}]
            key = {k: old[k] for k in ("user_id", "activity_key")}
            actions.append({"Delete": dict(TableName=self.activities, Key=encode(key), **condition)})
        if new:
            actions.append({"Put": dict(TableName=self.activities, Item=encode(new),
                                        ConditionExpression="attribute_not_exists(activity_key)")})
        return actions


    def confirmation_change(self, old, new):
        actions = self.changes(old, new)
        put = actions[0]["Put"]
        if "confirmations" in old:
            put["ConditionExpression"] += " AND confirmations = :prior"
            put["ExpressionAttributeValues"].update(encode({":prior": old["confirmations"]}))
        else:
            put["ConditionExpression"] += " AND attribute_not_exists(confirmations)"
        return actions


    def commit(self, user, changes=()):
        previous = user["state_version"] - 1
        put = dict(TableName=self.users, Item=encode(user),
                   ConditionExpression="attribute_not_exists(user_id)")
        if previous:
            put.update(ConditionExpression="state_version = :version",
                       ExpressionAttributeValues=encode({":version": previous}))
        items = [{"Put": put}, *changes]
        for attempt in range(2):
            try:
                self.client.transact_write_items(TransactItems=items)
                return
            except ClientError as exc:
                code = exc.response["Error"]["Code"]
                reasons = {r.get("Code") for r in exc.response.get("CancellationReasons", [])}
                if "ConditionalCheckFailed" in reasons or code == "ConditionalCheckFailedException":
                    raise LostRace from None
                if not attempt and ("TransactionConflict" in reasons or
                                    code == "TransactionConflictException"):
                    continue
                raise Failure("unavailable") from None


@lru_cache(maxsize=1)
def storage():
    try:
        users, activities = environ["USERS_TABLE"], environ["ACTIVITIES_TABLE"]
        return Dynamo(boto3.client("dynamodb", config=Config(retries={"max_attempts": 0})),
                      users, activities)
    except (KeyError, BotoCoreError, ClientError):
        raise Failure("unavailable") from None
