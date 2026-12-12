export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "UNQUALIFIED" | "CONVERTED";
export type DealStage =
  | "PROSPECTING"
  | "QUALIFICATION"
  | "PROPOSAL"
  | "NEGOTIATION"
  | "CLOSED_WON"
  | "CLOSED_LOST";

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  source: string;
  status: LeadStatus;
  score: number;
  ownerName: string;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  companies: string[];
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  industry: string;
  size: string;
  annualRevenue: number;
  activeDeals: number;
}

export interface Opportunity {
  id: string;
  title: string;
  companyName: string;
  amount: number;
  stage: DealStage;
  probability: number;
  ownerName: string;
  expectedClose: string;
}

export interface ActivityItem {
  id: string;
  type: "CALL" | "EMAIL" | "MEETING" | "NOTE" | "TASK";
  subject: string;
  notes: string;
  actor: string;
  entityLabel: string;
  timestamp: string;
  completed: boolean;
}