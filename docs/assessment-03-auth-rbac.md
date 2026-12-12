# Assessment 03 — Authentication, RBAC & Team-Level Permissions

## Security & Access Control Model
- **JWT Authentication:** Stateless Bearer tokens signed with `jsonwebtoken` and credentials hashed with `bcryptjs` (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`).
- **Role-Based Access Control (`requireRole`):**
  - `ADMIN`: Full global read/write access across teams.
  - `SALES_MANAGER`: Read/write access scoped to all records belonging to their `teamId`.
  - `SALES_REP`: Read/write access restricted to records where `ownerId === user.id`.
  - `MARKETING_USER`: Team-scoped lead creation and updates; restricted from closing opportunities.
  - `SUPPORT_USER`: Global read-only (`GET`) access; blocked (`403 Forbidden`) from mutating CRM entities.