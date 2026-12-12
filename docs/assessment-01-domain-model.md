# Assessment 01 — CRM Domain Model & Core UI

## Architecture Decisions
- **Relational Modeling (PostgreSQL + Prisma):** Normalized schema supporting explicit many-to-many relationships (`CompanyContact`, `OpportunityCompany`, `OpportunityContact`) so a single contact can represent multiple subsidiary accounts and multiple stakeholders can attach to one deal.
- **Pipeline & Timeline UX:** Built modular Next.js App Router views (`/leads`, `/contacts`, `/companies`, `/pipeline`) with stage progression controls and chronological activity tracking.
- **AI Copilot Extension:** Added `CrmAssistantDrawer` with grounded context responses and deterministic fallback so core CRM workflows remain 100% functional even when external LLM providers are unavailable.