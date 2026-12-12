import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";
import { contactCreateSchema } from "../validators/crmSchemas.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({ data: store.contacts, meta: { total: store.contacts.length } });
});

router.post("/", (req, res, next) => {
  try {
    const payload = contactCreateSchema.parse(req.body);
    const contact = {
      id: `ct-${uuidv4().slice(0, 8)}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    store.contacts.unshift(contact);
    logAudit({ entityType: "CONTACT", entityId: contact.id, action: "CREATED" });
    res.status(201).json({ data: contact });
  } catch (err) {
    next(err);
  }
});

export default router;