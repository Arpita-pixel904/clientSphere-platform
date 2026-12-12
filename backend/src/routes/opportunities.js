import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";
import { opportunityCreateSchema, opportunityUpdateSchema } from "../validators/crmSchemas.js";

const router = Router();

router.get("/", (req, res) => {
  const { stage } = req.query;
  let deals = [...store.opportunities];
  if (stage) {
    deals = deals.filter((d) => d.stage === stage);
  }
  res.json({ data: deals, meta: { total: deals.length } });
});

router.post("/", (req, res, next) => {
  try {
    const payload = opportunityCreateSchema.parse(req.body);
    const deal = {
      id: `op-${uuidv4().slice(0, 8)}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    store.opportunities.unshift(deal);
    logAudit({ entityType: "OPPORTUNITY", entityId: deal.id, action: "CREATED" });
    res.status(201).json({ data: deal });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", (req, res, next) => {
  try {
    const idx = store.opportunities.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Opportunity not found" });

    const updates = opportunityUpdateSchema.parse(req.body);
    if (updates.stage === "CLOSED_WON" && updates.probability === undefined) {
      updates.probability = 100;
    }
    store.opportunities[idx] = { ...store.opportunities[idx], ...updates };
    logAudit({ entityType: "OPPORTUNITY", entityId: req.params.id, action: "UPDATED", metadata: updates });
    res.json({ data: store.opportunities[idx] });
  } catch (err) {
    next(err);
  }
});

export default router;