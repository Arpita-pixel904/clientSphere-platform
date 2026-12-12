import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { store, logAudit } from "../store/crmStore.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import {
  isDuplicateWebhookEvent,
  jobQueue,
  signWebhookPayload,
} from "../services/jobQueue.js";

const router = Router();

const campaignSchema = z.object({
  name: z.string().min(3),
  subject: z.string().min(3),
  bodyTemplate: z.string().min(5),
  targetStatus: z.enum(["ALL", "NEW", "CONTACTED", "QUALIFIED"]).default("ALL"),
  simulateFailure: z.boolean().optional(),
});

const outboundWebhookSchema = z.object({
  targetUrl: z.string().url(),
  event: z.string().min(2),
  data: z.record(z.any()).default({}),
  simulateFailure: z.boolean().optional(),
});

const inboundLeadSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  companyName: z.string().optional(),
  score: z.number().int().min(0).max(100).default(75),
});

// Enqueue & process a bulk email campaign asynchronously
router.post(
  "/campaigns",
  authenticate,
  requireRole("ADMIN", "SALES_MANAGER", "MARKETING_USER"),
  async (req, res, next) => {
    try {
      const payload = campaignSchema.parse(req.body);
      const recipients =
        payload.targetStatus === "ALL"
          ? store.leads
          : store.leads.filter((l) => l.status === payload.targetStatus);

      const campaignId = `cmp-${uuidv4().slice(0, 8)}`;
      const job = jobQueue.enqueue("EMAIL_CAMPAIGN_SEND", {
        campaignId,
        name: payload.name,
        subject: payload.subject,
        bodyTemplate: payload.bodyTemplate,
        recipients: recipients.map((r) => ({ email: r.email, firstName: r.firstName })),
        simulateFailure: payload.simulateFailure || false,
      });

      await jobQueue.drainAll();

      res.status(202).json({
        message: "Campaign job processed by background worker",
        job,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Dispatch signed outbound webhook via background worker
router.post(
  "/webhooks/dispatch",
  authenticate,
  requireRole("ADMIN", "SALES_MANAGER"),
  async (req, res, next) => {
    try {
      const payload = outboundWebhookSchema.parse(req.body);
      const job = jobQueue.enqueue("WEBHOOK_DELIVERY", {
        ...payload,
        secret: process.env.WEBHOOK_SECRET || "clientsphere-webhook-secret",
      });

      await jobQueue.drainAll();
      res.status(202).json({ job });
    } catch (err) {
      next(err);
    }
  }
);

// Public Inbound Webhook Receiver (HMAC-SHA256 verified + Idempotent)
router.post("/webhooks/inbound", (req, res, next) => {
  try {
    const signature = req.headers["x-clientsphere-signature"];
    const deliveryId = req.headers["x-delivery-id"];
    const secret = process.env.WEBHOOK_SECRET || "clientsphere-webhook-secret";

    const expectedSig = `sha256=${signWebhookPayload(req.body, secret)}`;
    if (!signature || signature !== expectedSig) {
      return res.status(401).json({ error: "Invalid HMAC webhook signature" });
    }

    if (deliveryId && isDuplicateWebhookEvent(String(deliveryId))) {
      return res.status(200).json({
        idempotent: true,
        message: "Duplicate webhook delivery ignored",
      });
    }

    const leadData = inboundLeadSchema.parse(req.body);
    const createdLead = {
      id: `ld-${uuidv4().slice(0, 8)}`,
      ...leadData,
      source: "Inbound Webhook",
      status: "NEW",
      ownerId: "usr-1",
      teamId: "team-west",
      convertedAt: null,
      convertedEntities: null,
      createdAt: new Date().toISOString(),
    };
    store.leads.unshift(createdLead);

    logAudit({
      entityType: "WEBHOOK",
      entityId: createdLead.id,
      action: "INBOUND_LEAD_INGESTED",
      metadata: { deliveryId: deliveryId || null },
    });

    res.status(201).json({ idempotent: false, data: createdLead });
  } catch (err) {
    next(err);
  }
});

// Inspect background jobs & dead-letter queue
router.get("/jobs", authenticate, requireRole("ADMIN", "SALES_MANAGER"), (_req, res) => {
  res.json({
    jobs: jobQueue.jobs,
    deadLetterQueue: jobQueue.deadLetterQueue,
  });
});

export default router;