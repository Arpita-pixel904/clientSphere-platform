import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";

const defaultPasswordHash = bcrypt.hashSync("Password@123", 8);

const createInitialState = () => ({
  teams: [
    { id: "team-west", name: "West Enterprise Sales" },
    { id: "team-south", name: "South Mid-Market Sales" },
  ],
  users: [
    {
      id: "usr-admin",
      name: "System Admin",
      email: "admin@clientsphere.io",
      passwordHash: defaultPasswordHash,
      role: "ADMIN",
      teamId: "team-west",
    },
    {
      id: "usr-mgr-west",
      name: "Ananya Rao",
      email: "manager.west@clientsphere.io",
      passwordHash: defaultPasswordHash,
      role: "SALES_MANAGER",
      teamId: "team-west",
    },
    {
      id: "usr-1",
      name: "Arpita Gupta",
      email: "arpita@clientsphere.io",
      passwordHash: defaultPasswordHash,
      role: "SALES_REP",
      teamId: "team-west",
    },
    {
      id: "usr-2",
      name: "Kabir Verma",
      email: "kabir@clientsphere.io",
      passwordHash: defaultPasswordHash,
      role: "SALES_REP",
      teamId: "team-south",
    },
    {
      id: "usr-mkt",
      name: "Neha Sharma",
      email: "marketing@clientsphere.io",
      passwordHash: defaultPasswordHash,
      role: "MARKETING_USER",
      teamId: "team-west",
    },
    {
      id: "usr-sup",
      name: "Rahul Joshi",
      email: "support@clientsphere.io",
      passwordHash: defaultPasswordHash,
      role: "SUPPORT_USER",
      teamId: "team-west",
    },
  ],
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
      teamId: "team-west",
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
      teamId: "team-south",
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
      teamId: "team-west",
      expectedClose: "2026-12-28",
      createdAt: new Date("2026-11-15T14:00:00Z").toISOString(),
    },
    {
      id: "op-402",
      title: "South Region Cloud Migration",
      amount: 950000,
      currency: "INR",
      stage: "PROPOSAL",
      probability: 55,
      companyIds: ["co-302"],
      contactIds: ["ct-201"],
      ownerId: "usr-2",
      teamId: "team-south",
      expectedClose: "2027-01-15",
      createdAt: new Date("2026-11-20T14:00:00Z").toISOString(),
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
  workflowRules: [
    {
      id: "wf-101",
      name: "High-Score Inbound Lead Fast-Track",
      triggerEvent: "LEAD_CREATED",
      active: true,
      conditions: [{ field: "score", operator: "GTE", value: 80 }],
      actions: [
        {
          type: "CREATE_TASK",
          subject: "Priority Discovery Call (High-Intent Lead)",
          notes: "Auto-created by workflow: Lead score >= 80.",
        },
        {
          type: "SEND_NOTIFICATION",
          recipientId: "usr-mgr-west",
          message: "High-score lead captured and queued for immediate follow-up.",
        },
      ],
      createdAt: new Date("2026-12-01T08:00:00Z").toISOString(),
    },
    {
      id: "wf-102",
      name: "Enterprise Deal Negotiation Alert",
      triggerEvent: "DEAL_STAGE_CHANGED",
      active: true,
      conditions: [
        { field: "stage", operator: "EQ", value: "NEGOTIATION" },
        { field: "amount", operator: "GTE", value: 1000000 },
      ],
      actions: [
        {
          type: "CREATE_TASK",
          subject: "Prepare Legal MSA & Security Packet",
          notes: "Auto-triggered for deals >= ₹10L entering Negotiation.",
        },
      ],
      createdAt: new Date("2026-12-01T08:15:00Z").toISOString(),
    },
  ],
  workflowExecutions: [],
  notifications: [],
  auditLogs: [],
});

export const store = createInitialState();

export function resetStore() {
  const fresh = createInitialState();
  store.teams = fresh.teams;
  store.users = fresh.users;
  store.companies = fresh.companies;
  store.contacts = fresh.contacts;
  store.leads = fresh.leads;
  store.opportunities = fresh.opportunities;
  store.activities = fresh.activities;
  store.workflowRules = fresh.workflowRules;
  store.workflowExecutions = fresh.workflowExecutions;
  store.notifications = fresh.notifications;
  store.auditLogs = fresh.auditLogs;
}

export function logAudit({ entityType, entityId, action, actorId = null, metadata = {} }) {
  store.auditLogs.push({
    id: uuidv4(),
    entityType,
    entityId,
    action,
    actorId,
    metadata,
    createdAt: new Date().toISOString(),
  });
}