export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "ClientSphere Enterprise CRM API",
    version: "1.0.0",
    description:
      "RESTful API for ClientSphere CRM, RBAC, Workflow Automation, Redis Caching, Background Workers, RAG AI Copilot, and Data Governance.",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local Development Server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": {
      get: {
        summary: "Liveness Health Check",
        security: [],
        responses: { "200": { description: "Service is alive" } },
      },
    },
    "/api/auth/login": {
      post: {
        summary: "Authenticate user and issue JWT",
        security: [],
        responses: {
          "200": { description: "JWT token and user profile" },
          "401": { description: "Invalid credentials" },
        },
      },
    },
    "/api/leads": {
      get: { summary: "List RBAC-scoped leads with pagination & search", responses: { "200": { description: "Paginated leads" } } },
      post: { summary: "Create lead and trigger workflow rules", responses: { "201": { description: "Lead created" } } },
    },
    "/api/leads/{id}/convert": {
      post: {
        summary: "Idempotently convert lead into Company, Contact & Opportunity",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "201": { description: "Lead converted" },
          "200": { description: "Already converted (idempotent)" },
        },
      },
    },
    "/api/opportunities": {
      get: { summary: "List RBAC-scoped deals (Redis cached)", responses: { "200": { description: "Deals list" } } },
      post: { summary: "Create new opportunity", responses: { "201": { description: "Opportunity created" } } },
    },
    "/api/workflows": {
      get: { summary: "List workflow automation rules", responses: { "200": { description: "Workflow rules" } } },
      post: { summary: "Create event-driven workflow rule", responses: { "201": { description: "Rule created" } } },
    },
    "/api/ai/copilot": {
      post: { summary: "Grounded CRM AI Copilot with deterministic fallback", responses: { "200": { description: "AI summary & citations" } } },
    },
    "/api/ai/agent": {
      post: { summary: "Human-in-the-loop agentic CRM tool execution", responses: { "200": { description: "Confirmation prompt or tool execution result" } } },
    },
    "/api/governance/leads/import": {
      post: { summary: "Bulk CSV/JSON lead import with deduplication", responses: { "201": { description: "Import summary" } } },
    },
    "/api/observability/metrics": {
      get: { summary: "Operational latency, request count, and status metrics", responses: { "200": { description: "Metrics snapshot" } } },
    },
  },
};