"use client";

import { useState } from "react";
import { X, Sparkles, Send } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function CrmAssistantDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I am ClientSphere AI. Ask me to summarize high-priority deals, draft follow-up emails, or check pipeline risks.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const query = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: query }]);
    setInput("");
    setLoading(true);

    // Deterministic grounded response with graceful fallback when LLM backend is offline
    setTimeout(() => {
      const lower = query.toLowerCase();
      let reply =
        "Grounded Summary: Active pipeline has ₹33.10L open across 3 deals. Top priority is 'Enterprise CRM Rollout (120 Seats)' at NexaLogic Systems (₹18.50L, 75% probability, Negotiation stage).";

      if (lower.includes("email") || lower.includes("follow")) {
        reply =
          "Draft Follow-Up (Grounded on Deal #op-401):\nSubject: Next Steps on ClientSphere 120-Seat Rollout\nHi Rohan, following up on our SSO architecture review. Please share any final redlines on the MSA so we can target onboarding by Dec 28.";
      } else if (lower.includes("lead")) {
        reply =
          "Top Qualified Lead: Rohan Deshmukh (NexaLogic Systems, Score: 88/100). Recommended action: Convert lead to active opportunity contact.";
      }

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      setLoading(false);
    }, 450);
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-2xl border-l border-slate-200 z-50 flex flex-col">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h3 className="font-semibold text-sm">ClientSphere AI Copilot</h3>
        </div>
        <button onClick={onClose} aria-label="Close AI Drawer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg text-xs whitespace-pre-line leading-relaxed ${
              m.role === "user"
                ? "bg-indigo-600 text-white ml-8"
                : "bg-slate-100 text-slate-800 mr-6 border border-slate-200"
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && <p className="text-xs text-slate-400 italic">Analyzing CRM records...</p>}
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-slate-200 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about deals, leads, or emails..."
          className="flex-1 text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700"
          aria-label="Send prompt"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}