# Subhanu Skill Academy (SSA) LMS Mock UI

A browser-based, interactive mock learning platform for Subhanu Skill Academy. The project combines a public technology-course catalog and a role-aware LMS Studio in one responsive React application. It is intended for demonstrations and local UI exploration; it does not connect to a production LMS backend.

## Overview & Key Features

### Public catalog and course details

- **Certification catalog:** Browse and search SSA technology tracks in a catalog designed around the `/certification-courses` experience. Filter the six seeded programs by category, inspect course summaries, and open a course detail view. Navigation between catalog, detail, learner, and Studio views is client-side; the mock does not implement URL routing for every view.
- **Seeded tracks:** Python Programming, Agentic AI & Swarms, DevSecOps & Cloud, Data Analytics, Full-Stack Web Dev, and AI-Native Internship.
- **Course details:** Explore the **Syllabus**, **Capstone projects**, **Skills & careers**, and **Enrol** tabs. Details include a course media preview and level, module, and project metrics.

### LMS Studio and demo roles

- Switch between the public catalog, **My learning**, and **LMS Studio**.
- Preview the application as any of the five demo roles:
  - `PROGRAM_MANAGER`
  - `TRAINER_COORDINATOR`
  - `TRAINER`
  - `LEAD_TRAINER`
  - `STUDENT`
- Role checks control actions in the demo. Client create, edit, and deactivate actions, and course publish/unpublish actions, are restricted to `PROGRAM_MANAGER`. No password is collected or stored.
- The visible **Reset demo** action restores the local seed data.

### Courses, curriculum, and enrollment

- Courses begin as `DRAFT` (shown as unpublished in parts of the UI). A course must have curriculum content before it can be published. Publishing requires confirmation; unpublishing warns that learner access is paused while enrollment history is retained.
- Enrollment is blocked for unpublished courses. Students can access course material only when their enrollment is `ACTIVE`.
- The curriculum is organized as **Course → Modules → Chapters → Sections**. Studio includes controls to add, rename, delete, search, and expand curriculum items.
- The full-screen section viewer has no fixed course sidebar. Its three-line hamburger button opens an off-canvas course outline with modules and chapters.
- Sections render according to `content_type`: `url`, `youtube`, `quiz`, or `text`. Quiz questions are linked by section; sections without questions show an empty state.
- Unenrollment is soft: the enrollment becomes `INACTIVE`, preserving progress and grades. Reactivation restores access without resetting progress.

### Imports, assignments, and audit trail

- The bulk student import simulator accepts CSV-style learner records, skips duplicate email addresses, and records the import outcome.
- Trainers can create assignments; students can submit written work or attach a file; authorized demo roles can grade work with a score and feedback.
- Mutating actions append audit entries to `audit_logs`. The Studio provides an audit-trail view for inspecting those entries.

### Demo limitations

- State and records exist only in this browser’s local storage; resetting or clearing browser storage removes local changes.
- Course video and resource references render as local mock previews. Assignment file submissions store the selected filename; files are not uploaded to a server.
- This project is not a production authentication, authorization, file-storage, or database service.

## Tech Stack & Dependencies

Versions below are the ranges declared in `package.json`; `package-lock.json` records the resolved dependency tree.

| Package | Declared version | Purpose |
|---|---:|---|
| React | `^19.3.1` | UI framework |
| React DOM | `^19.3.1` | Browser rendering |
| Vite | `^8.4.1` | Development server and production bundler |
| TypeScript | `^7.0.2` | Static typing and build checks |
| Tailwind CSS | `^4.3.5` | Utility-first styling |
| `@tailwindcss/vite` | `^4.3.5` | Tailwind integration for Vite |
| Lucide React | `^1.87.0` | Interface icons |
| Framer Motion | `^14.14.0` | UI transitions and animations |
| `@vitejs/plugin-react` | `^6.3.1` | React support for Vite |
| `@types/react` | `^19.3.3` | React type definitions |
| `@types/react-dom` | `^19.3.0` | React DOM type definitions |

The interface uses the SSA navy, cyan, orange, muted-text, and card palette, with Plus Jakarta Sans / Inter font stacks and motion for transitions, dialogs, and navigation drawers.

## Architecture & Client-Side Storage ("Database")

The mock data layer is implemented in [`src/store.tsx`](./src/store.tsx) as a React Context provider. It seeds demo records, exposes role and mutation helpers, validates saved table collections when reading them, and persists state in browser `localStorage` under the key `ssa-stellarx-v33-tech-programs-v2`.

There is **no external backend or database**: the application does not require PostgreSQL, Firebase, a backend API, or an authentication server. Creates, edits, lifecycle changes, enrollments, imports, quiz completions, assignment submissions, and grading updates modify the local mock store and append audit entries. The **Reset demo** control restores the seeded demo workspace in the current browser.

The store models these 19 StellarX LMS v3.3 relational tables:

1. `clients`
2. `academic_grades`
3. `categories`
4. `programs`
5. `batches`
6. `users`
7. `courses`
8. `modules`
9. `chapters`
10. `sections`
11. `student_enrollments`
12. `student_batches`
13. `batch_course_enrollments`
14. `mcq_questions`
15. `bulk_import_batches`
16. `audit_logs`
17. `assignments`
18. `assignment_assets`
19. `assignment_submissions`

These are client-side demo collections, not a live database schema or a substitute for server-enforced security.

## Prerequisites & Local Setup

- Node.js and npm compatible with the versions of Vite and TypeScript listed in `package.json`.
- Git, if cloning the project.

Clone the repository and install dependencies:

```bash
git clone https://github.com/RishabhandSven/ssa-mock-ui.git
cd ssa-mock-ui
npm install
```

Start the development server:

```bash
npm run dev
```

The Vite development server is available at [http://127.0.0.1:5173](http://127.0.0.1:5173) (or the local URL printed by Vite if that port is in use).

Create a production build:

```bash
npm run build
```

The production output is written to `dist/`. To serve that build locally with Vite’s preview server:

```bash
npm run preview
```