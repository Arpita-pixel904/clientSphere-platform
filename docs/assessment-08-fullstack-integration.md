# Assessment 08 — Full-Stack Frontend Integration

## Integration Architecture
- **Unified API Client (`apiClient.ts`):** Routes transactional CRM requests to Node.js/Express (`:5000`) with Bearer JWT headers and forecasting requests to Python/FastAPI (`:8000`).
- **Role-Aware Auth Context (`AuthContext.tsx`):** Supports live JWT login/logout against Express RBAC endpoints with seamless offline fallback so the UI stays functional during standalone frontend demos.
- **Analytics & Workflows Dashboards:** Added `/analytics` (weighted forecast, committed revenue, daily pipeline velocity, rep leaderboard) and `/workflows` (active event rules and async email campaign launcher).