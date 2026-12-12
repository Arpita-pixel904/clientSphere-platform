import { initialCompanies } from "@/lib/mockData";

export default function CompaniesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Companies & Accounts</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialCompanies.map((c) => (
          <div key={c.id} className="bg-white p-5 rounded-xl border border-slate-200">
            <h2 className="text-lg font-bold">{c.name}</h2>
            <p className="text-xs text-slate-500">{c.domain} • {c.industry}</p>
            <div className="mt-3 flex gap-6 text-xs text-slate-600">
              <span>Size: {c.size}</span>
              <span>ARR: ₹{(c.annualRevenue / 100000).toFixed(1)} L</span>
              <span>Active Deals: {c.activeDeals}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}