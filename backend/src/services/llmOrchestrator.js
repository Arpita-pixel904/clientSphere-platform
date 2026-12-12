import { store } from "../store/crmStore.js";

function gatherGroundedContext(entityType, entityId) {
  if (entityType === "OPPORTUNITY" && entityId) {
    const deal = store.opportunities.find((o) => o.id === entityId);
    const activities = store.activities.filter((a) => a.opportunityId === entityId);
    return { deal, activities };
  }

  if (entityType === "LEAD" && entityId) {
    const lead = store.leads.find((l) => l.id === entityId);
    const activities = store.activities.filter((a) => a.leadId === entityId);
    return { lead, activities };
  }

  const openDeals = store.opportunities.filter(
    (o) => o.stage !== "CLOSED_WON" && o.stage !== "CLOSED_LOST"
  );
  const totalOpenAmount = openDeals.reduce((sum, d) => sum + d.amount, 0);

  return {
    totalLeads: store.leads.length,
    openDealsCount: openDeals.length,
    totalOpenAmount,
    topDeal: openDeals[0] || null,
  };
}

function buildDeterministicResponse(prompt, entityType, context) {
  if (entityType === "OPPORTUNITY" && context.deal) {
    return {
      mode: "deterministic-fallback",
      summary: `Deal '${context.deal.title}' is in ${context.deal.stage} stage valued at ₹${context.deal.amount.toLocaleString("en-IN")} (${context.deal.probability}% probability).`,
      recommendedNextAction:
        context.activities.length > 0
          ? `Follow up on last activity: "${context.activities[context.activities.length - 1].subject}".`
          : "Schedule a discovery and technical alignment call with key stakeholders.",
      groundedCitations: [context.deal.id, ...context.activities.map((a) => a.id)],
    };
  }

  if (entityType === "LEAD" && context.lead) {
    return {
      mode: "deterministic-fallback",
      summary: `Lead ${context.lead.firstName} ${context.lead.lastName} (${context.lead.companyName || "Unknown"}) has status ${context.lead.status} with score ${context.lead.score}/100.`,
      recommendedNextAction:
        context.lead.score >= 75
          ? "Convert lead into an active Opportunity immediately."
          : "Send personalized outreach email and qualify budget/timeline.",
      groundedCitations: [context.lead.id],
    };
  }

  return {
    mode: "deterministic-fallback",
    summary: `Pipeline overview: ${context.openDealsCount} open deals totaling ₹${(context.totalOpenAmount || 0).toLocaleString("en-IN")} across ${context.totalLeads} active leads.`,
    recommendedNextAction: context.topDeal
      ? `Prioritize closing '${context.topDeal.title}' (${context.topDeal.stage}).`
      : "Focus on qualifying inbound leads.",
    groundedCitations: context.topDeal ? [context.topDeal.id] : [],
  };
}

export async function runCrmCopilot({ prompt, entityType = "PIPELINE", entityId }) {
  const context = gatherGroundedContext(entityType, entityId);
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return buildDeterministicResponse(prompt, entityType, context);
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are ClientSphere CRM Copilot. Reply ONLY using grounded CRM context provided. Return valid JSON with keys: summary, recommendedNextAction, groundedCitations (array of IDs).",
          },
          {
            role: "user",
            content: JSON.stringify({ prompt, entityType, context }),
          },
        ],
      }),
    });

    if (!response.ok) {
      return buildDeterministicResponse(prompt, entityType, context);
    }

    const data = await response.json();
    const parsed = JSON.parse(data.choices[0].message.content);
    return {
      mode: "llm-live",
      summary: parsed.summary || "",
      recommendedNextAction: parsed.recommendedNextAction || "",
      groundedCitations: Array.isArray(parsed.groundedCitations) ? parsed.groundedCitations : [],
    };
  } catch {
    return buildDeterministicResponse(prompt, entityType, context);
  }
}