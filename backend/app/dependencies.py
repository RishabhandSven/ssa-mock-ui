import uuid
from datetime import datetime, timezone
from typing import Any, Callable
from fastapi import Header, HTTPException, Request, status

CANONICAL_ROLES = {"PROGRAM_MANAGER", "TRAINER_COORDINATOR", "TRAINER", "STUDENT"}


def make_meta(correlation_id: str) -> dict[str, Any]:
    return {
        "correlationId": correlation_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def success_envelope(data: Any, correlation_id: str) -> dict[str, Any]:
    return {"success": True, "data": data, "meta": make_meta(correlation_id)}


def get_correlation_id(x_correlation_id: str | None = Header(default=None)) -> str:
    return x_correlation_id or str(uuid.uuid4())


async def get_current_user(
    request: Request,
    authorization: str | None = Header(default=None),
    x_demo_role: str | None = Header(default=None),
) -> dict[str, Any]:
    """
    Phase 2 Firebase Auth JWT verification seam.
    Rejects unprovisioned accounts with 404 USER_NOT_FOUND.
    """
    role = (x_demo_role or "STUDENT").upper()
    if role not in CANONICAL_ROLES:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "USER_NOT_FOUND", "message": "User is not provisioned in SSA LMS."},
        )
    return {
        "id": f"u-{role.lower()}",
        "role": role,
        "authenticated": bool(authorization),
        "path": request.url.path,
    }


def require_roles(*allowed_roles: str) -> Callable:
    async def checker(request: Request, user: dict[str, Any] = get_current_user) -> dict[str, Any]:
        # Enforce Coordinator zero-PATCH invariant
        if user["role"] == "TRAINER_COORDINATOR" and request.method == "PATCH":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={
                    "code": "COORDINATOR_PATCH_FORBIDDEN",
                    "message": "Trainer Coordinators cannot execute PATCH mutations.",
                },
            )
        if user["role"] not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={
                    "code": "FORBIDDEN_ROLE",
                    "message": f"Role {user['role']} is not permitted for this operation.",
                },
            )
        return user

    return checker
