"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { RequestComposer } from "@/components/request/RequestComposer";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/hooks/use-auth";
import { useProjects } from "@/hooks/use-projects";
import type { Project } from "@/types";
import { analyzeRequest } from "@/services/request.service";
import { ApiError } from "@/services/api-client";
import { formatDate } from "@/lib/utils";

export default function ProjectPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const { projects, ready, error: projectsError } = useProjects();
  const { user, updateUser } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  useEffect(() => { setProject(projects.find(item => item.id === params.projectId) ?? null); }, [projects, params.projectId]);

  async function analyze(text: string) {
    if (!user || !project) throw new Error("Could not open this project.");
    try {
      const result = await analyzeRequest(user, project, text);
      updateUser(result.user);
      router.push(`/brief/${result.brief.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.code === "NO_TOKENS") router.push("/wallet");
      throw error;
    }
  }

  return <AppShell><div className="page-container">
    <Link className="back-link" href="/projects">← Projects</Link>
    {project ? <>
      <header className="page-heading"><div><p className="eyebrow">{project.client || "PROJECT"}</p><h1>{project.name}</h1><p className="subtle">{project.description || "A dedicated home for client requests and project decisions."}</p></div></header>
      <section className="section-block"><div className="section-heading"><div><h2>New client request</h2><p className="subtle">Paste a message. We’ll keep each finding tied to its source.</p></div></div><Card className="composer-card"><RequestComposer tokens={user?.tokens ?? 0} onAnalyze={analyze} /></Card></section>
      <section className="section-block"><div className="section-heading"><div><h2>Recent requests</h2><p className="subtle">Analysis history for this project.</p></div></div>
        {project.requests.length ? <div className="request-list">{project.requests.map(request => <Link href={`/analyse/${request.id}`} className="request-row" key={request.id}><span className="request-icon">↗</span><span className="request-copy"><b>{request.text.slice(0, 100)}</b><small>{formatDate(request.createdAt)} · Analysed</small></span><span>→</span></Link>)}</div> : <Card className="small-empty">No requests yet. Paste the first one above.</Card>}
      </section>
    </> : projectsError ? <p className="form-error" role="alert">{projectsError}</p> : ready && <Card className="empty-state"><h2>Project not found</h2><p>It may have been removed from this account.</p><Link href="/projects" className="button">Back to projects</Link></Card>}
  </div></AppShell>;
}
