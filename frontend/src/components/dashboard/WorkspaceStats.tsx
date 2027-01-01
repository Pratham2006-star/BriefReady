import { Card } from "@/components/ui/Card";
import { ANALYSIS_COST } from "@/lib/constants";

export function WorkspaceStats({ projectCount, analysisCount, tokens }: { projectCount: number; analysisCount: number; tokens: number }) {
  return (
    <section className="stats-grid" aria-label="Workspace summary">
      <Card className="stat-card"><span>Active projects</span><b>{projectCount}</b><small>All your client work</small></Card>
      <Card className="stat-card"><span>Analyses run</span><b>{analysisCount}</b><small>Requests made clearer</small></Card>
      <Card className="stat-card"><span>Tokens available</span><b>{tokens}</b><small>{ANALYSIS_COST} tokens per analysis</small></Card>
    </section>
  );
}
