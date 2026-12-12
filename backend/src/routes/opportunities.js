import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";
import { opportunityCreateSchema, opportunityUpdateSchema } from "../validators/crmSchemas.js";
import { canAccessRecord, filterRecordsByScope, requireRole } from "../middleware/auth.js";
import { dispatchWorkflowEvent } from "../services/workflowEngine.js";

const router = Router();

router.get("/", (req, res) => {
  const { stage } = req.query;
  let deals = filterRecordsByScope(req.user, [...store.opportunities]);
  if (stage) deals = deals.filter((d) => d.stage === stage);
  res.json({ data: deals, meta: { total: deals.length } });
});

router.post("/", requireRole("ADMIN", "SALES_MANAGER", "SALES_REP"), (req, res, next) => {
  try {
    const payload = opportunityCreateSchema.parse(req.body);
    const deal = {
      id: `op-${uuidv4().slice(0, 8)}`,
      ...payload,
      ownerId: req.user.role === "SALES_REP" ? req.user.id : payload.ownerId || req.user.id,
      teamId: req.user.teamId || "team-west",
      createdAt: new Date().toISOString(),
    };
    store.opportunities.unshift(deal);
    logAudit({ entityType: "OPPORTUNITY", entityId: deal.id, action: "CREATED", actorId: req.user.id });
    res.status(201).json({ data: deal });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", requireRole("ADMIN", "SALES_MANAGER", "SALES_REP"), (req, res, next) => {
  try {
    const idx = store.opportunities.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Opportunity not found" });

    if (!canAccessRecord(req.user, store.opportunities[idx])) {
      return res
        .status(403)
        .json({ error: "Forbidden: Opportunity outside your ownership or team scope" });
    }

    const prevStage = store.opportunities[idx].stage;
    const updates = opportunityUpdateSchema.parse(req.body);
    if (updates.stage === "CLOSED_WON" && updates.probability === undefined) {
      updates.probability = 100;
    }

    store.opportunities[idx] = { ...store.opportunities[idx], ...updates };
    logAudit({
      entityType: "OPPORTUNITY",
      entityId: req.params.id,
      action: "UPDATED",
      actorId: req.user.id,
      metadata: updates,
    });

    let triggeredWorkflows = [];
    if (updates.stage && updates.stage !== prevStage) {
      triggeredWorkflows = dispatchWorkflowEvent({
        eventType: "DEAL_STAGE_CHANGED",
        entity: store.opportunities[idx],
        actorId: req.user.id,
      });

      if (updates.stage === "CLOSED_WON") {
        triggeredWorkflows.push(
          ...dispatchWorkflowEvent({
            eventType: "DEAL_WON",
            entity: store.opportunities[idx],
            actorId: req.user.id,
          })
        );
      }
    }

    res.json({ data: store.opportunities[idx], triggeredWorkflows });
  } catch (err) {
    next(err);
  }
});

export default router;