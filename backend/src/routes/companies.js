import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";
import { companyCreateSchema } from "../validators/crmSchemas.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({ data: store.companies, meta: { total: store.companies.length } });
});

router.post("/", (req, res, next) => {
  try {
    const payload = companyCreateSchema.parse(req.body);
    const company = {
      id: `co-${uuidv4().slice(0, 8)}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    store.companies.unshift(company);
    logAudit({ entityType: "COMPANY", entityId: company.id, action: "CREATED" });
    res.status(201).json({ data: company });
  } catch (err) {
    next(err);
  }
});

export default router;