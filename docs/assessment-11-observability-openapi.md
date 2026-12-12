# Assessment 11 — OpenAPI Documentation, Correlation IDs & Observability

## Operational Telemetry & API Contracts
- **Request Correlation (`X-Request-Id`):** Every HTTP request receives or propagates a correlation ID header for distributed tracing across Express and FastAPI services.
- **Readiness & Metrics Probes:** `/api/observability/ready` checks CRM store, Redis cache layer, and worker queue health; `/api/observability/metrics` tracks request volume, HTTP status buckets, and average latency.
- **Interactive OpenAPI 3.0 Docs:** `/api/observability/docs` (Swagger UI) and `/api/observability/docs.json` expose live API contracts.