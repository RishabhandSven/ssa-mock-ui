# 03 — Database Model: Canonical 19-Table Relational Schema

> **Engine:** PostgreSQL 15 on Cloud SQL (`dev-common-db-511014:asia-south1:dev-common-db`)  
> **Database Name:** `dev-internship-assessment`  
> **Frontend Parity:** 1:1 mapping with the 19-table `localStorage` store in `src/store.tsx`

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    clients ||--o{ programs : owns
    clients ||--o{ courses : sponsors
    academic_grades ||--o{ programs : classifies
    categories ||--o{ courses : categorizes
    programs ||--o{ batches : schedules
    programs ||--o{ courses : groups
    users ||--o{ courses : trains
    courses ||--o{ modules : contains
    modules ||--o{ chapters : contains
    chapters ||--o{ sections : contains
    sections ||--o{ mcq_questions : has
    users ||--o{ student_enrollments : enrolls
    courses ||--o{ student_enrollments : receives
    users ||--o{ student_batches : joins
    batches ||--o{ student_batches : includes
    batches ||--o{ batch_course_enrollments : links
    courses ||--o{ batch_course_enrollments : assigned_to
    courses ||--o{ assignments : defines
    assignments ||--o{ assignment_assets : attaches
    assignments ||--o{ assignment_submissions : collects
    users ||--o{ assignment_submissions : submits
    users ||--o{ audit_logs : performs
```

---

## 2. Canonical 19-Table Registry (1:1 Frontend <-> PostgreSQL)

| # | Table Name (`src/store.tsx` & PG) | Primary Key | Key Foreign Keys | Deletion Policy |
| :- | :--- | :--- | :--- | :--- |
| 1 | `clients` | `id` (UUID/TEXT) | — | Soft (`status = 'inactive'`) |
| 2 | `academic_grades` | `id` | — | Reference / Restrict |
| 3 | `categories` | `id` | — | Reference / Restrict |
| 4 | `programs` | `id` | `academic_grade_id`, `client_id` | Soft (`status = 'inactive'`) |
| 5 | `batches` | `id` | `program_id` | Soft (`status = 'inactive'`) |
| 6 | `users` | `id` | `firebase_uid` (Phase 2 unique) | Soft (`status = 'inactive'`) |
| 7 | `courses` | `id` | `category_id`, `program_id`, `client_id`, `trainer_id` | Soft (`status = 'draft'`) or PM-only hard delete if no history |
| 8 | `modules` | `id` | `course_id` (`ON DELETE CASCADE`) | Hard cascade with parent course |
| 9 | `chapters` | `id` | `module_id` (`ON DELETE CASCADE`) | Hard cascade with parent module |
| 10 | `sections` | `id` | `chapter_id` (`ON DELETE CASCADE`) | Hard cascade with parent chapter |
| 11 | `student_enrollments` | `id` | `student_id`, `course_id` | **Soft unenrollment (`enrollment_status = 'inactive'`)** — preserves `progress`, `completed_sections`, `grade` |
| 12 | `student_batches` | `id` | `student_id`, `batch_id` | Soft (`status = 'inactive'`) |
| 13 | `batch_course_enrollments` | `id` | `batch_id`, `course_id` | Soft (`status = 'inactive'`) |
| 14 | `mcq_questions` | `id` | `section_id` (`ON DELETE CASCADE`) | Hard cascade with parent section |
| 15 | `bulk_import_batches` | `id` | `imported_by` (`users.id`) | Immutable history |
| 16 | `audit_logs` | `id` | `actor_id` (`users.id`) | **Append-only immutable** (no `UPDATE`/`DELETE`) |
| 17 | `assignments` | `id` | `course_id`, `created_by` | Soft (`status = 'closed'`) |
| 18 | `assignment_assets` | `id` | `assignment_id` (`ON DELETE CASCADE`) | Hard cascade with assignment |
| 19 | `assignment_submissions` | `id` | `assignment_id`, `student_id` | Preserved (immutable once graded) |

---

## 3. Governance Rules & PostgreSQL Invariants

1. **Zero-Credential Database Rule:**
   - The `users` table stores **no passwords, password hashes, or refresh tokens**.
   - All authentication credentials are managed exclusively by **Firebase Auth** (`dev-aira-professionals-lms.firebaseapp.com`).
   - *(Phase 1 mock note: The local demo `LockoutOverlay` stores a client-only demo unlock string in browser `localStorage`, completely separate from the 19-table schema.)*
2. **Soft-Delete vs. Hard-Cascade Governance:**
   - **Soft-Delete (`status = 'inactive'` / `enrollment_status = 'inactive'`):** Mandatory for `users`, `clients`, `programs`, `batches`, and `student_enrollments` so historical progress, grades, and audit trails are never orphaned.
   - **Hard-Cascade (`ON DELETE CASCADE`):** Permitted strictly for structural curriculum children (`modules -> chapters -> sections -> mcq_questions`) and `assignment_assets`, and only when a `PROGRAM_MANAGER` deletes an unpublished `DRAFT` course with zero enrollment history.
3. **`BEFORE UPDATE` Timestamp Triggers:**
   - Every mutable table includes `created_at TIMESTAMPTZ DEFAULT now()` and `updated_at TIMESTAMPTZ DEFAULT now()` maintained by a shared `set_updated_at()` PostgreSQL `BEFORE UPDATE` trigger.
4. **Indexing Strategy:**
   - Composite unique indexes: `(student_id, course_id)` on `student_enrollments`, `(student_id, batch_id)` on `student_batches`, `(batch_id, course_id)` on `batch_course_enrollments`.
   - Lookup indexes: `courses(status, program_id)`, `sections(chapter_id, position)`, `assignment_submissions(assignment_id, student_id)`, `audit_logs(created_at DESC, actor_id, action)`.
