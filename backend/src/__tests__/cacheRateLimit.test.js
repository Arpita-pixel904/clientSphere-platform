import request from "supertest";
import app from "../app.js";
import { resetStore } from "../store/crmStore.js";
import { cacheStore } from "../config/redisClient.js";

beforeEach(async () => {
  resetStore();
  await cacheStore.flushall();
});

describe("Assessment 06 — Redis Caching, Token Denylist & Rate Limiting", () => {
  test("GET /api/opportunities serves MISS on first call and HIT on second cached call, then invalidates on PATCH", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@clientsphere.io", password: "Password@123" });
    const token = loginRes.body.token;

    const firstGet = await request(app)
      .get("/api/opportunities")
      .set("Authorization", `Bearer ${token}`);
    expect(firstGet.statusCode).toBe(200);
    expect(firstGet.headers["x-cache"]).toBe("MISS");

    const secondGet = await request(app)
      .get("/api/opportunities")
      .set("Authorization", `Bearer ${token}`);
    expect(secondGet.statusCode).toBe(200);
    expect(secondGet.headers["x-cache"]).toBe("HIT");

    // Mutating deal invalidates cache
    await request(app)
      .patch("/api/opportunities/op-401")
      .set("Authorization", `Bearer ${token}`)
      .send({ probability: 80 });

    const thirdGet = await request(app)
      .get("/api/opportunities")
      .set("Authorization", `Bearer ${token}`);
    expect(thirdGet.headers["x-cache"]).toBe("MISS");
  });

  test("POST /api/auth/logout revokes JWT token in Redis denylist", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "arpita@clientsphere.io", password: "Password@123" });
    const token = loginRes.body.token;

    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${token}`);
    expect(logoutRes.statusCode).toBe(200);

    const afterLogout = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);
    expect(afterLogout.statusCode).toBe(401);
  });
});