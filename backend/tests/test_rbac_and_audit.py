import sys
from pathlib import Path

from fastapi.testclient import TestClient

# Ensure backend/ is on sys.path when running pytest from backend/ or repo root
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from main import app  # noqa: E402
from app.routers import AUDIT_LOGS  # noqa: E402

client = TestClient(app)


def test_trainer_coordinator_allowed_create_draft_course():
    res = client.post(
        "/api/courses",
        json={"title": "Cloud Foundations Draft"},
        headers={"X-Demo-Role": "TRAINER_COORDINATOR"},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["success"] is True
    assert body["data"]["status"] == "draft"


def test_trainer_coordinator_forbidden_mutations_and_audit_logged():
    before = len(AUDIT_LOGS)

    r_patch = client.patch("/api/courses/c-python", headers={"X-Demo-Role": "TRAINER_COORDINATOR"})
    assert r_patch.status_code == 403

    r_unpub = client.post("/api/courses/c-python/unpublish", headers={"X-Demo-Role": "TRAINER_COORDINATOR"})
    assert r_unpub.status_code == 403

    r_client = client.post("/api/clients", json={"name": "External Org"}, headers={"X-Demo-Role": "TRAINER_COORDINATOR"})
    assert r_client.status_code == 403

    assert len(AUDIT_LOGS) >= before + 3
    recent_actions = [entry["action"] for entry in AUDIT_LOGS[-3:]]
    assert recent_actions == ["course_patch_denied", "course_unpublish_denied", "client_create_denied"]


def test_student_can_list_and_enroll_published_but_forbidden_create_and_audit():
    r_list = client.get("/api/courses", headers={"X-Demo-Role": "STUDENT"})
    assert r_list.status_code == 200
    assert any(c["id"] == "c-python" for c in r_list.json()["data"]["items"])

    r_enroll = client.post("/api/enrollments", json={"course_id": "c-python"}, headers={"X-Demo-Role": "STUDENT"})
    assert r_enroll.status_code == 201

    r_create = client.post("/api/courses", json={"title": "Unauthorized"}, headers={"X-Demo-Role": "STUDENT"})
    assert r_create.status_code == 403

    r_audit = client.get("/api/audit-logs", headers={"X-Demo-Role": "STUDENT"})
    assert r_audit.status_code == 403
