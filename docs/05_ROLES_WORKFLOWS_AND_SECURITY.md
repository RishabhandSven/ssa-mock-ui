# 05 — Roles, Workflows & Security Governance

> **Default Entry Role (Phase 1 Demo):** `STUDENT`  
> **Auth Provider (Phase 2):** Firebase Auth (`dev-aira-professionals-lms.firebaseapp.com`)

---

## 1. Canonical 4-Tier RBAC Matrix

| Capability / Resource | `PROGRAM_MANAGER` | `TRAINER_COORDINATOR` | `TRAINER` | `STUDENT` |
| :--- | :---: | :---: | :---: | :---: |
| **Explore Published Catalog & My Learning** | Read | Read | Read | Read / Enroll |
| **Programs (`programs`)** | Create / Update / Soft-Delete | Create / Read (**Zero `PATCH`**) | Read | Read (Published) |
| **Courses (`courses`)** | Create / Update / **Publish / Unpublish / Permanent Delete** | Create / Read (**Zero `PATCH`**) | Read | Read (`PUBLISHED` only) |
| **Curriculum (`modules`/`chapters`/`sections`)** | Full Write | Create / Read (**Zero `PATCH`**) | Full Write (Assigned) | Read (Active Enrolled) |
| **Users (`users`) & Bulk Imports** | Full Write | Create / Import (**Zero `PATCH`**) | Read | Self Read |
| **Clients (`clients`)** | **Exclusive Write** (with confirmation) | Read | — | — |
| **Batches & Enrollments** | Full Write | Create / Enroll (**Zero `PATCH`**) | Read | Self Enroll / View |
| **Assignments & Grading** | Full Write | Create / Read | Full Write / Grade | Submit / View Own Grades |
| **Audit Trail (`audit_logs`)** | Read / Inspect | Read | Read (Own Scope) | **Hidden / Forbidden** |
| **Account & Security (`Settings` + Lockout)** | Own Session | Own Session | Own Session | Own Session |

---

## 2. Non-Negotiable Domain Invariants

1. **Coordinator Zero-`PATCH` Invariant:**
   - `TRAINER_COORDINATOR` can create/onboard users, batches, and enrollments and run bulk imports, but **cannot execute destructive or mutating `PATCH` overrides** on existing published courses, client records, or historical grades.
2. **PM-Exclusive Course Lifecycle & Deletion:**
   - Only `PROGRAM_MANAGER` may transition a course between `DRAFT` <-> `PUBLISHED` (publish/unpublish) or permanently delete a `DRAFT` course (and only when zero enrollment/submission history exists).
3. **`DRAFT` -> `PUBLISHED` Enrollment Guard:**
   - Students can **only** view and enroll in `PUBLISHED` courses.
   - If a `PUBLISHED` course is later unpublished (`DRAFT`), existing student enrollments, progress, grades, and submissions are **retained intact**, while lesson content access is paused until re-published.
4. **Progress-Preserving Soft Unenrollment (`INACTIVE`):**
   - Unenrolling a student sets `enrollment_status = 'inactive'` rather than deleting the row. Reactivating the enrollment restores 100% of `progress`, `completed_sections`, and `grade`.
5. **`USER_NOT_FOUND` SSO Provisioning Check:**
   - During Firebase Auth SSO login (Phase 2), if a valid Firebase ID token does not match an active record in `users`, the backend rejects the session with `404 USER_NOT_FOUND` rather than auto-provisioning an unauthorized account.

---

## 3. Application & Infrastructure Security Controls

- **XSS & HTML Sanitization:** All rich text, assignment instructions, submission text, and feedback are rendered as escaped React text nodes (zero `dangerouslySetInnerHTML`) and sanitized server-side with `bleach` / allowlist validation before persistence.
- **SSRF-Safe Stream Proxy Rules:** External course URLs (`content_type = 'url'` or `'youtube'`) are validated against an HTTPS allowlist; any backend preview/proxy endpoint blocks RFC 1918 private IPs (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local (`169.254.169.254` GCP metadata), and `localhost`.
- **Session Lockout & Password Security:**
  - Users can trigger immediate screen lock (`Lock` button or Settings -> `Lock Screen now`) or configure an inactivity auto-lock timeout (`Off`, `15 min`, `30 min`, `60 min`).
  - `LockoutOverlay` renders a `backdrop-filter: blur(14px)` full-screen modal over `#0B1F3F` with validation shake on failed unlock and an explicit `Logout` fallback.
  - Password updates enforce a minimum 8-character length, live strength feedback, and append a `password_updated` event to `audit_logs`.
- **Immutable Audit Trail:** Every create, update, lifecycle transition, enrollment/unenrollment, bulk import, grading action, and password update appends an immutable record to `audit_logs`.
