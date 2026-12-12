"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Contact2,
  Building2,
  Kanban,
  BarChart3,
  Zap,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/contacts", label: "Contacts", icon: Contact2 },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/pipeline", label: "Pipeline Kanban", icon: Kanban },
  { href: "/analytics", label: "Forecast & Analytics", icon: BarChart3 },
  { href: "/workflows", label: "Workflows & Campaigns", icon: Zap },
];

export default function Sidebar({ onOpenAI }: { onOpenAI: () => void }) {
  const pathname = usePathname();
  const { user, backendOnline, loginAsDemo } = useAuth();

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col min-h-screen p-4 border-r border-slate-800 shrink-0">
      <div className="mb-6 px-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-indigo-400 font-semibold">
            Enterprise CRM
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
              backendOnline ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {backendOnline ? "API Live" : "Demo Mode"}
          </span>
        </div>
        <h1 className="text-xl font-bold text-white mt-0.5">ClientSphere</h1>
      </div>

      <nav className="space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-xs space-y-2">
        <div>
          <p className="font-semibold text-white">{user.name}</p>
          <p className="text-indigo-300 text-[11px]">{user.role} • {user.teamId}</p>
        </div>
        <select
          aria-label="Switch Demo Role"
          value={user.email}
          onChange={(e) => loginAsDemo(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200"
        >
          <option value="admin@clientsphere.io">Switch: Admin</option>
          <option value="manager.west@clientsphere.io">Switch: Sales Manager</option>
          <option value="arpita@clientsphere.io">Switch: Sales Rep (West)</option>
          <option value="kabir@clientsphere.io">Switch: Sales Rep (South)</option>
          <option value="support@clientsphere.io">Switch: Support (Read-Only)</option>
        </select>
      </div>

      <button
        onClick={onOpenAI}
        className="mt-3 flex items-center justify-center gap-2 w-full bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 py-2.5 px-3 rounded-lg text-sm font-medium transition"
      >
        <Sparkles className="w-4 h-4" />
        AI CRM Assistant
      </button>
    </aside>
  );
}