# Assessment 14 — Production Cloud Deployment (Render + Vercel)

## Cloud Topology
- **Backend & Analytics Microservices (Render):** Managed via root `render.yaml` Blueprint (`clientsphere-backend` on Node runtime and `clientsphere-analytics` on Python runtime) with `/health` zero-downtime checks and auto-generated secrets.
- **Frontend Web App (Vercel):** Configured via `frontend/vercel.json` with hardened security headers (`X-Frame-Options`, `X-Content-Type-Options`) and `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_ANALYTICS_URL` environment bindings.