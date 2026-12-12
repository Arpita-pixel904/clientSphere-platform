import { v4 as uuidv4 } from "uuid";

const createInitialState = () => ({
  companies: [
    {
      id: "co-301",
      name: "NexaLogic Systems",
      domain: "nexalogic.in",
      industry: "Enterprise SaaS",
      size: "201-500",
      annualRevenue: 45000000,
      createdAt: new Date("2026-11-10T10:00:00Z").toISOString(),
    },
    {
      id: "co-302",
      name: "FinBridge Capital",
      domain: "finbridge.co.in",
      industry: "FinTech",
      size: "51-200",
      annualRevenue: 28000000,
      createdAt: new Date("2026-11-12T10:00:00Z").toISOString(),
    },
  ],
  contacts: [
    {
      id: "ct-201",
      firstName: "Rohan",
      lastName: "Deshmukh",
      email: "rohan@nexalogic.in",
      phone: "+91 98220 11402",
      jobTitle: "VP Engineering",
      companyIds: ["co-301"],
      createdAt: new Date("2026-11-10T10:05:00Z").toISOString(),
    },
  ],
  leads: [
    {
      id: "ld-101",
      firstName: "Sneha",
      lastName: "Kulkarni",
      email: "sneha@finbridge.co.in",
      phone: "+91 98230 77810",
      companyName: "FinBridge Capital",
      source: "LinkedIn",
      status: "QUALIFIED",
      score: 85,
      ownerId: "usr-1",
      convertedAt: null,
      convertedEntities: null,
      createdAt: new Date("2026-12-01T09:00:00Z").toISOString(),
    },
    {
      id: "ld-102",
      firstName: "Vikram",
      lastName: "Nair",
      email: "vikram@cloudpulse.io",
      phone: "+91 98111 22334",
      companyName: "CloudPulse Tech",
      source: "Inbound Webinar",
      status: "NEW",
      score: 64,
      ownerId: "usr-2",
      convertedAt: null,
      convertedEntities: null,
      createdAt: new Date("2026-12-05T11:30:00Z").toISOString(),
    },
  ],
  opportunities: [
    {
      id: "op-401",
      title: "Enterprise CRM Rollout (120 Seats)",
      amount: 1850000,
      currency: "INR",
      stage: "NEGOTIATION",
      probability: 75,
      companyIds: ["co-301"],
      contactIds: ["ct-201"],
      ownerId: "usr-1",
      expectedClose: "2026-12-28",
      createdAt: new Date("2026-11-15T14:00:00Z").toISOString(),
    },
  ],
  activities: [
    {
      id: "ac-501",
      type: "MEETING",
      subject: "Security & SSO Architecture Review",
      notes: "Client approved PostgreSQL RBAC model; awaiting legal MSA redlines.",
      completed: true,
      leadId: null,
      contactId: "ct-201",
      opportunityId: "op-401",
      userId: "usr-1",
      createdAt: new Date("2026-12-10T16:00:00Z").toISOString(),
    },
  ],
  auditLogs: [],
});

export const store = createInitialState();

export function resetStore() {
  const fresh = createInitialState();
  store.companies = fresh.companies;
  store.contacts = fresh.contacts;
  store.leads = fresh.leads;
  store.opportunities = fresh.opportunities;
  store.activities = fresh.activities;
  store.auditLogs = fresh.auditLogs;
}

export function logAudit({ entityType, entityId, action, metadata = {} }) {
  store.auditLogs.push({
    id: uuidv4(),
    entityType,
    entityId,
    action,
    metadata,
    createdAt: new Date().toISOString(),
  });
}