"use client";

import "./globals.css";
import { useState } from "react";
import Sidebar from "@/components/crm/Sidebar";
import CrmAssistantDrawer from "@/components/ai/CrmAssistantDrawer";
import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 flex min-h-screen">
        <AuthProvider>
          <Sidebar onOpenAI={() => setAiOpen(true)} />
          <main className="flex-1 p-6 overflow-x-auto">{children}</main>
          <CrmAssistantDrawer open={aiOpen} onClose={() => setAiOpen(false)} />
        </AuthProvider>
      </body>
    </html>
  );
}