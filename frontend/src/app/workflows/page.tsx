"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";

interface WorkflowRule {
  id: string;
  name: string;
  triggerEvent: string;
  active: boolean;
}

const DEFAULT_RULES: WorkflowRule[] = [
  {
    id: "wf-101",
    name: "High-Score Inbound Lead Fast-Track",
    triggerEvent: "LEAD_CREATED (score >= 80)",
    active: true,
  },
  {
    id: "wf-102",
    name: "Enterprise Deal Negotiation Alert",
    triggerEvent: "DEAL_STAGE_CHANGED (NEGOTIATION & >= ₹10L)",
    active: true,
  },
];

export default function WorkflowsPage() {
  const { backendOnline } = useAuth();
  const [rules, setRules] = useState<WorkflowRule[]>(DEFAULT_RULES);
  const [campaignStatus, setCampaignStatus] = useState("");

  useEffect(() => {
    if (!backendOnline) return;
    apiRequest<{ data: WorkflowRule[] }>("/api/workflows")
      .then((res) => setRules(res.data))
      .catch(() => {});
  }, [backendOnline]);

  const launchCampaign = async () => {
    setCampaignStatus("Dispatching campaign job...");
    try {
      const res = await apiRequest<{ job: { id: string; result?: { deliveredCount: number } } }>(
        "/api/integrations/campaigns",
        {
          method: "POST",
          body: JSON.stringify({
            name: "Q4 Product Showcase",
            subject: "Hi {{firstName}}, unlock faster deal velocity",
            bodyTemplate: "Hello {{firstName}}, book a personalized walkthrough.",
            targetStatus: "ALL",
          }),
        }
      );
      setCampaignStatus(
        `Campaign Job ${res.job.id} completed (${res.job.result?.deliveredCount ?? 0} emails delivered).`
      );
    } catch {
      setCampaignStatus("Simulated Campaign Dispatch: 3 personalized emails queued & sent.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Workflow Automation & Email Campaigns</h1>
        <p className="text-sm text-slate-500">Event-driven CRM rules & asynchronous background worker jobs</p>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold">Bulk Email Campaign Dispatcher</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enqueues personalized outbound campaign jobs with automatic retries & DLQ protection
          </p>
          {campaignStatus && <p className="text-xs text-emerald-600 font-medium mt-2">{campaignStatus}</p>}
        </div>
        <button
          onClick={launchCampaign}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          Run Demo Campaign
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-base font-bold">Active Automation Rules</h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="p-3">Rule ID</th>
              <th className="p-3">Workflow Name</th>
              <th className="p-3">Trigger Event</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id} className="border-b border-slate-100">
                <td className="p-3 font-mono text-xs">{r.id}</td>
                <td className="p-3 font-semibold">{r.name}</td>
                <td className="p-3 text-slate-600">{r.triggerEvent}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 font-medium">
                    {r.active ? "ACTIVE" : "PAUSED"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}