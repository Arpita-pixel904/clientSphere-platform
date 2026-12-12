import PipelineKanban from "@/components/crm/PipelineKanban";
import ActivityTimeline from "@/components/crm/ActivityTimeline";
import { initialActivities, initialCompanies, initialLeads, initialOpportunities } from "@/lib/mockData";

export default function DashboardPage() {
  const openPipeline = initialOpportunities
    .filter((o) => o.stage !== "CLOSED_WON" && o.stage !== "CLOSED_LOST")
    .reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Revenue & Pipeline Overview</h1>
        <p className="text-sm text-slate-500">Enterprise CRM workspace for leads, accounts, and deal velocity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Active Leads</p>
          <p className="text-2xl font-bold mt-1">{initialLeads.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Accounts</p>
          <p className="text-2xl font-bold mt-1">{initialCompanies.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Open Pipeline</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">₹{(openPipeline / 100000).toFixed(2)} L</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Closed Won (MTD)</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">₹4.20 L</p>
        </div>
      </div>

      <PipelineKanban initialDeals={initialOpportunities} />
      <ActivityTimeline items={initialActivities} />
    </div>
  );
}