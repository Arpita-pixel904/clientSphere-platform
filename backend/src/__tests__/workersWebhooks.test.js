import request from "supertest";
import app from "../app.js";
import { resetStore, store } from "../store/crmStore.js";
import { jobQueue, signWebhookPayload } from "../services/jobQueue.js";

let marketingToken;
let adminToken;

beforeEach(async () => {
  resetStore();
  jobQueue.reset();

  const mktRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "marketing@clientsphere.io", password: "Password@123" });
  marketingToken = mktRes.body.token;

  const admRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@clientsphere.io", password: "Password@123" });
  adminToken = admRes.body.token;
});

describe("Assessment 07 — Background Workers, Email Campaigns & Webhooks", () => {
  test("POST /api/integrations/campaigns enqueues and delivers personalized bulk emails", async () => {
    const res = await request(app)
      .post("/api/integrations/campaigns")
      .set("Authorization", `Bearer ${marketingToken}`)
      .send({
        name: "Q4 Enterprise Demo Invite",
        subject: "Hi {{firstName}}, scale your sales pipeline",
        bodyTemplate: "Hello {{firstName}}, book a live ClientSphere walkthrough.",
        targetStatus: "ALL",
      });

    expect(res.statusCode).toBe(202);
    expect(res.body.job.status).toBe("COMPLETED");
    expect(res.body.job.result.deliveredCount).toBe(2);
    expect(res.body.job.result.deliveries[0].personalizedSubject).toContain("Sneha");
  });

  test("Failed background jobs retry up to maxRetries and move to Dead-Letter Queue", async () => {
    const res = await request(app)
      .post("/api/integrations/webhooks/dispatch")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        targetUrl: "https://partner.example.com/hook",
        event: "deal.won",
        data: { dealId: "op-401" },
        simulateFailure: true,
      });

    expect(res.statusCode).toBe(202);
    expect(res.body.job.status).toBe("DEAD_LETTER");
    expect(res.body.job.attempts).toBe(3);
    expect(jobQueue.deadLetterQueue.length).toBe(1);
  });

  test("POST /api/integrations/webhooks/inbound validates HMAC signature and prevents duplicate deliveries", async () => {
    const body = {
      firstName: "Diya",
      lastName: "Sen",
      email: "diya@orbitlabs.in",
      companyName: "OrbitLabs",
      score: 88,
    };

    // Invalid signature -> 401
    const badRes = await request(app)
      .post("/api/integrations/webhooks/inbound")
      .set("x-clientsphere-signature", "sha256=invalid")
      .send(body);
    expect(badRes.statusCode).toBe(401);

    // Valid HMAC signature -> 201
    const validSig = `sha256=${signWebhookPayload(body)}`;
    const goodRes = await request(app)
      .post("/api/integrations/webhooks/inbound")
      .set("x-clientsphere-signature", validSig)
      .set("x-delivery-id", "deliv-9001")
      .send(body);
    expect(goodRes.statusCode).toBe(201);
    expect(store.leads[0].email).toBe("diya@orbitlabs.in");

    // Replay same deliveryId -> 200 idempotent
    const replayRes = await request(app)
      .post("/api/integrations/webhooks/inbound")
      .set("x-clientsphere-signature", validSig)
      .set("x-delivery-id", "deliv-9001")
      .send(body);
    expect(replayRes.statusCode).toBe(200);
    expect(replayRes.body.idempotent).toBe(true);
  });
});