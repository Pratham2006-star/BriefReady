"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { ProjectCard } from "@/components/project/ProjectCard";
import { Card } from "@/components/ui/Card";
import { useProjects } from "@/hooks/use-projects";

export default function ProjectsPage() {
  const { projects, ready, error } = useProjects();
  return <AppShell><div className="page-container"><header className="page-heading"><div><p className="eyebrow">YOUR WORK</p><h1>Projects</h1><p className="subtle">Keep every client and their requests organised.</p></div><Link href="/projects/new" className="button button-primary">＋ New project</Link></header>
    {error && <p className="form-error" role="alert">{error}</p>}
    {projects.length ? <div className="project-grid">{projects.map(project => <ProjectCard key={project.id} project={project} />)}</div> : ready && !error ? <Card className="empty-state"><span className="empty-icon">▦</span><h3>No projects yet</h3><p>Create your first project and give your client requests a home.</p><Link className="button button-primary" href="/projects/new">Create a project</Link></Card> : <p className="subtle">Loading projects…</p>}
  </div></AppShell>;
}
