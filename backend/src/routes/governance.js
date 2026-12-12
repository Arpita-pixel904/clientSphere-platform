import { Router } from "express";
import { z } from "zod";
import { store, logAudit } from "../store/crmStore.js";
import { filterRecordsByScope, requireRole } from "../middleware/auth.js";
import {
  exportLeadsToCsv,
  findDuplicateEntities,
  importLeadsWithDeduplication,
  mergeContacts,
  parseCsvRows,
} from "../services/dataGovernanceService.js";

const router = Router();

const importSchema = z.object({
  format: z.enum(["JSON", "CSV"]).default("JSON"),
  duplicateStrategy: z.enum(["SKIP", "MERGE", "CREATE_ANYWAY"]).default("SKIP"),
  rows: z.array(z.record(z.any())).optional(),
  csvContent: z.string().optional(),
});

const mergeContactsSchema = z.object({
  primaryId: z.string().min(1),
  duplicateId: z.string().min(1),
});

router.post(
  "/leads/import",
  requireRole("ADMIN", "SALES_MANAGER", "MARKETING_USER"),
  (req, res, next) => {
    try {
      const payload = importSchema.parse(req.body);
      const parsedRows =
        payload.format === "CSV"
          ? parseCsvRows(payload.csvContent || "")
          : payload.rows || [];

      const result = importLeadsWithDeduplication({
        rows: parsedRows,
        duplicateStrategy: payload.duplicateStrategy,
        actor: req.user,
      });

      res.status(201).json({ data: result });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/leads/export", (req, res) => {
  const format = String(req.query.format || "JSON").toUpperCase();
  const scopedLeads = filterRecordsByScope(req.user, [...store.leads]);

  logAudit({
    entityType: "LEAD_EXPORT",
    entityId: `exp-${Date.now()}`,
    action: "EXPORTED",
    actorId: req.user.id,
    metadata: { format, exportedCount: scopedLeads.length },
  });

  if (format === "CSV") {
    const csv = exportLeadsToCsv(scopedLeads);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="clientsphere-leads.csv"');
    return res.status(200).send(csv);
  }

  return res.json({
    data: scopedLeads,
    meta: { total: scopedLeads.length, format: "JSON" },
  });
});

router.get("/duplicates", requireRole("ADMIN", "SALES_MANAGER"), (_req, res) => {
  res.json({ data: findDuplicateEntities() });
});

router.post("/contacts/merge", requireRole("ADMIN", "SALES_MANAGER"), (req, res, next) => {
  try {
    const { primaryId, duplicateId } = mergeContactsSchema.parse(req.body);
    const outcome = mergeContacts({
      primaryId,
      duplicateId,
      actorId: req.user.id,
    });
    if (outcome.error) {
      return res.status(400).json({ error: outcome.error });
    }
    res.json({ data: outcome.mergedContact });
  } catch (err) {
    next(err);
  }
});

router.get("/audit-logs", requireRole("ADMIN", "SALES_MANAGER"), (req, res) => {
  const { entityType, action } = req.query;
  let logs = [...store.auditLogs];
  if (entityType) logs = logs.filter((l) => l.entityType === entityType);
  if (action) logs = logs.filter((l) => l.action === action);

  res.json({ data: logs.reverse(), meta: { total: logs.length } });
});

export default router;