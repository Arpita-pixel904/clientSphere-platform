import request from "supertest";
import app from "../app.js";
import { resetStore } from "../store/crmStore.js";

let adminToken;
let southRepToken;

beforeEach(async () => {
  resetStore();
  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@clientsphere.io", password: "Password@123" });
  adminToken = adminLogin.body.token;

  const kabirLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "kabir@clientsphere.io", password: "Password@123" });
  southRepToken = kabirLogin.body.token;
});

describe("ClientSphere CRM Backend APIs", () => {
  test("GET /health returns service status", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  test("POST /api/leads creates a validated lead and rejects invalid payloads", async () => {
    const badRes = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ firstName: "Aarav" });
    expect(badRes.statusCode).toBe(400);

    const goodRes = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        firstName: "Aarav",
        lastName: "Mehta",
        email: "aarav@vervecloud.in",
        companyName: "VerveCloud",
        score: 82,
      });
    expect(goodRes.statusCode).toBe(201);
    expect(goodRes.body.data.email).toBe("aarav@vervecloud.in");
  });

  test("POST /api/leads/:id/convert atomically creates company, contact, opportunity and is idempotent", async () => {
    const firstCall = await request(app)
      .post("/api/leads/ld-102/convert")
      .set("Authorization", `Bearer ${southRepToken}`)
      .send({ opportunityTitle: "CloudPulse Annual License", amount: 750000 });

    expect(firstCall.statusCode).toBe(201);
    expect(firstCall.body.idempotent).toBe(false);
    expect(firstCall.body.data.opportunity.amount).toBe(750000);

    const secondCall = await request(app)
      .post("/api/leads/ld-102/convert")
      .set("Authorization", `Bearer ${southRepToken}`)
      .send({});
    expect(secondCall.statusCode).toBe(200);
    expect(secondCall.body.idempotent).toBe(true);
  });

  test("PATCH /api/opportunities/:id transitions deal stage and sets 100% probability on CLOSED_WON", async () => {
    const res = await request(app)
      .patch("/api/opportunities/op-401")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ stage: "CLOSED_WON" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.stage).toBe("CLOSED_WON");
    expect(res.body.data.probability).toBe(100);
  });

  test("POST /api/ai/copilot returns grounded response with deterministic fallback", async () => {
    const res = await request(app)
      .post("/api/ai/copilot")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        prompt: "Summarize deal risks",
        entityType: "OPPORTUNITY",
        entityId: "op-401",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.mode).toBe("deterministic-fallback");
    expect(res.body.data.groundedCitations).toContain("op-401");
  });
});