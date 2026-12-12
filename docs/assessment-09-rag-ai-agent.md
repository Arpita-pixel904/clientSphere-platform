# Assessment 09 — RAG Knowledge Base, Deal Risk Scoring & AI Agentic Tool-Calling

## AI Safety & Grounding Controls
- **Playbook RAG Retrieval (`ragKnowledgeBase.js`):** Indexes internal security, pricing, and sales playbooks so AI responses cite verified internal documents (`kb-001`..`kb-004`).
- **Deal Risk Scoring (`GET /api/ai/deals/:id/risk`):** Evaluates activity recency, stage, and deal size to surface explainable risk scores and mitigation playbooks.
- **Human-in-the-Loop Tool Guard (`POST /api/ai/agent`):** Mutating agent actions (`create_follow_up_task`) return `REQUIRES_CONFIRMATION` with proposed parameters first and only write to CRM storage when `confirmAction: true` is explicitly passed.