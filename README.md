# ClientSphere — Enterprise CRM, Sales Pipeline & Workflow Automation Platform

Enterprise CRM, Revenue Forecasting, and Workflow Automation platform built with **Next.js 14 (App Router, TypeScript, Tailwind CSS)**, **Node.js/Express**, **Python/FastAPI**, **PostgreSQL (Prisma)**, **Redis**, and **Docker**.

- **GitHub Repository:** [github.com/Arpita-pixel904/clientSphere-platform](https://github.com/Arpita-pixel904/clientSphere-platform)
- **Live Frontend URL (Vercel):** `https://client-sphere-platform.vercel.app` *(Update with your exact Vercel URL after clicking Deploy)*
- **Live Backend API & Swagger Docs (Render):** `https://clientsphere-backend.onrender.com/api/observability/docs`
- **Live Analytics Service (Render):** `https://clientsphere-analytics.onrender.com/docs`

---

## Completed Assessments (15 / 15)

- [x] **Assessment 01 — CRM Domain Model & Core UI:** PostgreSQL/Prisma schema with many-to-many relationships (`Lead`, `Contact`, `Company`, `Opportunity`, `Activity`, `AuditLog`), Next.js CRM views, Pipeline Kanban board, Activity Timeline, and grounded AI CRM Assistant drawer.
- [x] **Assessment 02 — CRM Backend APIs & LLM Orchestration:** Modular Express REST APIs with Zod validation, idempotent lead-to-deal conversion (`POST /api/leads/:id/convert`), audit logging, grounded LLM copilot with deterministic fallback, and Jest + Supertest test suite.
- [x] **Assessment 03 — Authentication, RBAC & Team-Level Permissions:** JWT auth (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`), bcrypt password hashing, 5-tier RBAC (`ADMIN`, `SALES_MANAGER`, `SALES_REP`, `MARKETING_USER`, `SUPPORT_USER`), team/owner record isolation, and RBAC test suite.
- [x] **Assessment 04 — Sales Pipeline Analytics & Forecasting Service:** Python/FastAPI microservice computing stage conversion funnels, bottleneck detection, weighted/committed revenue forecasts, daily sales velocity, rep leaderboards, and Pytest suite.
- [x] **Assessment 05 — Workflow Automation Engine & Event-Driven Rules:** Declarative rule evaluator (`LEAD_CREATED`, `LEAD_QUALIFIED`, `DEAL_STAGE_CHANGED`, `DEAL_WON`), automated task/notification actions, recursion depth & idempotency guards, and workflow tests.
- [x] **Assessment 06 — Redis Caching, Token Denylist & Rate Limiting:** Redis cache-aside middleware with automatic invalidation and in-memory TTL fallback, JWT logout denylist (`POST /api/auth/logout`), and tiered rate limiters for Auth and AI endpoints.
- [x] **Assessment 07 — Asynchronous Background Workers & Webhook Integrations:** Background job queue with retry & Dead-Letter Queue (DLQ), bulk email campaign dispatcher, and HMAC-SHA256 signed outbound/inbound webhooks with replay protection.
- [x] **Assessment 08 — Full-Stack Frontend Integration:** Next.js AuthContext with role switcher, live integration with Express REST APIs & FastAPI Analytics service, `/analytics` forecasting dashboard, and `/workflows` campaign console.
- [x] **Assessment 09 — RAG Knowledge Base, Deal Risk Scoring & AI Agentic Tool-Calling:** Playbook RAG retrieval with citations, explainable deal risk scoring (`GET /api/ai/deals/:id/risk`), and human-in-the-loop agentic tool execution (`POST /api/ai/agent`).
- [x] **Assessment 10 — Data Import/Export, Deduplication & Audit Governance:** Bulk CSV/JSON lead import with deduplication strategies (`SKIP`/`MERGE`), primary-secondary contact merging, RBAC-scoped CSV/JSON exports, and audit log filtering.
- [x] **Assessment 11 — OpenAPI / Swagger Docs, Correlation IDs & Observability:** `X-Request-Id` correlation middleware, operational latency/status metrics (`/api/observability/metrics`), subsystem readiness probe (`/ready`), and interactive Swagger UI (`/api/observability/docs`).
- [x] **Assessment 12 — Docker Multi-Service Containerization:** Multi-stage Dockerfiles for Frontend, Backend, and FastAPI Analytics plus 5-service `docker-compose.yml` with PostgreSQL 16, Redis 7, and healthcheck dependency ordering.
- [x] **Assessment 13 — CI/CD Pipeline & Automated Quality Gates:** GitHub Actions CI matrix (Jest, Pytest, Next.js build, Docker Compose validation), post-CI CD webhook workflow, and cross-service smoke test script.
- [x] **Assessment 14 — Production Cloud Deployment Configs:** Render Blueprint (`render.yaml`) for Express & FastAPI services, Vercel production config (`frontend/vercel.json`), and configurable `ALLOWED_ORIGINS` CORS hardening.
- [x] **Assessment 15 — Capstone Verification & Production Sign-Off:** End-to-end CRM lifecycle test suite (`capstoneE2E.test.js`), production runbook, and live cloud deployment verification.

---

## Architecture & Repository Layout

```text
clientsphere-platform/
├── .github/workflows/        # GitHub Actions CI & CD pipelines
├── frontend/                 # Next.js 14 App Router UI + Dockerfile + vercel.json
├── backend/                  # Express REST APIs, RBAC, Workflows, Redis, Workers, AI, Governance & 9 Jest Suites
├── analytics-service/        # Python FastAPI Pipeline Analytics, Forecasting, Dockerfile & Pytest Suite
├── infra/                    # Cross-service smoke test script
├── docs/                     # Assessment 01–15 architecture & design documentation
├── docker-compose.yml        # Full 5-service production container stack
├── render.yaml               # Render Blueprint for Backend & Analytics deployment
└── README.md