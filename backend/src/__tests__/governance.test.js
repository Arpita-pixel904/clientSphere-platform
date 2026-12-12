import request from "supertest";
import app from "../app.js";
import { resetStore, store } from "../store/crmStore.js";

let adminToken;
let southRepToken;

beforeEach(async () => {
  resetStore();

  const adm = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@clientsphere.io", password: "Password@123" });
  adminToken = adm.body.token;

  const rep = await request(app)
    .post("/api/auth/login")
    .send({ email: "kabir@clientsphere.io", password: "Password@123" });
  southRepToken = rep.body.token;
});

describe("Assessment 10 — Data Import/Export, Deduplication & Audit Governance", () => {
  test("POST /api/governance/leads/import parses CSV, skips existing duplicates, and logs validation errors", async () => {
    const csvContent = [
      "firstName,lastName,email,companyName,score",
      "Sneha,Kulkarni,sneha@finbridge.co.in,FinBridge Capital,95",
      "Ankit,Verma,ankit@skyscale.io,SkyScale Labs,84",
      ",Broken,invalid-email,BadCorp,50",
    ].join("\n");

    const res = await request(app)
      .post("/api/governance/leads/import")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        format: "CSV",
        duplicateStrategy: "SKIP",
        csvContent,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.importedCount).toBe(1);
    expect(res.body.data.skippedDuplicates).toBe(1);
    expect(res.body.data.errors.length).toBe(1);
  });

  test("POST /api/governance/contacts/merge consolidates company links and removes duplicate contact", async () => {
    store.contacts.push({
      id: "ct-dup-99",
      firstName: "Rohan",
      lastName: "D.",
      email: "rohan.alt@nexalogic.in",
      phone: "",
      jobTitle: "",
      companyIds: ["co-302"],
      createdAt: new Date().toISOString(),
    });

    const res = await request(app)
      .post("/api/governance/contacts/merge")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ primaryId: "ct-201", duplicateId: "ct-dup-99" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.companyIds).toEqual(expect.arrayContaining(["co-301", "co-302"]));
    expect(store.contacts.find((c) => c.id === "ct-dup-99")).toBeUndefined();
  });

  test("GET /api/governance/leads/export respects RBAC scope and records audit log", async () => {
    // South rep (Kabir) only owns ld-102
    const res = await request(app)
      .get("/api/governance/leads/export?format=CSV")
      .set("Authorization", `Bearer ${southRepToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("text/csv");
    expect(res.text).toContain("vikram@cloudpulse.io");
    expect(res.text).not.toContain("sneha@finbridge.co.in");

    const auditRes = await request(app)
      .get("/api/governance/audit-logs?entityType=LEAD_EXPORT")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(auditRes.statusCode).toBe(200);
    expect(auditRes.body.data.length).toBeGreaterThan(0);
  });
});