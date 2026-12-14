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
        row = decode(result["Item"])
        if any(row.get(k) != v for k, v in key.items()):
            raise Failure("unavailable")
        return row

    def user(self, owner):
        return self.get(self.users, {"user_id": owner})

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
