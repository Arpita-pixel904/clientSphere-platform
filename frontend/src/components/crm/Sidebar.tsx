"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Contact2, Building2, Kanban, Sparkles } from "lucide-react";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/contacts", label: "Contacts", icon: Contact2 },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/pipeline", label: "Pipeline Kanban", icon: Kanban },
];

export default function Sidebar({ onOpenAI }: { onOpenAI: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col min-h-screen p-4 border-r border-slate-800">
      <div className="mb-8 px-2">
        <span className="text-xs uppercase tracking-wider text-indigo-400 font-semibold">Enterprise CRM</span>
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

      <button
        onClick={onOpenAI}
        className="mt-4 flex items-center justify-center gap-2 w-full bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 py-2.5 px-3 rounded-lg text-sm font-medium transition"
      >
        <Sparkles className="w-4 h-4" />
        AI CRM Assistant
      </button>
    </aside>
  );
}