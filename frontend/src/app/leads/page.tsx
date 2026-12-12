"use client";

import { useState } from "react";
import { initialLeads } from "@/lib/mockData";
import { Lead } from "@/types/crm";

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");

  const addLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const [firstName, ...rest] = name.trim().split(" ");
    setLeads([
      {
        id: `ld-${Date.now()}`,
        firstName,
        lastName: rest.join(" ") || "-",
        email: email.trim(),
        companyName: companyName.trim() || "Independent",
        source: "Manual Entry",
        status: "NEW",
        score: 70,
        ownerName: "Arpita Gupta",
      },
      ...leads,
    ]);
    setName("");
    setEmail("");
    setCompanyName("");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Leads Management</h1>

      <form onSubmit={addLead} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          required
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Work Email"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          required
        />
        <input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Company"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          + Add Lead
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Lead</th>
              <th className="p-3">Company</th>
              <th className="p-3">Status</th>
              <th className="p-3">Score</th>
              <th className="p-3">Owner</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id} className="border-b border-slate-100">
                <td className="p-3">
                  <p className="font-semibold">{l.firstName} {l.lastName}</p>
                  <p className="text-xs text-slate-500">{l.email}</p>
                </td>
                <td className="p-3">{l.companyName}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-50 text-indigo-700 font-medium">
                    {l.status}
                  </span>
                </td>
                <td className="p-3 font-semibold">{l.score}</td>
                <td className="p-3 text-slate-600">{l.ownerName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}