# 04 — API Contract & Grouped Hosted URL Endpoints

> **Hosted SPA Origin:** `https://roy-lms-ssa.web.app` / `dev-aira-professionals-lms`  
> **API Prefix (Unversioned):** `/api` (rewritten via `firebase.json` -> Cloud Run in Phase 2)

---

## 1. Grouped Hosted Frontend URL Structure

| Group | Route Path | Role Access | Description |
| :--- | :--- | :--- | :--- |
| **Catalog** | `/`, `/catalog` | All roles | Explore published SSA career tracks, category filters, search, creature stage |
| **Course Detail** | `/catalog/:courseSlug` | All roles (`PUBLISHED` for `STUDENT`) | Syllabus accordion, capstones, skills/careers, enrollment, inline preview |
| **Lesson Viewer** | `/learn/:courseSlug/:sectionId` | Active enrolled `STUDENT` + Staff | Full-screen minimalist reading flow, directional stepping, quiz & completion |
| **My Learning** | `/learning` | All roles (Student journey) | Multi-stage scroll story, creature showcase, active enrollments, milestones |
| **LMS Studio** | `/studio/overview` | Staff (PM, Coordinator, Trainer) | KPI dashboard, pathways overview, attention alerts |
| **Studio Content** | `/studio/programs`, `/studio/courses`, `/studio/curriculum`, `/studio/assignments`, `/studio/grades` | RBAC-scoped | Program module, course lifecycle, 4-level builder, grading |
| **Studio People** | `/studio/clients`, `/studio/students`, `/studio/trainers`, `/studio/batches`, `/studio/enrollments`, `/studio/imports` | RBAC-scoped | Partner institutions, directories, cohorts, CSV bulk import |
| **Studio Security** | `/studio/audit-logs`, `/studio/settings` | Staff (`audit-logs`: PM/Coordinator/Trainer; `settings`: Auth users) | Immutable audit trail inspector, password & session lockout settings |

---

## 2. Standard REST Response Envelopes

Every `/api/**` endpoint returns a deterministic JSON envelope:

**Success Envelope:**
```json
{
  "success": true,
  "data": { "...": "..." },
  "meta": {
    "correlationId": "uuid-v4",
    "timestamp": "2026-12-06T12:00:00Z",
    "pagination": { "page": 1, "pageSize": 25, "total": 124 }
  }
}
```

**Error Envelope:**
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN_ROLE",
    "message": "Only Program Managers may unpublish a course.",
    "details": {}
  },
  "meta": {
    "correlationId": "uuid-v4",
    "timestamp": "2026-12-06T12:00:00Z"
  }
}
```

---

## 3. Unversioned `/api` Modular Router Contract

| Router | Endpoints | Notes |
| :--- | :--- | :--- |
| **`/api/auth`** | `POST /session`, `GET /me`, `POST /lock`, `POST /unlock` | Verifies Firebase ID token; returns `404 USER_NOT_FOUND` if email/UID is not provisioned in `users` |
| **`/api/programs`** | `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` (soft) | SSA-specific Program module linked to `academic_grades` & `clients` |
| **`/api/courses`** | `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `POST /:id/publish`, `POST /:id/unpublish`, `DELETE /:id` | `STUDENT` sees `PUBLISHED` only; unpublish & permanent delete are PM-exclusive |
| **`/api/grades`** | `GET /academic`, `GET /submissions`, `POST /submissions/:id/grade` | Academic grade reference + assignment grading & feedback |
| **`/api/clients`** | `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` (soft) | `PROGRAM_MANAGER` write-exclusive with confirmation guard |
| **`/api/users`** | `GET /`, `POST /`, `PATCH /:id`, `POST /bulk-import` | Student & Trainer directories; zero credentials stored in DB |
| **`/api/batches`** | `GET /`, `POST /`, `PATCH /:id`, `POST /:id/courses`, `POST /:id/students` | Cohort management and batch-to-course linking |
| **`/api/enrollments`** | `GET /`, `POST /`, `PATCH /:id/progress`, `POST /:id/unenroll` | Enforces `PUBLISHED`-only enrollment; unenroll sets `enrollment_status = 'inactive'` |
| **`/api/assignments`** | `GET /`, `POST /`, `PATCH /:id`, `POST /:id/submit` | Deliverables, asset attachments, and student submissions |
| **`/api/audit-logs`** | `GET /` (filterable by `action`, `entity`, `actor_id`, `q`) | Read-only API; writes happen strictly server-side inside transaction hooks |
| **`/api/health`** | `GET /` | Liveness + lightweight Cloud SQL `SELECT 1` check |
| **`/api/agent/llm`** | `POST /assist`, `POST /cce/evaluate` | Abstract `LLMProvider` (local Groq / GCP default Gemini) |

---

## 4. Validation, Idempotency, Rate-Limiting & OpenAPI

- **Pydantic v2 Validation:** Strict schemas with `extra="forbid"`, trimmed strings, bounded pagination (`pageSize <= 100`), and enum enforcement (`RoleId`, `CourseStatus`, `EnrollmentStatus`).
- **Idempotency:** `POST /api/enrollments`, `POST /api/users/bulk-import`, and `POST /api/assignments/:id/submit` accept an `Idempotency-Key` header to prevent duplicate records on network retries.
- **Rate-Limiting:** Per-IP and per-UID sliding-window throttling (e.g., `120 req/min` standard, `20 req/min` on `/api/agent/llm` and `/api/auth/unlock`).
- **Swagger / OpenAPI:** Auto-generated at `/api/docs` and `/api/openapi.json` (enabled in non-production, gated in production).
