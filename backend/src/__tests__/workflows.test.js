import request from "supertest";
import app from "../app.js";
import { resetStore, store } from "../store/crmStore.js";
import { resetWorkflowGuards } from "../services/workflowEngine.js";

let adminToken;

beforeEach(async () => {
  resetStore();
  resetWorkflowGuards();
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@clientsphere.io", password: "Password@123" });
  adminToken = res.body.token;
});

describe("Assessment 05 — Workflow Automation Engine & Event Rules", () => {
  test("High-score LEAD_CREATED automatically creates a priority follow-up task and notification", async () => {
    const initialTaskCount = store.activities.length;

    const res = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        firstName: "Ishaan",
        lastName: "Malhotra",
        email: "ishaan@hypergrid.ai",
        companyName: "HyperGrid AI",
        score: 92,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.triggeredWorkflows.length).toBe(1);
    expect(res.body.triggeredWorkflows[0].ruleName).toBe("High-Score Inbound Lead Fast-Track");
    expect(store.activities.length).toBe(initialTaskCount + 1);
    expect(store.notifications.length).toBe(1);
  });

  test("Low-score LEAD_CREATED skips high-score workflow rule", async () => {
    const res = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        firstName: "Tanvi",
        lastName: "Jain",
        email: "tanvi@smallbiz.in",
        score: 45,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.triggeredWorkflows.length).toBe(0);
  });

  test("Infinite recursion guard blocks workflow executions exceeding depth 3", async () => {
    const res = await request(app)
      .post("/api/workflows/simulate")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventType: "LEAD_CREATED",
        entity: { id: "ld-loop", score: 95 },
        depth: 4,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data[0].status).toBe("GUARD_BLOCKED");
  });
});