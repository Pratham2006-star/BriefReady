"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ProjectCard } from "@/components/project/ProjectCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/hooks/use-auth";
import { useProjects } from "@/hooks/use-projects";
import { WorkspaceStats } from "@/components/dashboard/WorkspaceStats";

export default function DashboardPage() {
  const { user } = useAuth();
  const { projects, ready, error } = useProjects();
  const router = useRouter();
  return <AppShell><div className="page-container">
    <header className="page-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Good work starts with clarity{user ? `, ${user.name.split(" ")[0]}` : ""}.</h1><p className="subtle">Keep every client request, decision, and open question in one place.</p></div><Link href="/projects/new" className="button button-primary">＋ New project</Link></header>
    {error && <p className="form-error" role="alert">{error}</p>}
    <WorkspaceStats projectCount={projects.length} analysisCount={projects.reduce((n, project) => n + project.requests.length, 0)} tokens={user?.tokens ?? 0} />
    <section className="section-block"><div className="section-heading"><div><h2>Recent projects</h2><p className="subtle">A home for each client and request.</p></div><Link href="/projects">All projects →</Link></div>
      {projects.length ? <div className="project-grid">{projects.slice(0, 3).map(project => <ProjectCard key={project.id} project={project} />)}</div> : ready && !error ? <Card className="empty-state"><span className="empty-icon">✳</span><h3>Your next clear brief starts here.</h3><p>Create a project, paste a client request, and see what’s confirmed, unclear, or still missing.</p><Button variant="primary" onClick={() => router.push("/projects/new")}>Create your first project <span>→</span></Button></Card> : <p className="subtle">Loading projects…</p>}
    </section>
  </div></AppShell>;
}
