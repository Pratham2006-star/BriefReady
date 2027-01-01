"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { getAnalysis } from "@/services/request.service";
import type { Brief } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { AnalysisSummary } from "@/components/analysis/AnalysisSummary";

export default function AnalysePage() {
  const { requestId } = useParams<{ requestId: string }>();
  const { user } = useAuth();
  const [brief, setBrief] = useState<Brief | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    setReady(false);
    setError("");
    void getAnalysis(user.id, requestId).then(setBrief).catch(caught => {
      setError(caught instanceof Error ? caught.message : "Could not load this analysis.");
    }).finally(() => setReady(true));
  }, [requestId, user]);
  return <AppShell><div className="page-container narrow"><p className="eyebrow">ANALYSIS</p>  {brief ? <AnalysisSummary brief={brief} /> : error ? <p className="form-error" role="alert">{error}</p> : ready ? <Card className="empty-state"><h2>Analysis not found</h2><p>This request may have been removed from this account.</p><Link className="button" href="/projects">Browse projects</Link></Card> : <p className="subtle">Loading analysis…</p>}</div></AppShell>;
}
