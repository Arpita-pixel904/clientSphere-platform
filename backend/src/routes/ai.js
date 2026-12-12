import { Router } from "express";
import { z } from "zod";
import { aiCopilotSchema } from "../validators/crmSchemas.js";
import { runCrmCopilot } from "../services/llmOrchestrator.js";
import {
  ingestKnowledgeDocument,
  listKnowledgeDocuments,
  searchKnowledgeBase,
} from "../services/ragKnowledgeBase.js";
import { assessDealRisk, runAgenticWorkflow } from "../services/aiAgentService.js";
import { requireRole } from "../middleware/auth.js";

const router = Router();

const kbCreateSchema = z.object({
  title: z.string().min(3),
  category: z.string().default("GENERAL"),
  content: z.string().min(10),
});

const agentSchema = z.object({
  prompt: z.string().min(2),
  dealId: z.string().optional(),
  confirmAction: z.boolean().default(false),
});

router.post("/copilot", async (req, res, next) => {
  try {
    const payload = aiCopilotSchema.parse(req.body);
    const result = await runCrmCopilot(payload);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

router.get("/knowledge", (req, res) => {
  const { q } = req.query;
  if (q) {
    return res.json({ data: searchKnowledgeBase(String(q), 3) });
  }
  res.json({ data: listKnowledgeDocuments() });
});

router.post("/knowledge", requireRole("ADMIN", "SALES_MANAGER"), (req, res, next) => {
  try {
    const payload = kbCreateSchema.parse(req.body);
    const doc = ingestKnowledgeDocument(payload);
    res.status(201).json({ data: doc });
  } catch (err) {
    next(err);
  }
});

router.get("/deals/:id/risk", (req, res) => {
  const report = assessDealRisk(req.params.id);
  if (!report) {
    return res.status(404).json({ error: "Opportunity not found" });
  }
  res.json({ data: report });
});

router.post("/agent", (req, res, next) => {
  try {
    const payload = agentSchema.parse(req.body);
    const result = runAgenticWorkflow({
      ...payload,
      actorId: req.user.id,
    });
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

export default router;