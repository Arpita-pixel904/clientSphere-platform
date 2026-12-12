import { v4 as uuidv4 } from "uuid";
import { store, logAudit } from "../store/crmStore.js";
import { searchKnowledgeBase } from "./ragKnowledgeBase.js";

export function assessDealRisk(dealId) {
  const deal = store.opportunities.find((o) => o.id === dealId);
  if (!deal) return null;

  const dealActivities = store.activities.filter((a) => a.opportunityId === deal.id);
  const factors = [];
  let riskScore = 15;

  if (dealActivities.length === 0) {
    riskScore += 35;
    factors.push("No logged customer activities on this opportunity");
  }
  if (deal.amount >= 1500000 && deal.probability < 80) {
    riskScore += 20;
    factors.push("High-value enterprise deal (> ₹15L) pending final commitment");
  }
  if (deal.stage === "PROPOSAL" || deal.stage === "NEGOTIATION") {
    riskScore += 15;
    factors.push(`Late-stage (${deal.stage}) requires legal/security sign-off`);
  }

  riskScore = Math.min(100, riskScore);
  const riskLevel = riskScore >= 65 ? "HIGH" : riskScore >= 40 ? "MEDIUM" : "LOW";

  return {
    dealId: deal.id,
    title: deal.title,
    stage: deal.stage,
    amount: deal.amount,
    riskScore,
    riskLevel,
    factors,
    mitigationPlaybook: searchKnowledgeBase("negotiation risk stagnation", 1)[0] || null,
  };
}

export function runAgenticWorkflow({
  prompt,
  dealId,
  confirmAction = false,
  actorId = "usr-1",
}) {
  const retrievedDocs = searchKnowledgeBase(prompt, 2);
  const deal = dealId
    ? store.opportunities.find((o) => o.id === dealId)
    : store.opportunities[0];

  const lower = prompt.toLowerCase();
  const wantsTask =
    lower.includes("task") || lower.includes("follow up") || lower.includes("schedule");

  const citations = [
    ...retrievedDocs.map((d) => ({ type: "PLAYBOOK", id: d.id, title: d.title })),
    ...(deal ? [{ type: "OPPORTUNITY", id: deal.id, title: deal.title }] : []),
  ];

  // Tool-calling path with Human-in-the-Loop confirmation guard
  if (wantsTask && deal) {
    const proposedAction = {
      tool: "create_follow_up_task",
      parameters: {
        opportunityId: deal.id,
        subject: `AI Suggested Follow-up: ${deal.title}`,
        notes: retrievedDocs[0]
          ? `Grounded on ${retrievedDocs[0].title}: ${retrievedDocs[0].content.slice(0, 110)}...`
          : "Follow up on deal progression.",
      },
    };

    if (!confirmAction) {
      return {
        status: "REQUIRES_CONFIRMATION",
        answer: `I prepared a follow-up task for '${deal.title}'. Confirm to write this task to the CRM.`,
        proposedAction,
        citations,
      };
    }

    const createdTask = {
      id: `ac-${uuidv4().slice(0, 8)}`,
      type: "TASK",
      subject: proposedAction.parameters.subject,
      notes: proposedAction.parameters.notes,
      completed: false,
      leadId: null,
      contactId: null,
      opportunityId: deal.id,
      userId: actorId,
      createdAt: new Date().toISOString(),
    };
    store.activities.unshift(createdTask);

    logAudit({
      entityType: "AI_AGENT",
      entityId: createdTask.id,
      action: "TOOL_EXECUTED",
      actorId,
      metadata: { tool: "create_follow_up_task", dealId: deal.id },
    });

    return {
      status: "EXECUTED",
      answer: `Created follow-up task '${createdTask.subject}' on opportunity ${deal.id}.`,
      executedTool: proposedAction,
      createdRecordId: createdTask.id,
      citations,
    };
  }

  // Grounded Q&A synthesis
  const synthesized =
    retrievedDocs.length > 0
      ? `Based on ${retrievedDocs.map((d) => `"${d.title}"`).join(" and ")}: ${retrievedDocs[0].content}`
      : "No matching internal playbook found; please refine your query with security, pricing, or deal terms.";

  return {
    status: "ANSWERED",
    answer: synthesized,
    citations,
  };
}