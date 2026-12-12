import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { store, logAudit } from "../store/crmStore.js";
import { requireRole } from "../middleware/auth.js";
import { dispatchWorkflowEvent } from "../services/workflowEngine.js";

const router = Router();

const ruleSchema = z.object({
  name: z.string().min(3),
  triggerEvent: z.enum(["LEAD_CREATED", "LEAD_QUALIFIED", "DEAL_STAGE_CHANGED", "DEAL_WON"]),
  active: z.boolean().default(true),
  conditions: z
    .array(
      z.object({
        field: z.string().min(1),
        operator: z.enum(["EQ", "NEQ", "GT", "GTE", "LT", "LTE", "CONTAINS"]),
        value: z.union([z.string(), z.number(), z.boolean()]),
      })
    )
    .default([]),
  actions: z
    .array(
      z.object({
        type: z.enum(["CREATE_TASK", "ASSIGN_OWNER", "SEND_NOTIFICATION"]),
        subject: z.string().optional(),
        notes: z.string().optional(),
        ownerId: z.string().optional(),
        recipientId: z.string().optional(),
        message: z.string().optional(),
      })
    )
    .min(1),
});

router.get("/", (_req, res) => {
  res.json({ data: store.workflowRules, meta: { total: store.workflowRules.length } });
});

router.post("/", requireRole("ADMIN", "SALES_MANAGER"), (req, res, next) => {
  try {
    const payload = ruleSchema.parse(req.body);
    const rule = {
      id: `wf-${uuidv4().slice(0, 8)}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    store.workflowRules.unshift(rule);
    logAudit({ entityType: "WORKFLOW", entityId: rule.id, action: "CREATED", actorId: req.user.id });
    res.status(201).json({ data: rule });
  } catch (err) {
    next(err);
  }
});

router.get("/executions", (_req, res) => {
  res.json({
    data: store.workflowExecutions,
    notifications: store.notifications,
  });
});

// Manual simulation/test endpoint for workflow rules
router.post("/simulate", requireRole("ADMIN", "SALES_MANAGER"), (req, res) => {
  const { eventType, entity, depth = 0 } = req.body;
  const executions = dispatchWorkflowEvent({
    eventType,
    entity,
    actorId: req.user.id,
    depth,
  });
  res.json({ data: executions });
});

export default router;