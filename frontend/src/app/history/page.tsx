"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { listBriefs } from "@/services/brief.service";
import { getProject } from "@/services/project.service";
import type { Brief, Project } from "@/types";
import { formatDate } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

export default function HistoryPage() {
  const { user } = useAuth();
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [projects, setProjects] = useState<Record<string, Project | null>>({});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    let active = true;
    setReady(false);
    setError("");
    void listBriefs(user.id).then(async items => {
      const pairs = await Promise.all(items.map(async brief => [brief.id, await getProject(user.id, brief.projectId)] as const));
      if (active) {
        setBriefs(items);
        setProjects(Object.fromEntries(pairs));
      }
    }).catch(caught => {
      if (active) setError(caught instanceof Error ? caught.message : "Could not load analysis history.");
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, [user]);
  return <AppShell><div className="page-container"><header className="page-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h1>Analysis history</h1><p className="subtle">Every request you’ve made clearer, in one place.</p></div></header>
    {error && <p className="form-error" role="alert">{error}</p>}
    {briefs.length ? <div className="history-list">{briefs.map(brief => <Link href={`/brief/${brief.id}`} className="history-row" key={brief.id}><Card><div className="history-row-top"><span className="eyebrow">{projects[brief.id]?.name ?? "PROJECT"}</span><span className="subtle">{formatDate(brief.createdAt)}</span></div><h3>{brief.title}</h3><p className="subtle">{brief.requirements.filter(item => item.status === "missing").length} open questions · {brief.requirements.filter(item => item.status === "unclear").length} need clarification</p></Card></Link>)}</div> : ready && !error ? <Card className="empty-state"><h3>No analyses yet</h3><p>Start with a client request inside one of your projects.</p><Link className="button button-primary" href="/projects">Open projects</Link></Card> : <p className="subtle">Loading analysis history…</p>}
  </div></AppShell>;
}
