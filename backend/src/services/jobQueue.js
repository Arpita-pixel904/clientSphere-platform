import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";

const processedWebhookIds = new Set();

class BackgroundJobQueue {
  constructor() {
    this.jobs = [];
    this.deadLetterQueue = [];
    this.handlers = new Map();
  }

  registerHandler(type, handlerFn) {
    this.handlers.set(type, handlerFn);
  }

  enqueue(type, payload, { maxRetries = 3 } = {}) {
    const job = {
      id: `job-${uuidv4().slice(0, 8)}`,
      type,
      payload,
      status: "QUEUED",
      attempts: 0,
      maxRetries,
      lastError: null,
      result: null,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    this.jobs.unshift(job);
    return job;
  }

  async processJob(job) {
    const handler = this.handlers.get(job.type);
    if (!handler) {
      job.status = "FAILED";
      job.lastError = `No handler registered for job type '${job.type}'`;
      this.deadLetterQueue.unshift(job);
      return job;
    }

    while (job.attempts < job.maxRetries) {
      job.attempts += 1;
      job.status = "PROCESSING";
      try {
        const result = await handler(job.payload, job);
        job.status = "COMPLETED";
        job.result = result;
        job.completedAt = new Date().toISOString();
        return job;
      } catch (err) {
        job.lastError = err.message || "Worker execution error";
        if (job.attempts >= job.maxRetries) {
          job.status = "DEAD_LETTER";
          job.completedAt = new Date().toISOString();
          this.deadLetterQueue.unshift(job);
          return job;
        }
      }
    }
    return job;
  }

  async drainAll() {
    const queued = this.jobs.filter((j) => j.status === "QUEUED");
    for (const job of queued) {
      await this.processJob(job);
    }
    return {
      processedCount: queued.length,
      deadLetterCount: this.deadLetterQueue.length,
    };
  }

  reset() {
    this.jobs = [];
    this.deadLetterQueue = [];
    processedWebhookIds.clear();
  }
}

export const jobQueue = new BackgroundJobQueue();

// Register default background workers
jobQueue.registerHandler("EMAIL_CAMPAIGN_SEND", async (payload) => {
  if (payload.simulateFailure) {
    throw new Error("SMTP upstream gateway timeout");
  }

  const { campaignId, subject, bodyTemplate, recipients } = payload;
  const deliveries = recipients.map((r) => ({
    recipientEmail: r.email,
    personalizedSubject: subject.replace("{{firstName}}", r.firstName || "Partner"),
    preview: bodyTemplate.replace("{{firstName}}", r.firstName || "Partner"),
    status: "SENT",
    sentAt: new Date().toISOString(),
  }));

  logAudit({
    entityType: "CAMPAIGN",
    entityId: campaignId,
    action: "BATCH_SENT",
    metadata: { recipientCount: deliveries.length },
  });

  return { campaignId, deliveredCount: deliveries.length, deliveries };
});

jobQueue.registerHandler("WEBHOOK_DELIVERY", async (payload) => {
  if (payload.simulateFailure) {
    throw new Error("Target webhook endpoint returned 503");
  }

  const { targetUrl, event, data, secret } = payload;
  const rawBody = JSON.stringify({ event, data, timestamp: new Date().toISOString() });
  const signature = crypto
    .createHmac("sha256", secret || "clientsphere-webhook-secret")
    .update(rawBody)
    .digest("hex");

  return {
    delivered: true,
    targetUrl,
    event,
    signatureHeader: `sha256=${signature}`,
  };
});

export function signWebhookPayload(payloadObj, secret = "clientsphere-webhook-secret") {
  return crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(payloadObj))
    .digest("hex");
}

export function isDuplicateWebhookEvent(deliveryId) {
  if (!deliveryId) return false;
  if (processedWebhookIds.has(deliveryId)) return true;
  processedWebhookIds.add(deliveryId);
  return false;
}