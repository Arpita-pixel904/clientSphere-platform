# Assessment 13 — CI/CD Pipeline & Automated Quality Gates

## Pipeline Architecture
- **Parallel CI Matrix (`.github/workflows/ci.yml`):** Executes Prisma schema validation + Jest API tests, FastAPI Pytest suite, and Next.js production builds in parallel on every push/PR to `main`, gated by `docker compose config` verification.
- **Automated Deployment Workflow (`.github/workflows/cd-deploy.yml`):** Fires only after `ClientSphere CI Quality Gates` completes with `success` on `main`, invoking Render and Vercel webhook secrets safely.
- **Cross-Service Smoke Runner (`infra/smoke-test.mjs`):** Validates live end-to-end health, JWT auth, OpenAPI contracts, FastAPI forecasting, and Next.js rendering.