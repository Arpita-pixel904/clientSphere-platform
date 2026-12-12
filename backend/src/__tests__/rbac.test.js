import request from "supertest";
import app from "../app.js";
import { resetStore } from "../store/crmStore.js";

beforeEach(() => {
  resetStore();
});

async function getToken(email) {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "Password@123" });
  return res.body.token;
}

describe("Assessment 03 — Authentication, RBAC & Team-Level Permissions", () => {
  test("Unauthenticated requests to protected CRM routes return 401", async () => {
    const res = await request(app).get("/api/leads");
    expect(res.statusCode).toBe(401);
  });

  test("SALES_REP sees only owned deals and gets 403 when updating another rep's deal", async () => {
    const arpitaToken = await getToken("arpita@clientsphere.io"); // usr-1, team-west

    const listRes = await request(app)
      .get("/api/opportunities")
      .set("Authorization", `Bearer ${arpitaToken}`);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.every((d) => d.ownerId === "usr-1")).toBe(true);

    // Try modifying Kabir's deal (op-402, team-south)
    const forbiddenRes = await request(app)
      .patch("/api/opportunities/op-402")
      .set("Authorization", `Bearer ${arpitaToken}`)
      .send({ stage: "CLOSED_WON" });
    expect(forbiddenRes.statusCode).toBe(403);
  });

  test("SALES_MANAGER can access and update all deals within their team but not other teams", async () => {
    const westMgrToken = await getToken("manager.west@clientsphere.io"); // team-west

    // Can update Arpita's deal in team-west
    const okRes = await request(app)
      .patch("/api/opportunities/op-401")
      .set("Authorization", `Bearer ${westMgrToken}`)
      .send({ probability: 85 });
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.data.probability).toBe(85);

    // Cannot update South team deal (op-402)
    const crossTeamRes = await request(app)
      .patch("/api/opportunities/op-402")
      .set("Authorization", `Bearer ${westMgrToken}`)
      .send({ probability: 90 });
    expect(crossTeamRes.statusCode).toBe(403);
  });

  test("SUPPORT_USER has read-only access and gets 403 on mutations", async () => {
    const supportToken = await getToken("support@clientsphere.io");

    const readRes = await request(app)
      .get("/api/leads")
      .set("Authorization", `Bearer ${supportToken}`);
    expect(readRes.statusCode).toBe(200);

    const writeRes = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${supportToken}`)
      .send({
        firstName: "Blocked",
        lastName: "User",
        email: "blocked@test.com",
      });
    expect(writeRes.statusCode).toBe(403);
  });
});