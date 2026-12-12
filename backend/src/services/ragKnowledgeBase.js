import { v4 as uuidv4 } from "uuid";

const DEFAULT_PLAYBOOKS = [
  {
    id: "kb-001",
    title: "Enterprise Security & SOC2 Compliance Playbook",
    category: "SECURITY",
    content:
      "ClientSphere enforces AES-256 encryption at rest, TLS 1.3 in transit, SAML 2.0 SSO, PostgreSQL Row-Level RBAC, and 24-hour JWT revocation denylists. Standard SOC2 Type II reports can be shared under NDA during Negotiation.",
  },
  {
    id: "kb-002",
    title: "Enterprise Pricing & Volume Discount Policy",
    category: "PRICING",
    content:
      "Deals above 100 seats or ₹15,00,000 ARR qualify for up to 10% multi-year volume discount. Discounts above 12% require explicit Sales Manager or Admin approval prior to MSA issuance.",
  },
  {
    id: "kb-003",
    title: "Deal Stagnation & Negotiation Rescue Guide",
    category: "SALES_PLAYBOOK",
    content:
      "If an opportunity in PROPOSAL or NEGOTIATION has no logged activity within 7 days, risk increases sharply. Reps should schedule an executive sponsor alignment call and share the mutual close plan.",
  },
  {
    id: "kb-004",
    title: "Inbound Lead Qualification Rubric (BANT)",
    category: "LEAD_QUALIFICATION",
    content:
      "Leads scoring >= 80 with verified Budget, Authority, Need, and Timeline within 60 days should be converted into Opportunities within 24 hours of discovery.",
  },
];

let documents = [...DEFAULT_PLAYBOOKS];

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function computeOverlapScore(queryTokens, docText) {
  if (queryTokens.length === 0) return 0;
  const docTokens = new Set(tokenize(docText));
  let hits = 0;
  for (const qt of queryTokens) {
    if (docTokens.has(qt)) hits += 1;
  }
  return Number((hits / queryTokens.length).toFixed(3));
}

export function ingestKnowledgeDocument({ title, category = "GENERAL", content }) {
  const doc = {
    id: `kb-${uuidv4().slice(0, 6)}`,
    title,
    category,
    content,
  };
  documents.unshift(doc);
  return doc;
}

export function searchKnowledgeBase(query, topK = 2) {
  const qTokens = tokenize(query);
  const scored = documents
    .map((doc) => {
      const titleBoost = computeOverlapScore(qTokens, doc.title) * 0.4;
      const bodyScore = computeOverlapScore(qTokens, doc.content) * 0.6;
      const score = Number((titleBoost + bodyScore).toFixed(3));
      return { ...doc, score };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, topK);
}

export function listKnowledgeDocuments() {
  return documents;
}

export function resetKnowledgeBase() {
  documents = [...DEFAULT_PLAYBOOKS];
}