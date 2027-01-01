"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { BriefEditor } from "@/components/brief/BriefEditor";
import { getBrief } from "@/services/brief.service";
import type { Brief } from "@/types";
import { useAuth } from "@/hooks/use-auth";

export default function BriefPage() {
  const { briefId } = useParams<{ briefId: string }>();
  const { user } = useAuth();
  const [brief, setBrief] = useState<Brief | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    setReady(false);
    setError("");
    void getBrief(user.id, briefId).then(setBrief).catch(caught => {
      setError(caught instanceof Error ? caught.message : "Could not load this brief.");
    }).finally(() => setReady(true));
  }, [briefId, user]);
  return <AppShell><div className="page-container">
    {brief ? <><Link className="back-link" href={`/projects/${brief.projectId}`}>← Back to project</Link><BriefEditor initialBrief={brief} /></> : error ? <p className="form-error" role="alert">{error}</p> : ready ? <div className="empty-state"><h2>Brief not found</h2><p>It may have been removed from this account.</p><Link className="button" href="/history">Go to history</Link></div> : <p className="subtle">Loading brief…</p>}
  </div></AppShell>;
}
