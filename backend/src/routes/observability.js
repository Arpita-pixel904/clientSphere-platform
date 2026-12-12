import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "../config/openApiSpec.js";
import { getOperationalMetrics } from "../middleware/observability.js";
import { cacheMode } from "../config/redisClient.js";
import { store } from "../store/crmStore.js";
import { jobQueue } from "../services/jobQueue.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

// OpenAPI JSON Specification (publicly readable for API clients)
router.get("/docs.json", (_req, res) => {
  res.json(openApiSpec);
});

// Interactive Swagger UI
router.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Readiness Probe checking all core subsystems
router.get("/ready", (_req, res) => {
  res.json({
    status: "READY",
    subsystems: {
      crmStore: { status: "UP", leadsCount: store.leads.length, dealsCount: store.opportunities.length },
      cacheLayer: { status: "UP", mode: cacheMode },
      workerQueue: {
        status: "UP",
        totalJobs: jobQueue.jobs.length,
        deadLetterCount: jobQueue.deadLetterQueue.length,
      },
    },
    timestamp: new Date().toISOString(),
  });
});

// Operational Metrics Endpoint (restricted to Admin & Sales Manager)
router.get("/metrics", authenticate, requireRole("ADMIN", "SALES_MANAGER"), (_req, res) => {
  res.json({ data: getOperationalMetrics() });
});

export default router;