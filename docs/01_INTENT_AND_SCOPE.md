# 01 — Intent & Scope: Subhanu Skill Academy (SSA) LMS Portal

> **Organization:** Subhanu Technologies and Solutions Pvt. Ltd. — Training Division  
> **Product:** Subhanu Skill Academy (SSA) LMS Portal  
> **Exclusive Firebase Target:** Project `dev-aira-professionals-lms` · Hosting Site & App Nickname `roy-lms-ssa`

---

## 1. Business Context & Product Vision

Subhanu Skill Academy (SSA) delivers hands-on IT training, certification tracks, and mentored internships (Python Programming, Agentic AI & Swarms, DevSecOps & Cloud, Data Analytics, Full-Stack Web Dev, and AI-Native Internships).  
The SSA LMS Portal provides a unified, role-governed learning and operations workspace that bridges:
- **Public & Learner Discovery:** Calm, high-contrast course catalog, interactive creature-emblem showcase, course syllabus preview, and focused lesson reading.
- **Learner Execution (`My learning`):** Active pathway progress tracking, assignment submissions, grades/feedback visibility, and milestone badges.
- **Academic & Operations Management (`LMS Studio`):** Program/curriculum governance, cohort/batch orchestration, bulk learner imports, assignment grading, partner client management, security settings, and immutable audit logging.

---

## 2. Feature Inheritance & Differentiation Matrix

| Capability Domain | Common Core (Inherited from StellarX & AIRA) | SSA-Specific Additions & Customizations |
| :--- | :--- | :--- |
| **Multi-Tenant & Org Structure** | `clients`, `users`, `batches`, `student_batches` | First-class **Program** module (`programs` linked to `academic_grades` & `clients`) organizing cohorts and career tracks |
| **Course & Curriculum Engine** | 4-level hierarchy (`courses -> modules -> chapters -> sections`), `mcq_questions`, `DRAFT`/`PUBLISHED` lifecycle | SSA Career Tracks catalog, interactive creature/emblem showcase, grouped hosted URL endpoints (`/catalog`, `/learning`, `/studio/*`) |
| **Enrollment & Assessment** | `student_enrollments`, `batch_course_enrollments`, soft unenrollment (`INACTIVE`), `assignments`, `assignment_submissions` | Progress-preserving soft unenrollment, animated progress counters, scalloped completion seals, Grades summary pills |
| **Governance & Security** | Immutable `audit_logs`, Firebase Auth SSO, 4-tier RBAC | **Session Lockout Overlay** (`LockoutOverlay`), **Account & Security** settings (password update + inactivity auto-lock + searchable Audit Trail Inspector) |
| **AI / Agent Layer** | Abstract `LLMProvider` pattern | Dual-mode routing: **Groq API** (`GROQ_API_KEY`) for local dev/testing; **Default Gemini model** (Google ADK / Vertex AI) in GCP |
| **Continuous Evaluation** | Standard assignment & quiz scoring | Phase 2 **CCE (Continuous Competency / Evaluation)** integration seam on `dev-aira-professionals-lms` |

---

## 3. Two-Phase Delivery Roadmap

### Phase 1 — Synthetic-Data Mock Prototype (Immediate)
- **Goal:** Deploy a complete, interactive, stakeholder-reviewable SPA to Firebase Hosting (`dev-aira-professionals-lms` / `roy-lms-ssa`).
- **Data Layer:** 19-table `localStorage` synthetic store (`src/store.tsx`) mirroring the exact PostgreSQL schema 1:1.
- **Scope:** All 4 canonical roles (`PROGRAM_MANAGER`, `TRAINER_COORDINATOR`, `TRAINER`, `STUDENT` — defaulting to `STUDENT` on entry), the **Program** module, grouped hosted URL routes, Session Lockout, Account & Security settings, and full SSA dark-navy/orange UI polish.
- **Zero Backend Dependency:** Runs 100% client-side with instant demo reset (`Reset demo`) and zero external DB calls.

### Phase 2 — Live Backend, Cloud SQL & CCE Integration (Post-Review)
- **Goal:** Wire the SPA to a live FastAPI backend on Google Cloud Run (`asia-south1`) without refactoring frontend domain models.
- **Infrastructure:**
  - `firebase.json` `/api/**` rewrites routing to Cloud Run.
  - Cloud SQL PostgreSQL 15 (`dev-common-db-511014:asia-south1:dev-common-db`, DB `dev-internship-assessment`).
  - Firebase Auth token verification (`dev-aira-professionals-lms.firebaseapp.com`).
  - **CCE module** integration on `dev-aira-professionals-lms` and Gemini Agent routing via Google ADK / Vertex AI.

---

## 4. Non-Goals (Out of Scope for Phase 1)
- Payment gateway / billing checkout flows.
- Native mobile apps (iOS/Android) — responsive web SPA only.
- Post-response background workers or Celery/Redis queues (prohibited under Cloud Run `cpu-throttling=true` scale-to-zero constraints).
