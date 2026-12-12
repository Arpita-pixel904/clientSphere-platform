import PipelineKanban from "@/components/crm/PipelineKanban";
import { initialOpportunities } from "@/lib/mockData";

export default function PipelinePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Sales Pipeline Board</h1>
      <PipelineKanban initialDeals={initialOpportunities} />
    </div>
  );
}