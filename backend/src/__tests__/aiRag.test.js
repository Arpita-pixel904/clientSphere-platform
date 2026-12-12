import request from "supertest";
import app from "../app.js";
import { resetStore, store } from "../store/crmStore.js";
import { resetKnowledgeBase } from "../services/ragKnowledgeBase.js";

let adminToken;

beforeEach(async () => {
  resetStore();
  resetKnowledgeBase();

  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@clientsphere.io", password: "Password@123" });
  adminToken = res.body.token;
});

describe("Assessment 09 — RAG Knowledge Base, Deal Risk & AI Agentic Tool-Calling", () => {
  test("GET /api/ai/knowledge retrieves relevant sales playbooks with relevance scores", async () => {
    const res = await request(app)
      .get("/api/ai/knowledge?q=SOC2 encryption security")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].id).toBe("kb-001");
  });

  test("GET /api/ai/deals/:id/risk computes grounded deal health & risk factors", async () => {
    const res = await request(app)
      .get("/api/ai/deals/op-401/risk")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.dealId).toBe("op-401");
    expect(["LOW", "MEDIUM", "HIGH"]).toContain(res.body.data.riskLevel);
    expect(Array.isArray(res.body.data.factors)).toBe(true);
  });

  test("POST /api/ai/agent enforces human-in-the-loop confirmation before writing CRM tasks", async () => {
    const initialCount = store.activities.length;

    // Step 1: Without confirmAction -> returns REQUIRES_CONFIRMATION without mutating DB
    const previewRes = await request(app)
      .post("/api/ai/agent")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        prompt: "Schedule a follow up task for negotiation risk",
        dealId: "op-401",
        confirmAction: false,
      });

    expect(previewRes.statusCode).toBe(200);
    expect(previewRes.body.data.status).toBe("REQUIRES_CONFIRMATION");
    expect(store.activities.length).toBe(initialCount);

    // Step 2: With confirmAction: true -> executes tool and creates task
    const execRes = await request(app)
      .post("/api/ai/agent")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        prompt: "Schedule a follow up task for negotiation risk",
        dealId: "op-401",
        confirmAction: true,
      });

    expect(execRes.statusCode).toBe(200);
    expect(execRes.body.data.status).toBe("EXECUTED");
    expect(store.activities.length).toBe(initialCount + 1);
  });
});