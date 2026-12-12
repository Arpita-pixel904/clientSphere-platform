"use client";

import { useState } from "react";
import { DealStage, Opportunity } from "@/types/crm";

const STAGES: { key: DealStage; label: string }[] = [
  { key: "PROSPECTING", label: "Prospecting" },
  { key: "QUALIFICATION", label: "Qualification" },
  { key: "PROPOSAL", label: "Proposal" },
  { key: "NEGOTIATION", label: "Negotiation" },
  { key: "CLOSED_WON", label: "Closed Won" },
];

export default function PipelineKanban({ initialDeals }: { initialDeals: Opportunity[] }) {
  const [deals, setDeals] = useState<Opportunity[]>(initialDeals);

  const moveStage = (id: string, nextStage: DealStage) => {
    setDeals((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              stage: nextStage,
              probability: nextStage === "CLOSED_WON" ? 100 : d.probability,
            }
          : d
      )
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {STAGES.map((stage) => {
        const stageDeals = deals.filter((d) => d.stage === stage.key);
        const total = stageDeals.reduce((sum, d) => sum + d.amount, 0);

        return (
          <div key={stage.key} className="bg-slate-100 rounded-xl p-3 border border-slate-200 min-h-[420px]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">{stage.label}</h3>
              <span className="text-xs bg-white px-2 py-0.5 rounded-full font-semibold text-slate-600">
                {stageDeals.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3 font-medium">₹{(total / 100000).toFixed(2)} L</p>

            <div className="space-y-2.5">
              {stageDeals.map((deal) => (
                <div key={deal.id} className="bg-white p-3 rounded-lg shadow-sm border border-slate-200">
                  <p className="text-sm font-semibold text-slate-900">{deal.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{deal.companyName}</p>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="font-bold text-indigo-600">₹{deal.amount.toLocaleString("en-IN")}</span>
                    <span className="text-slate-500">{deal.probability}%</span>
                  </div>
                  <select
                    aria-label="Change deal stage"
                    value={deal.stage}
                    onChange={(e) => moveStage(deal.id, e.target.value as DealStage)}
                    className="mt-2.5 w-full text-xs border border-slate-200 rounded px-2 py-1 bg-slate-50"
                  >
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        Move to {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}