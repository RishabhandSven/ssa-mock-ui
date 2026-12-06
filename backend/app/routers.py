import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict

from .dependencies import get_correlation_id, get_current_user, success_envelope
from .llm import LLMProvider, get_llm_provider

# In-memory Phase 2 test/runtime stores (mirrored by Cloud SQL in production)
AUDIT_LOGS: list[dict] = []
COURSES_STORE: dict[str, dict] = {
    "c-python": {"id": "c-python", "title": "Python Programming", "status": "published"},
}


def append_audit(actor: dict, action: str, entity: str, entity_id: str, details: str, correlation_id: str) -> None:
    AUDIT_LOGS.append(
        {
            "id": f"al-{uuid.uuid4().hex[:8]}",
            "actor_id": actor["id"],
            "actor_role": actor["role"],
            "action": action,
            "entity": entity,
            "entity_id": entity_id,
            "details": details,
            "correlation_id": correlation_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )


class AgentAssistRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    prompt: str
    course_id: str | None = None


class CourseCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str


class ClientCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str


class EnrollmentCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    course_id: str


def build_api_router() -> APIRouter:
    api = APIRouter(prefix="/api")

    @api.get("/health", tags=["health"])
    async def health(correlation_id: str = Depends(get_correlation_id)):
        return success_envelope(
            {"status": "ok", "service": "ssa-lms-api", "region": "asia-south1"},
            correlation_id,
        )

    @api.get("/auth/me", tags=["auth"])
    async def auth_me(
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        return success_envelope(user, correlation_id)

    @api.get("/courses", tags=["courses"])
    async def list_courses(
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        items = [
            c for c in COURSES_STORE.values()
            if user["role"] != "STUDENT" or c["status"] == "published"
        ]
        return success_envelope({"items": items}, correlation_id)

    @api.post("/courses", status_code=status.HTTP_201_CREATED, tags=["courses"])
    async def create_course(
        payload: CourseCreateRequest,
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        if user["role"] not in {"PROGRAM_MANAGER", "TRAINER_COORDINATOR"}:
            append_audit(user, "course_create_denied", "courses", "new", "Forbidden role", correlation_id)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"code": "FORBIDDEN_ROLE", "message": "Role cannot create courses."},
            )
        cid = f"c-{uuid.uuid4().hex[:6]}"
        course = {"id": cid, "title": payload.title, "status": "draft"}
        COURSES_STORE[cid] = course
        append_audit(user, "course_created", "courses", cid, payload.title, correlation_id)
        return success_envelope(course, correlation_id)

    @api.patch("/courses/{course_id}", tags=["courses"])
    async def patch_course(
        course_id: str,
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        if user["role"] != "PROGRAM_MANAGER":
            append_audit(user, "course_patch_denied", "courses", course_id, "Coordinator/non-PM PATCH forbidden", correlation_id)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"code": "COORDINATOR_PATCH_FORBIDDEN", "message": "Only Program Managers may PATCH courses."},
            )
        course = COURSES_STORE.get(course_id)
        if not course:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "message": "Course not found."})
        append_audit(user, "course_updated", "courses", course_id, "Course updated", correlation_id)
        return success_envelope(course, correlation_id)

    @api.post("/courses/{course_id}/unpublish", tags=["courses"])
    async def unpublish_course(
        course_id: str,
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        if user["role"] != "PROGRAM_MANAGER":
            append_audit(user, "course_unpublish_denied", "courses", course_id, "PM-exclusive unpublish", correlation_id)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"code": "FORBIDDEN_ROLE", "message": "Only Program Managers may unpublish courses."},
            )
        course = COURSES_STORE.get(course_id)
        if not course:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "message": "Course not found."})
        course["status"] = "draft"
        append_audit(user, "course_unpublished", "courses", course_id, "Course unpublished", correlation_id)
        return success_envelope(course, correlation_id)

    @api.post("/clients", status_code=status.HTTP_201_CREATED, tags=["clients"])
    async def create_client(
        payload: ClientCreateRequest,
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        if user["role"] != "PROGRAM_MANAGER":
            append_audit(user, "client_create_denied", "clients", "new", "PM-exclusive client write", correlation_id)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"code": "FORBIDDEN_ROLE", "message": "Only Program Managers may create clients."},
            )
        append_audit(user, "client_created", "clients", "cl-new", payload.name, correlation_id)
        return success_envelope({"name": payload.name}, correlation_id)

    @api.post("/enrollments", status_code=status.HTTP_201_CREATED, tags=["enrollments"])
    async def create_enrollment(
        payload: EnrollmentCreateRequest,
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        course = COURSES_STORE.get(payload.course_id)
        if not course or course["status"] != "published":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={"code": "COURSE_NOT_PUBLISHED", "message": "Only published courses can be enrolled."},
            )
        append_audit(user, "student_enrolled", "student_enrollments", payload.course_id, "Enrolled", correlation_id)
        return success_envelope({"course_id": payload.course_id, "enrollment_status": "active"}, correlation_id)

    @api.get("/audit-logs", tags=["audit-logs"])
    async def list_audit_logs(
        user: dict = Depends(get_current_user),
        correlation_id: str = Depends(get_correlation_id),
    ):
        if user["role"] == "STUDENT":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"code": "FORBIDDEN_ROLE", "message": "Students cannot access audit logs."},
            )
        return success_envelope({"items": AUDIT_LOGS}, correlation_id)

    for resource in ("programs", "grades", "clients", "users", "batches", "enrollments", "assignments"):
        def _make_list_handler(res_name: str):
            async def _list(
                user: dict = Depends(get_current_user),
                correlation_id: str = Depends(get_correlation_id),
            ):
                return success_envelope(
                    {"resource": res_name, "actorRole": user["role"], "items": []},
                    correlation_id,
                )
            return _list

        api.add_api_route(f"/{resource}", _make_list_handler(resource), methods=["GET"], tags=[resource])

    @api.post("/agent/llm/assist", tags=["agent"])
    async def agent_assist(
        payload: AgentAssistRequest,
        llm: LLMProvider = Depends(get_llm_provider),
        correlation_id: str = Depends(get_correlation_id),
    ):
        result = await llm.generate(payload.prompt, {"course_id": payload.course_id})
        return success_envelope(result, correlation_id)

    return api
