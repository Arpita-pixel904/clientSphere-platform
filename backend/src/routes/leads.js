import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";
import { leadConvertSchema, leadCreateSchema, leadUpdateSchema } from "../validators/crmSchemas.js";
import { canAccessRecord, filterRecordsByScope, requireRole } from "../middleware/auth.js";
import { dispatchWorkflowEvent } from "../services/workflowEngine.js";

const router = Router();

router.get("/", (req, res) => {
  const { status, search, page = "1", limit = "10" } = req.query;
  let items = filterRecordsByScope(req.user, [...store.leads]);

  if (status) items = items.filter((l) => l.status === status);
  if (search) {
    const q = String(search).toLowerCase();
    items = items.filter(
      (l) =>
        l.firstName.toLowerCase().includes(q) ||
        l.lastName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.companyName && l.companyName.toLowerCase().includes(q))
    );
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);
  const start = (pageNum - 1) * limitNum;

  res.json({
    data: items.slice(start, start + limitNum),
    meta: { total: items.length, page: pageNum, limit: limitNum },
  });
});

router.post(
  "/",
  requireRole("ADMIN", "SALES_MANAGER", "SALES_REP", "MARKETING_USER"),
  (req, res, next) => {
    try {
      const payload = leadCreateSchema.parse(req.body);
      const newLead = {
        id: `ld-${uuidv4().slice(0, 8)}`,
        ...payload,
        ownerId: req.user.role === "SALES_REP" ? req.user.id : payload.ownerId || req.user.id,
        teamId: req.user.teamId || "team-west",
        convertedAt: null,
        convertedEntities: null,
        createdAt: new Date().toISOString(),
      };
      store.leads.unshift(newLead);
      logAudit({ entityType: "LEAD", entityId: newLead.id, action: "CREATED", actorId: req.user.id });

      const triggeredWorkflows = dispatchWorkflowEvent({
        eventType: "LEAD_CREATED",
        entity: newLead,
        actorId: req.user.id,
        eventKey: `lead-created:${newLead.id}`,
      });

      res.status(201).json({ data: newLead, triggeredWorkflows });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id",
  requireRole("ADMIN", "SALES_MANAGER", "SALES_REP", "MARKETING_USER"),
  (req, res, next) => {
    try {
      const idx = store.leads.findIndex((l) => l.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Lead not found" });

      if (!canAccessRecord(req.user, store.leads[idx])) {
        return res.status(403).json({ error: "Forbidden: Lead outside your ownership or team scope" });
      }

      const prevStatus = store.leads[idx].status;
      const updates = leadUpdateSchema.parse(req.body);
      store.leads[idx] = { ...store.leads[idx], ...updates };
      logAudit({
        entityType: "LEAD",
        entityId: req.params.id,
        action: "UPDATED",
        actorId: req.user.id,
        metadata: updates,
      });

      if (prevStatus !== "QUALIFIED" && store.leads[idx].status === "QUALIFIED") {
        dispatchWorkflowEvent({
          eventType: "LEAD_QUALIFIED",
          entity: store.leads[idx],
          actorId: req.user.id,
        });
      }

      res.json({ data: store.leads[idx] });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/:id/convert",
  requireRole("ADMIN", "SALES_MANAGER", "SALES_REP"),
  (req, res, next) => {
    try {
      const lead = store.leads.find((l) => l.id === req.params.id);
      if (!lead) return res.status(404).json({ error: "Lead not found" });

      if (!canAccessRecord(req.user, lead)) {
        return res.status(403).json({ error: "Forbidden: Cannot convert lead outside your scope" });
      }

      if (lead.status === "CONVERTED" && lead.convertedEntities) {
        return res.status(200).json({
          idempotent: true,
          message: "Lead already converted",
          data: lead.convertedEntities,
        });
      }

      const opts = leadConvertSchema.parse(req.body || {});

      let company = store.companies.find(
        (c) => lead.companyName && c.name.toLowerCase() === lead.companyName.toLowerCase()
      );
      if (!company) {
        company = {
          id: `co-${uuidv4().slice(0, 8)}`,
          name: lead.companyName || `${lead.firstName} ${lead.lastName} Org`,
          domain: lead.email.split("@")[1] || "",
          industry: "General",
          size: "11-50",
          annualRevenue: 0,
          createdAt: new Date().toISOString(),
        };
        store.companies.push(company);
      }

      let contact = store.contacts.find((c) => c.email.toLowerCase() === lead.email.toLowerCase());
      if (!contact) {
        contact = {
          id: `ct-${uuidv4().slice(0, 8)}`,
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone || "",
          jobTitle: "Decision Maker",
          companyIds: [company.id],
          createdAt: new Date().toISOString(),
        };
        store.contacts.push(contact);
      } else if (!contact.companyIds.includes(company.id)) {
        contact.companyIds.push(company.id);
      }

      const opportunity = {
        id: `op-${uuidv4().slice(0, 8)}`,
        title: opts.opportunityTitle || `${company.name} — New Deal`,
        amount: opts.amount,
        currency: "INR",
        stage: opts.stage,
        probability: 35,
        companyIds: [company.id],
        contactIds: [contact.id],
        ownerId: lead.ownerId || req.user.id,
        teamId: lead.teamId || req.user.teamId || "team-west",
        expectedClose: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
      };
      store.opportunities.unshift(opportunity);

      lead.status = "CONVERTED";
      lead.convertedAt = new Date().toISOString();
      lead.convertedEntities = {
        companyId: company.id,
        contactId: contact.id,
        opportunityId: opportunity.id,
      };

      logAudit({
        entityType: "LEAD",
        entityId: lead.id,
        action: "CONVERTED",
        actorId: req.user.id,
        metadata: lead.convertedEntities,
      });

      res.status(201).json({
        idempotent: false,
        message: "Lead converted successfully",
        data: { lead, company, contact, opportunity },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;