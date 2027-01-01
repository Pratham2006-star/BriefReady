import Link from "next/link";
import type { Brief } from "@/types";
import { Card } from "@/components/ui/Card";

export function AnalysisSummary({ brief }: { brief: Brief }) {
  const confirmed = brief.requirements.filter(item => item.status === "confirmed").length;
  const questions = brief.requirements.filter(item => item.status !== "confirmed").length;
  return (
    <>
      <h1>Analysis is ready.</h1>
      <p className="subtle">Your request has been organised into a traceable brief.</p>
      <Card className="analysis-result">
        <div><b>{brief.title}</b><p className="subtle">{confirmed} confirmed · {questions} open questions</p></div>
        <Link href={`/brief/${brief.id}`} className="button button-primary">View project brief →</Link>
      </Card>
    </>
  );
}
