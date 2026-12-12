# Assessment 10 — Data Import/Export, Deduplication & Audit Governance

## Data Hygiene & Compliance Architecture
- **Configurable Bulk Import (`POST /api/governance/leads/import`):** Supports both CSV and JSON payloads with email normalization, row-level validation reporting, and `SKIP`, `MERGE`, or `CREATE_ANYWAY` deduplication strategies.
- **Contact Consolidation (`POST /api/governance/contacts/merge`):** Merges subsidiary company associations and re-links historical activities/opportunities onto the surviving primary contact.
- **RBAC-Scoped Export & Audit Trail:** Exports filter records through `filterRecordsByScope(req.user)` before streaming CSV/JSON and persist immutable `LEAD_EXPORT` entries in `auditLogs`.