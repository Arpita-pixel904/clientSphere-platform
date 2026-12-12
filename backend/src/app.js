import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRouter from "./routes/auth.js";
import leadsRouter from "./routes/leads.js";
import contactsRouter from "./routes/contacts.js";
import companiesRouter from "./routes/companies.js";
import opportunitiesRouter from "./routes/opportunities.js";
import activitiesRouter from "./routes/activities.js";
import aiRouter from "./routes/ai.js";
import workflowsRouter from "./routes/workflows.js";
import integrationsRouter from "./routes/integrations.js";
import governanceRouter from "./routes/governance.js";
import observabilityRouter from "./routes/observability.js";
import { authenticate } from "./middleware/auth.js";
import { cacheResponse, clearCacheOnMutation } from "./middleware/cacheMiddleware.js";
import { aiRateLimiter, apiGeneralLimiter } from "./middleware/rateLimiter.js";
import { requestObservability } from "./middleware/observability.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { cacheMode } from "./config/redisClient.js";

const app = express();

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : "*";

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: allowedOrigins === "*" ? "*" : allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(requestObservability);

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "clientsphere-backend",
    cacheBackend: cacheMode,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", apiGeneralLimiter);
app.use("/api/observability", observabilityRouter);
app.use("/api/auth", authRouter);
app.use("/api/leads", authenticate, clearCacheOnMutation("cache:leads"), cacheResponse("cache:leads", 30), leadsRouter);
app.use("/api/contacts", authenticate, contactsRouter);
app.use("/api/companies", authenticate, companiesRouter);
app.use(
  "/api/opportunities",
  authenticate,
  clearCacheOnMutation("cache:deals"),
  cacheResponse("cache:deals", 30),
  opportunitiesRouter
);
app.use("/api/activities", authenticate, activitiesRouter);
app.use("/api/ai", authenticate, aiRateLimiter, aiRouter);
app.use("/api/workflows", authenticate, workflowsRouter);
app.use("/api/integrations", integrationsRouter);
app.use("/api/governance", authenticate, governanceRouter);

app.use(errorHandler);

export default app;