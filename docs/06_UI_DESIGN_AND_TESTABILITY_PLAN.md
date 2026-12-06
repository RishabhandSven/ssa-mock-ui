# 06 — UI Design System, Motion Governance & Testability Plan

> **Visual Identity:** Subhanu Skill Academy (SSA) Dark-Navy & Warm Orange  
> **Motion Engine:** Framer Motion (`<MotionConfig reducedMotion="user">`)

---

## 1. Canonical Color Tokens & Surfaces

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| **Primary Canvas (`deep-navy`)** | `#0B1F3F` | Page background, fullscreen viewer, lockout backdrop |
| **Elevated Surface (`elevated-navy`)** | `#122A52` | Cards, Studio panels, modals, lockout card |
| **Steel Surface (`steel-navy`)** | `#183564` | Inputs, progress tracks, nested rows, secondary chips |
| **Border (`navy-border`)** | `#1E3F73` | Crisp 1px card/panel/table borders |
| **Primary Accent (`accent`)** | `#EE5B00` | Primary CTAs, active tabs/pills, scroll bar, kickers |
| **Primary Ink (`on-surface`)** | `#EEF2F8` | Headings, body copy, high-contrast labels |
| **Muted Ink (`secondary`)** | `#B8C7E0` | Metadata, table headers, subtitles, secondary cues |
| **Success (`emerald-bright`)** | `#34D399` | Completed badges, enrolled status, strong password |

---

## 2. Typography Scale & Hierarchy

- **Display / Headings:** `Bitter` / `Plus Jakarta Sans` — `28px–42px` hero/section titles, `18px–21px` card/panel headings, tight display tracking, left-aligned.
- **Body Copy:** `Red Hat Text` / `Inter` — `15px–16px`, `line-height: 1.5–1.65`, reading flow constrained to `max-width: 70ch`.
- **Code / IDs / Audit JSON:** `Spline Sans Mono` / monospace — `12px–13px`.
- **Eyebrows / Kickers:** `12px–13px`, uppercase, `letter-spacing: 0.1em–0.14em`.

---

## 3. GPU-Composited Motion Rules (Japanese *Ma* Aesthetic)

1. **Accessibility First:** Root wrapped in `<MotionConfig reducedMotion="user">`.
2. **Never Stuck Invisible:** Every `whileInView` reveal MUST use `viewport={{ once: true, amount: "some" }}`.
3. **GPU-Only Properties:** Animate strictly `transform` (`x`, `y`, `scale`, `rotate`, `scaleX`) and `opacity` — never `width`, `top`, `left`, or `box-shadow` in high-frequency scroll loops.
4. **Easing & Timing:** Calm deceleration `[0.22, 1, 0.36, 1]` (`200ms–450ms`); zero bouncy springs.
5. **Non-Blocking Decorative Layers:** All ambient halos, waterfall streaks, light rays, passing birds, deer scene, and checkmark burst sparks MUST be `pointer-events-none` and `aria-hidden="true"`.
6. **Navigation Hygiene:** Scroll position resets to `{ top: 0, left: 0, behavior: 'instant' }` on every top-level route, course, or Studio tab change.

---

## 4. Modular Component Boundaries

| Module / Boundary | Responsibility |
| :--- | :--- |
| **`StoreProvider` (`src/store.tsx`)** | 19-table repository, RBAC guards, audit logging (swappable for Phase 2 REST client) |
| **`PublicCatalog` & `CatalogCard`** | Hero typography (`MaskedTitle`, `WordStagger`), expandable search + quick-match dropdown, `layoutId` filter pills, bento grid |
| **`CourseDetail` & `FullscreenViewer`** | Sliding `layoutId` tabs, `scaleX` progress bar + `AnimatedCounter`, `AnimatePresence` syllabus accordion, directional lesson stepping, `CompletionCheckBadge` |
| **`MyLearning` & `CourseCreatureStage`** | Multi-stage scroll story, `ScrollReactiveDeer`, interactive medallion carousel + focal creature stage, milestones & `ScallopedSealBadge` |
| **`Studio` & `SettingsPanel`** | Role-governed sidebar, `Overview`, `Programs`/`Courses`/`Grades`, `People`/`Batches`/`Clients`, `Account & Security` + `Audit Trail Inspector` |
| **`LockoutOverlay`** | Full-screen blur lock card, password verification, shake feedback, logout fallback |

---

## 5. Debugging Diagnostics & Testability Plan

- **Unit Tests (Vitest / Pytest):**
  - RBAC permission matrix (`PROGRAM_MANAGER`, `TRAINER_COORDINATOR` zero-`PATCH`, `TRAINER`, `STUDENT`).
  - Course lifecycle guards (`DRAFT` vs `PUBLISHED`, soft unenrollment `INACTIVE` preserving progress).
  - Pydantic schema validation and `LLMProvider` mock routing.
- **Integration Tests:**
  - FastAPI `TestClient` against ephemeral PostgreSQL with `BEFORE UPDATE` triggers and `audit_logs` append verification.
  - `USER_NOT_FOUND` SSO rejection and `Idempotency-Key` deduplication.
- **E2E Tests (Playwright):**
  - Default `STUDENT` entry -> Explore Catalog -> Search & Filter -> Enroll -> Complete Lesson (verify checkmark burst + `AnimatedCounter` + `scaleX` bar) -> Verify scroll-to-top on navigation.
  - Role switch to `PROGRAM_MANAGER` -> Verify `Audit Trail`, `Account & Security`, password update -> `LockoutOverlay` wrong-password shake -> valid unlock.
  - Visual & accessibility check: zero elements stuck at `opacity: 0`, zero console/page errors, `reducedMotion: "reduce"` respected.
