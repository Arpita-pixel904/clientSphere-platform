import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";
import { activityCreateSchema } from "../validators/crmSchemas.js";

const router = Router();

router.get("/", (req, res) => {
  const { opportunityId, leadId } = req.query;
  let items = [...store.activities];
  if (opportunityId) items = items.filter((a) => a.opportunityId === opportunityId);
  if (leadId) items = items.filter((a) => a.leadId === leadId);
  res.json({ data: items, meta: { total: items.length } });
});

router.post("/", (req, res, next) => {
  try {
    const payload = activityCreateSchema.parse(req.body);
    const activity = {
      id: `ac-${uuidv4().slice(0, 8)}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    store.activities.unshift(activity);
    logAudit({ entityType: "ACTIVITY", entityId: activity.id, action: "CREATED" });
    res.status(201).json({ data: activity });
  } catch (err) {
    next(err);
  }
});

export default router;