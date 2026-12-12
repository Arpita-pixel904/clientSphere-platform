import { ActivityItem } from "@/types/crm";
import { Phone, Mail, Calendar, FileText, CheckSquare } from "lucide-react";

const iconMap = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: Calendar,
  NOTE: FileText,
  TASK: CheckSquare,
};

export default function ActivityTimeline({ items }: { items: ActivityItem[] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h2 className="text-base font-bold text-slate-900 mb-4">Recent Activity Timeline</h2>
      <div className="space-y-4">
        {items.map((item) => {
          const Icon = iconMap[item.type];
          return (
            <div key={item.id} className="flex gap-3 border-b border-slate-100 pb-3 last:border-none last:pb-0">
              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">{item.subject}</p>
                  <span className="text-xs text-slate-400">{item.timestamp}</span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{item.notes}</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {item.entityLabel} • Logged by {item.actor}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}