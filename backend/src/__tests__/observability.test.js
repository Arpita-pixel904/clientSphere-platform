import request from "supertest";
import app from "../app.js";
import { resetOperationalMetrics } from "../middleware/observability.js";

beforeEach(() => {
  resetOperationalMetrics();
});

describe("Assessment 11 — OpenAPI Docs, Correlation IDs & Observability", () => {
  test("Attaches generated X-Request-Id and preserves caller-supplied X-Request-Id", async () => {
    const autoRes = await request(app).get("/health");
    expect(autoRes.statusCode).toBe(200);
    expect(autoRes.headers["x-request-id"]).toMatch(/^req-/);

    const customRes = await request(app)
      .get("/health")
      .set("X-Request-Id", "trace-abc-999");
    expect(customRes.headers["x-request-id"]).toBe("trace-abc-999");
  });

  test("GET /api/observability/docs.json serves valid OpenAPI 3.0 specification", async () => {
    const res = await request(app).get("/api/observability/docs.json");
    expect(res.statusCode).toBe(200);
    expect(res.body.openapi).toBe("3.0.3");
    expect(res.body.paths["/api/leads"]).toBeDefined();
  });

  test("GET /api/observability/ready and /metrics report subsystem health and request telemetry", async () => {
    const readyRes = await request(app).get("/api/observability/ready");
    expect(readyRes.statusCode).toBe(200);
    expect(readyRes.body.status).toBe("READY");

    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@clientsphere.io", password: "Password@123" });
    const adminToken = loginRes.body.token;

    const metricsRes = await request(app)
      .get("/api/observability/metrics")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(metricsRes.statusCode).toBe(200);
    expect(metricsRes.body.data.totalRequests).toBeGreaterThanOrEqual(2);
  });
});