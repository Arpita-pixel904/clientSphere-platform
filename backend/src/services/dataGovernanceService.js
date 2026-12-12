import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";

export function parseCsvRows(csvText) {
  const lines = String(csvText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? "";
    });
    if (row.score !== undefined && row.score !== "") {
      row.score = Number(row.score);
    }
    return row;
  });
}

export function importLeadsWithDeduplication({
  rows,
  duplicateStrategy = "SKIP",
  actor,
}) {
  const summary = {
    totalRows: rows.length,
    importedCount: 0,
    mergedCount: 0,
    skippedDuplicates: 0,
    errors: [],
    processedRecords: [],
  };

  rows.forEach((raw, index) => {
    const email = String(raw.email || "").trim().toLowerCase();
    const firstName = String(raw.firstName || "").trim();
    const lastName = String(raw.lastName || "").trim();

    if (!email || !email.includes("@") || !firstName) {
      summary.errors.push({
        rowNumber: index + 1,
        email: email || "missing",
        reason: "Invalid or missing required fields (firstName, email)",
      });
      return;
    }

    const existing = store.leads.find((l) => l.email.toLowerCase() === email);

    if (existing) {
      if (duplicateStrategy === "SKIP") {
        summary.skippedDuplicates += 1;
        return;
      }

      if (duplicateStrategy === "MERGE") {
        existing.companyName = raw.companyName || existing.companyName;
        existing.phone = raw.phone || existing.phone;
        if (typeof raw.score === "number" && !Number.isNaN(raw.score)) {
          existing.score = Math.max(existing.score, Math.min(100, raw.score));
        }
        summary.mergedCount += 1;
        summary.processedRecords.push(existing);
        return;
      }
    }

    const newLead = {
      id: `ld-${uuidv4().slice(0, 8)}`,
      firstName,
      lastName: lastName || "-",
      email,
      phone: raw.phone || "",
      companyName: raw.companyName || "Unknown",
      source: raw.source || "Bulk Import",
      status: ["NEW", "CONTACTED", "QUALIFIED"].includes(raw.status) ? raw.status : "NEW",
      score:
        typeof raw.score === "number" && !Number.isNaN(raw.score)
          ? Math.max(0, Math.min(100, raw.score))
          : 60,
      ownerId: actor.id,
      teamId: actor.teamId || "team-west",
      convertedAt: null,
      convertedEntities: null,
      createdAt: new Date().toISOString(),
    };

    store.leads.unshift(newLead);
    summary.importedCount += 1;
    summary.processedRecords.push(newLead);
  });

  logAudit({
    entityType: "LEAD_IMPORT",
    entityId: `imp-${uuidv4().slice(0, 8)}`,
    action: "BULK_IMPORTED",
    actorId: actor.id,
    metadata: {
      duplicateStrategy,
      importedCount: summary.importedCount,
      mergedCount: summary.mergedCount,
      skippedDuplicates: summary.skippedDuplicates,
      errorCount: summary.errors.length,
    },
  });

  return summary;
}

export function findDuplicateEntities() {
  const emailGroups = new Map();
  for (const lead of store.leads) {
    const key = lead.email.toLowerCase();
    if (!emailGroups.has(key)) emailGroups.set(key, []);
    emailGroups.get(key).push(lead);
  }

  const duplicateLeads = [];
  for (const [email, items] of emailGroups.entries()) {
    if (items.length > 1) {
      duplicateLeads.push({ email, count: items.length, records: items });
    }
  }

  return { duplicateLeads };
}

export function mergeContacts({ primaryId, duplicateId, actorId }) {
  const primary = store.contacts.find((c) => c.id === primaryId);
  const dupIdx = store.contacts.findIndex((c) => c.id === duplicateId);

  if (!primary || dupIdx === -1) {
    return { error: "Primary or duplicate contact not found" };
  }
  if (primaryId === duplicateId) {
    return { error: "Cannot merge a contact with itself" };
  }

  const duplicate = store.contacts[dupIdx];
  primary.phone = primary.phone || duplicate.phone;
  primary.jobTitle = primary.jobTitle || duplicate.jobTitle;
  primary.companyIds = Array.from(new Set([...primary.companyIds, ...duplicate.companyIds]));

  // Re-point activities & opportunities from duplicate contact to primary contact
  store.activities.forEach((act) => {
    if (act.contactId === duplicateId) act.contactId = primaryId;
  });
  store.opportunities.forEach((opp) => {
    if (opp.contactIds.includes(duplicateId)) {
      opp.contactIds = Array.from(
        new Set(opp.contactIds.map((id) => (id === duplicateId ? primaryId : id)))
      );
    }
  });

  store.contacts.splice(dupIdx, 1);

  logAudit({
    entityType: "CONTACT",
    entityId: primaryId,
    action: "MERGED_DUPLICATE",
    actorId,
    metadata: { mergedFromId: duplicateId },
  });

  return { mergedContact: primary };
}

export function exportLeadsToCsv(leads) {
  const headers = ["id", "firstName", "lastName", "email", "companyName", "status", "score", "ownerId"];
  const rows = leads.map((l) =>
    headers
      .map((h) => {
        const val = String(l[h] ?? "").replace(/"/g, '""');
        return `"${val}"`;
      })
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}