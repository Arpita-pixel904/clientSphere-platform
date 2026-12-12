import request from "supertest";
import app from "../app.js";
import { resetStore, store } from "../store/crmStore.js";
import { cacheStore } from "../config/redisClient.js";
import { jobQueue, signWebhookPayload } from "../services/jobQueue.js";
import { resetWorkflowGuards } from "../services/workflowEngine.js";
import { resetKnowledgeBase } from "../services/ragKnowledgeBase.js";

beforeEach(async () => {
  resetStore();
  resetWorkflowGuards();
  resetKnowledgeBase();
  jobQueue.reset();
  await cacheStore.flushall();
});

describe("Assessment 15 — Final Capstone End-to-End CRM Lifecycle", () => {
  test("Complete Enterprise CRM Flow: Inbound Webhook -> Lead Conversion -> Deal Negotiation -> AI Agent -> Audit Governance", async () => {
    // 1. Login as West Sales Rep (Arpita)
    const repLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "arpita@clientsphere.io", password: "Password@123" });
    expect(repLogin.statusCode).toBe(200);
    const repToken = repLogin.body.token;

    // 2. Capture high-intent lead via HMAC-signed Inbound Webhook
    const webhookPayload = {
      firstName: "Aarav",
      lastName: "Kulkarni",
      email: "aarav@quantumgrid.in",
      companyName: "QuantumGrid Technologies",
      score: 91,
    };
    const sig = `sha256=${signWebhookPayload(webhookPayload)}`;

    const webhookRes = await request(app)
      .post("/api/integrations/webhooks/inbound")
      .set("x-clientsphere-signature", sig)
      .set("x-delivery-id", "capstone-wh-001")
      .send(webhookPayload);

    expect(webhookRes.statusCode).toBe(201);
    const leadId = webhookRes.body.data.id;

    // 3. Idempotently convert Lead -> Company + Contact + Opportunity
    const convertRes = await request(app)
      .post(`/api/leads/${leadId}/convert`)
      .set("Authorization", `Bearer ${repToken}`)
      .send({
        opportunityTitle: "QuantumGrid Enterprise CRM License",
        amount: 1650000,
        stage: "PROPOSAL",
      });

    expect(convertRes.statusCode).toBe(201);
    const opportunityId = convertRes.body.data.opportunity.id;

    // 4. Advance Deal to NEGOTIATION (triggers Assessment 05 Enterprise Deal Workflow)
    const stageRes = await request(app)
      .patch(`/api/opportunities/${opportunityId}`)
      .set("Authorization", `Bearer ${repToken}`)
      .send({ stage: "NEGOTIATION", probability: 75 });

    expect(stageRes.statusCode).toBe(200);
    expect(stageRes.body.triggeredWorkflows.length).toBe(1);
    expect(stageRes.body.triggeredWorkflows[0].ruleName).toBe(
      "Enterprise Deal Negotiation Alert"
    );

    // 5. Run Deal Risk Assessment & Confirmed AI Agent Follow-Up Task
    const riskRes = await request(app)
      .get(`/api/ai/deals/${opportunityId}/risk`)
      .set("Authorization", `Bearer ${repToken}`);
    expect(riskRes.statusCode).toBe(200);
    expect(riskRes.body.data.dealId).toBe(opportunityId);

    const agentExecRes = await request(app)
      .post("/api/ai/agent")
      .set("Authorization", `Bearer ${repToken}`)
      .send({
        prompt: "Schedule a follow up task for negotiation risk",
        dealId: opportunityId,
        confirmAction: true,
      });
    expect(agentExecRes.statusCode).toBe(200);
    expect(agentExecRes.body.data.status).toBe("EXECUTED");

    // 6. Verify Admin Audit Trail & Readiness Probe
    const adminLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@clientsphere.io", password: "Password@123" });
    const adminToken = adminLogin.body.token;

    const auditRes = await request(app)
      .get("/api/governance/audit-logs")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(auditRes.statusCode).toBe(200);
    expect(auditRes.body.data.length).toBeGreaterThanOrEqual(4);

    const readyRes = await request(app).get("/api/observability/ready");
    expect(readyRes.statusCode).toBe(200);
    expect(readyRes.body.status).toBe("READY");
    expect(store.opportunities.some((o) => o.id === opportunityId)).toBe(true);
  });
});