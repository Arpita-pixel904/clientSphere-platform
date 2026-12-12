# Assessment 05 — Workflow Automation Engine & Event-Driven Rules

## Architecture & Safety Guarantees
- **Declarative Condition-Action Engine:** Rules evaluate operators (`EQ`, `NEQ`, `GT`, `GTE`, `LT`, `LTE`, `CONTAINS`) against CRM entity payloads and execute `CREATE_TASK`, `ASSIGN_OWNER`, or `SEND_NOTIFICATION` actions.
- **Infinite Loop & Idempotency Guards:** Enforces `MAX_RECURSION_DEPTH = 3` and tracks `eventKey` signatures so cascading updates never trigger runaway loops.
- **Execution Audit Trail:** Every workflow evaluation is persisted in `workflowExecutions` and `auditLogs` for full operational observability.