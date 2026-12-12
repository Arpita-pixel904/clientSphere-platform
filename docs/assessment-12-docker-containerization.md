# Assessment 12 — Docker Multi-Service Containerization

## Container Orchestration Architecture
- **5-Service Compose Topology:** Orchestrates `postgres` (PostgreSQL 16), `redis` (Redis 7), `backend` (Node.js/Express), `analytics-service` (Python/FastAPI), and `frontend` (Next.js 14) on an isolated Docker bridge network.
- **Startup Dependency Ordering:** Uses healthchecks (`pg_isready`, `redis-cli ping`, HTTP `/health`) with `depends_on: condition: service_healthy` so application containers boot only after stateful backing services are ready.
- **Multi-Stage Next.js Build:** Separates dependency installation, production bundle compilation, and runtime execution to keep image footprint minimal.