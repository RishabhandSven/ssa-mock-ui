# 02 — System Architecture: Subhanu Skill Academy (SSA) LMS Portal

> **Hosting Target:** Firebase Hosting (`dev-aira-professionals-lms` · site `roy-lms-ssa`)  
> **Backend Target (Phase 2):** FastAPI on Google Cloud Run (`asia-south1`)  
> **Database Target (Phase 2):** Cloud SQL PostgreSQL 15 (`dev-common-db-511014:asia-south1:dev-common-db`)

---

## 1. End-to-End Architecture Diagram

```mermaid
flowchart LR
    U["User Browser (Student / Trainer / Coordinator / PM)"]
    FH["Firebase Hosting\nProject: dev-aira-professionals-lms\nSite: roy-lms-ssa\nReact 19 + Vite + Tailwind + Framer Motion"]
    FA["Firebase Auth\ndev-aira-professionals-lms.firebaseapp.com"]
    CR["Google Cloud Run (asia-south1)\nFastAPI Modular Routers\nmin=0, max=1, cpu-throttling=true"]
    DB[("Cloud SQL PostgreSQL 15\ndev-common-db-511014:asia-south1:dev-common-db\nDB: dev-internship-assessment")]
    ST["Firebase Storage\ndev-aira-professionals-lms.firebasestorage.app"]
    CCE["CCE Integration Seam\n(Phase 2 Evaluation Module)"]
    LLM["Abstract LLMProvider\nLocal: Groq API (GROQ_API_KEY)\nGCP: Default Gemini (ADK / Vertex AI)"]

    U --> FH
    U --> FA
    FH -- "Phase 1: 19-table localStorage" --> FH
    FH -- "Phase 2: /api/** rewrite + Bearer ID Token" --> CR
    CR -- "Verify JWT" --> FA
    CR -- "Unix socket /cloudsql/...\npool_size=3, max_overflow=2" --> DB
    CR --> ST
    CR -. "Phase 2" .-> CCE
    CR --> LLM
```

---

## 2. Deployment & Cost-Optimization Constraints

### Exclusive Firebase Configuration
| Parameter | Canonical Value |
| :--- | :--- |
| **Firebase Project ID** | `dev-aira-professionals-lms` |
| **App Nickname & Hosting Site** | `roy-lms-ssa` |
| **Auth Domain** | `dev-aira-professionals-lms.firebaseapp.com` |
| **Storage Bucket** | `dev-aira-professionals-lms.firebasestorage.app` |

> **Rule:** Legacy StellarX Firebase URLs must never be referenced as deployment or auth targets.

### Cloud Run Single-Instance & Scale-to-Zero Governance
To keep non-production and early-stage operational costs near zero:
- `min-instances = 0` (scale-to-zero when idle)
- `max-instances = 1` (strict single-instance cap)
- `cpu-throttling = true` (CPU allocated strictly during active HTTP request handling)
- **Architectural Consequence:** No fire-and-forget post-response background threads or in-memory cron jobs. All audit log writes, validation, and CCE webhook dispatches must complete synchronously (or via `async`/`await`) before returning the HTTP response.

### Database Connection Pooling (Cloud SQL Unix Socket)
- **Socket Path:** `/cloudsql/dev-common-db-511014:asia-south1:dev-common-db`
- **Database:** `dev-internship-assessment`
- **User:** `postgres` (password injected strictly via Google Secret Manager / `.env`; never committed or hardcoded)
- **SQLAlchemy / `asyncpg` Pool:** `pool_size=3`, `max_overflow=2`, `pool_pre_ping=True`, `pool_recycle=1800` — sized for single-instance Cloud Run concurrency without exhausting Cloud SQL connection limits on cold starts.

---

## 3. AI / LLM & Agent Routing Architecture

All AI-assisted workflows (quiz hints, assignment rubric assistance, study summaries, CCE analytics) route through a single abstract `LLMProvider` interface in the backend:
- **Local Development & Testing (`LLM_ENV=local`):** Uses **Groq API** (`GROQ_API_KEY`) for fast, low-latency local iteration.
- **Deployed Google Cloud Ecosystem (`LLM_ENV=gcp`):** Uses the **Default Gemini model** via Google ADK / Vertex AI / Gemini SDK, authenticated via Cloud Run's Workload Identity / Service Account.
- **Swappability:** Switching providers requires only environment variable changes — zero changes to domain routers or frontend components.

---

## 4. Observability, Structured Logging & Testability Hooks

- **Correlation ID (`X-Correlation-ID`):** Every incoming `/api/**` request generates or propagates a UUID `correlationId`, attached to:
  - Structured JSON logs (Cloud Logging compatible: `severity`, `correlationId`, `actorId`, `role`, `route`, `latencyMs`).
  - API response `meta.correlationId` envelope.
  - `audit_logs` records for end-to-end traceability.
- **Health & Readiness:** `GET /api/health` verifies process liveness and lightweight DB connectivity (`SELECT 1`) without leaking secrets.
- **Testability Seams:**
  - Frontend `StoreProvider` (`src/store.tsx`) exposes a clean repository boundary so Phase 2 can swap `localStorage` persistence for `fetch('/api/...')` without rewriting UI components.
  - Backend FastAPI routers use `Depends(...)` for DB sessions, Auth verification, and `LLMProvider`, enabling fast isolated unit tests with mock dependencies.
