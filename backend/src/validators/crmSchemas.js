import { z } from "zod";

export const leadCreateSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  companyName: z.string().min(1).optional(),
  source: z.string().default("WEB"),
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "UNQUALIFIED", "CONVERTED"]).default("NEW"),
  score: z.number().int().min(0).max(100).default(50),
  ownerId: z.string().default("usr-1"),
});

export const leadUpdateSchema = leadCreateSchema.partial();

export const leadConvertSchema = z.object({
  opportunityTitle: z.string().min(2).optional(),
  amount: z.number().nonnegative().default(500000),
  stage: z
    .enum(["PROSPECTING", "QUALIFICATION", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"])
    .default("QUALIFICATION"),
});

export const contactCreateSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
  companyIds: z.array(z.string()).default([]),
});

export const companyCreateSchema = z.object({
  name: z.string().min(1),
  domain: z.string().optional(),
  industry: z.string().optional(),
  size: z.string().optional(),
  annualRevenue: z.number().nonnegative().optional(),
});

export const opportunityCreateSchema = z.object({
  title: z.string().min(2),
  amount: z.number().nonnegative(),
  currency: z.string().default("INR"),
  stage: z
    .enum(["PROSPECTING", "QUALIFICATION", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"])
    .default("PROSPECTING"),
  probability: z.number().int().min(0).max(100).default(20),
  companyIds: z.array(z.string()).default([]),
  contactIds: z.array(z.string()).default([]),
  ownerId: z.string().default("usr-1"),
  expectedClose: z.string().optional(),
});

export const opportunityUpdateSchema = opportunityCreateSchema.partial();

export const activityCreateSchema = z.object({
  type: z.enum(["CALL", "EMAIL", "MEETING", "NOTE", "TASK"]),
  subject: z.string().min(2),
  notes: z.string().optional(),
  completed: z.boolean().default(false),
  leadId: z.string().nullable().optional(),
  contactId: z.string().nullable().optional(),
  opportunityId: z.string().nullable().optional(),
  userId: z.string().default("usr-1"),
});

export const aiCopilotSchema = z.object({
  prompt: z.string().min(2, "Prompt cannot be empty"),
  entityType: z.enum(["LEAD", "OPPORTUNITY", "PIPELINE"]).default("PIPELINE"),
  entityId: z.string().optional(),
});