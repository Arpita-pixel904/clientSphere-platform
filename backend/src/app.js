import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import leadsRouter from "./routes/leads.js";
import contactsRouter from "./routes/contacts.js";
import companiesRouter from "./routes/companies.js";
import opportunitiesRouter from "./routes/opportunities.js";
import activitiesRouter from "./routes/activities.js";
import aiRouter from "./routes/ai.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "clientsphere-backend", timestamp: new Date().toISOString() });
});

app.use("/api/leads", leadsRouter);
app.use("/api/contacts", contactsRouter);
app.use("/api/companies", companiesRouter);
app.use("/api/opportunities", opportunitiesRouter);
app.use("/api/activities", activitiesRouter);
app.use("/api/ai", aiRouter);

app.use(errorHandler);

export default app;