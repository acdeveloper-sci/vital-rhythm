"""Transport policy shared by the ten operations."""
from datetime import UTC, datetime
import json
import math
import os
import re
from typing import Annotated
from uuid import UUID, uuid4

from botocore.exceptions import BotoCoreError, ClientError
from fastapi import APIRouter, Depends, Header, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute
from fastapi.security import HTTPBearer
from pydantic import ValidationError

from domain.records import DomainError
from errors import Failure, invalid
from personal import Write
from storage import storage
from wire import MAX, Error


def clock():
    return datetime.now(UTC)


def identifiers():
    return uuid4


bearer = HTTPBearer(auto_error=False, scheme_name="AccessToken", bearerFormat="JWT")
Instant = Annotated[datetime, Depends(clock)]
Store = Annotated[object, Depends(storage)]


def principal(request: Request, instant: Instant, credentials=Depends(bearer)):
    event = request.scope.get("aws.event")
    if not credentials or len(request.headers.getlist("authorization")) != 1 or not event:
        raise Failure("unauthorized")
    issuer, client = os.getenv("JWT_ISSUER"), os.getenv("JWT_CLIENT_ID")
    if not issuer or not client:
        raise Failure("unavailable")
    try:
        context = event["requestContext"]
        claims = context["authorizer"]["jwt"]["claims"]
        sub = claims["sub"]
        audience = os.getenv("JWT_AUDIENCE")
        if "aud" in claims and not audience:
            raise Failure("unavailable")
        now = instant.timestamp()

        def epoch(key):
            value = claims[key]
            if type(value) not in (int, str) or not re.fullmatch("[0-9]{1,12}", str(value)):
                raise ValueError
            return int(value)

        if (event["version"] != "2.0" or context["http"]["method"] != request.method
                or event["routeKey"] != f"{request.method} {request.scope['route'].path}"
                or claims["iss"] != issuer or claims["client_id"] != client
                or claims["token_use"] != "access" or str(UUID(sub)) != sub
                or ("aud" in claims and claims["aud"] != audience)
                or not epoch("iat") <= now < epoch("exp")
                or ("nbf" in claims and epoch("nbf") > now)):
            raise ValueError
        return sub
    except (KeyError, TypeError, ValueError, AttributeError):
        raise Failure("unauthorized") from None


Owner = Annotated[str, Depends(principal)]


def mutation(request: Request, owner: Owner, instant: Instant,
             version: Annotated[int, Header(alias="X-State-Version", ge=0, le=MAX)],
             key: Annotated[UUID, Header(alias="Idempotency-Key")]):
    if str(key) != request.headers["idempotency-key"].lower():
        raise invalid("/headers/Idempotency-Key")
    return Write(owner, instant, version, str(key), request.method,
                 request.url.path, dict(request.query_params))


Command = Annotated[Write, Depends(mutation)]


def success(response: Response, result):
    response.status_code, body = result
    return body


def unique(pairs):
    if len(dict(pairs)) != len(pairs):
        raise ValueError
    return dict(pairs)


def check_tree(value, depth=0):
    if isinstance(value, (list, dict)):
        if depth >= 12:
            raise ValueError
        if isinstance(value, dict):
            for key in value:
                key.encode()
            value = value.values()
        for item in value:
            check_tree(item, depth + 1)
    elif isinstance(value, float) and not math.isfinite(value):
        raise ValueError
    elif isinstance(value, str):
        value.encode()


def byte_limit(path):
    return 32768 if path == "/api/v1/demo/dashboard" else 8192


async def validate(request):
    query = request.query_params
    allowed = set()
    if request.method == "GET" and request.url.path == "/api/v1/activities":
        allowed = {"from", "to", "limit", "cursor"}
    if request.method in ("PATCH", "DELETE"):
        allowed = {"original_date", "revision"}
    if query.keys() - allowed or len(query.multi_items()) != len(query):
        raise invalid("/query", "unexpected")
    for key in ("Idempotency-Key", "X-State-Version", "Content-Type"):
        if len(request.headers.getlist(key)) > 1:
            raise Failure("malformed_request")
    for name in ("revision", "limit"):
        if name in query and not re.fullmatch("0|[1-9][0-9]{0,15}", query[name]):
            raise invalid("/query/" + name)
    if "x-state-version" in request.headers and request.method != "GET":
        if not re.fullmatch("0|[1-9][0-9]{0,15}", request.headers["x-state-version"]):
            raise invalid("/headers/X-State-Version")
    raw = await request.body()
    if request.method in ("GET", "DELETE"):
        if raw:
            raise Failure("malformed_request")
        return
    demo = request.url.path == "/api/v1/demo/dashboard"
    if len(raw) > byte_limit(request.url.path):
        raise Failure("payload_too_large")
    media = request.headers.get("content-type", "").lower().split(";")[0].strip()
    if media != "application/json" or "content-encoding" in request.headers:
        raise Failure("unsupported_media")
    try:
        data = json.loads(raw.decode("utf8"), object_pairs_hook=unique)
        check_tree(data)
    except (ValueError, RecursionError):
        raise Failure("malformed_request") from None
    if demo and isinstance(data, dict) and isinstance(data.get("operations"), list):
        if len(data["operations"]) > 32:
            raise Failure("demo_operation_limit")


def issues(exc):
    result = []
    for error in exc.errors()[:20]:
        source, *parts = error["loc"]
        code = {"missing": "required", "extra_forbidden": "unexpected",
                "greater_than_equal": "out_of_range", "less_than_equal": "out_of_range",
                "string_too_long": "out_of_range", "too_long": "out_of_range"}.get(
                    error["type"], "invalid")
        if code == "unexpected":
            # Never echo an unknown key.
            if parts and parts[-1] in ("effort", "distance_km", "duration_minutes", "discomfort"):
                code = "not_applicable"
            elif parts:
                parts.pop()
        prefix = {"header": "/headers", "query": "/query", "path": "/path"}.get(source, "")
        path = prefix + "".join("/" + str(v) for v in parts
                                if isinstance(v, int) or not str(v)[:1].isupper()
                                or v in ("X-State-Version", "Idempotency-Key"))
        result.append({"path": path[:160] or "/", "code": code})
    return result


class Boundary(APIRoute):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.body_field:
            self.openapi_extra = {"requestBody": {"x-max-bytes": byte_limit(self.path)}}

    def get_route_handler(self):
        endpoint = super().get_route_handler()

        async def handle(request):
            try:
                await validate(request)
                response = await endpoint(request)
                response.headers["Cache-Control"] = "no-store"
                return response
            except Failure as exc:
                return exc.response()
            except RequestValidationError as exc:
                return Failure(fields=issues(exc)).response()
            except DomainError:
                return Failure().response()
            except (ClientError, BotoCoreError, ValidationError):
                return Failure("unavailable").response()
            except Exception:
                # Do not let ASGI log exceptions carrying request data.
                return Failure("internal_error").response()

        return handle


router = APIRouter(route_class=Boundary)


def errors(*extra, public=False, body=False):
    codes = {400, 422, 429, 500, *extra}
    if not public:
        codes.update((401, 403, 503))
    if body:
        codes.update((413, 415))
    return {code: {"model": Error} for code in codes}
