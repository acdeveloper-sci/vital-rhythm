from replay import DemoRequest, DemoResult, replay


from fastapi import Request

from guidance import budget, check_in, project, snapshot
from guidance_models import Acknowledgement, CheckIn, Dashboard


from typing import Annotated

from fastapi import Depends, Query

import activities
from http_api import identifiers
from wire import Cursor, DayString, Entry, Mutation, Page, PersonalId, Removed, Revision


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


@router.get("/api/v1/activities", response_model=Page, operation_id="listActivities",
            responses=errors(404, 409), response_model_exclude_none=True)
def listing(owner: Owner, instant: Instant, store: Store,
            lower: Annotated[DayString, Query(alias="from")] = None,
            to: DayString = None, limit: Annotated[int, Query(ge=1, le=100)] = 25,
            cursor: Cursor = None):
    return activities.list_page(store, owner, instant, lower, to, limit, cursor)


@router.post("/api/v1/activities", operation_id="createActivity", response_model=Mutation,
             status_code=201, responses=errors(404, 409, body=True))
def create_activity(entry: Entry, command: Command, store: Store, response: Response,
                    factory=Depends(identifiers)):
    return success(response, activities.modify(store, command, entry, factory=factory))


@router.patch("/api/v1/activities/{activity_id}", operation_id="editActivity",
              response_model=Mutation, responses=errors(404, 409, body=True))
def edit_activity(activity_id: PersonalId, original_date: DayString, revision: Revision,
                  entry: Entry, command: Command, store: Store, response: Response):
    return success(response, activities.modify(store, command, entry, activity_id,
                                                original_date, revision))


@router.delete("/api/v1/activities/{activity_id}", operation_id="deleteActivity",
               response_model=Removed, responses=errors(404, 409))
def delete_activity(activity_id: PersonalId, original_date: DayString, revision: Revision,
                    command: Command, store: Store, response: Response):
    return success(response, activities.modify(store, command, None, activity_id,
                                                original_date, revision))


@router.get("/api/v1/dashboard", operation_id="getDashboard", responses=errors(404, 409),
            response_model_exclude_none=True)
def dashboard(request: Request, owner: Owner, instant: Instant, store: Store) -> Dashboard:
    reserve = budget(request)
    result = project(*snapshot(store, owner, instant, reserve))
    reserve()
    return result


@router.post("/api/v1/recommendations/check-in", operation_id="checkIn",
             responses=errors(404, 409, body=True), response_model=Acknowledgement)
def answer(request: Request, data: CheckIn, command: Command, store: Store, response: Response):
    return success(response, check_in(store, command, data, budget(request)))


@router.post("/api/v1/demo/dashboard", operation_id="demoDashboard",
             responses=errors(409, body=True, public=True), response_model_exclude_none=True)
def demo(data: DemoRequest, instant: Instant, factory=Depends(identifiers)) -> DemoResult:
    return replay(data, instant, factory)


def create_app():
    api = FastAPI(title="Ritmo Vital P0", version="0.2.0", docs_url=None,
                  redoc_url=None, openapi_url=None, redirect_slashes=False)
    api.include_router(router)
    return api


app = create_app()
handler = Mangum(app)
