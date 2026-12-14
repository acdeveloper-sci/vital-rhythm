from fastapi import FastAPI, Response
from mangum import Mangum

from domain.records import local_day
from http_api import Command, Instant, Owner, Store, errors, router, success
from personal import profile, put_profile, read
from wire import Health, Profile, ProfileInput


@router.get("/health", operation_id="health", responses=errors(public=True))
def health() -> Health:
    return Health(status="ok")


@router.get("/api/v1/profile", operation_id="getProfile", responses=errors(404))
def get_profile(owner: Owner, instant: Instant, store: Store) -> Profile:
    user = read(store, owner)
    return Profile(**profile(user, local_day(instant, user["timezone"]).isoformat()))


@router.put("/api/v1/profile", operation_id="putProfile",
            responses=errors(409, body=True) | {201: {"model": Profile}}, response_model=Profile)
def replace_profile(fields: ProfileInput, command: Command, store: Store, response: Response):
    return success(response, put_profile(store, command, fields.data()))


def create_app():
    api = FastAPI(title="Ritmo Vital P0", version="0.2.0", docs_url=None,
                  redoc_url=None, openapi_url=None, redirect_slashes=False)
    api.include_router(router)
    return api


app = create_app()
handler = Mangum(app)
