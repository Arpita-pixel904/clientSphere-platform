import { Router } from "express";
import { aiCopilotSchema } from "../validators/crmSchemas.js";
import { runCrmCopilot } from "../services/llmOrchestrator.js";

const router = Router();

router.post("/copilot", async (req, res, next) => {
  try {
    const payload = aiCopilotSchema.parse(req.body);
    const result = await runCrmCopilot(payload);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

export default router;