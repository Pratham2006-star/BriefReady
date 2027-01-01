"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ProjectForm } from "@/components/project/ProjectForm";
import { useProjects } from "@/hooks/use-projects";

export default function NewProjectPage() {
  const { create } = useProjects();
  const router = useRouter();
  return <AppShell><div className="page-container narrow"><Link className="back-link" href="/projects">← Projects</Link><header className="page-heading compact"><div><p className="eyebrow">NEW PROJECT</p><h1>Set the scene.</h1><p className="subtle">Add a little context before you start working through requests.</p></div></header><section className="form-panel"><ProjectForm onSubmit={async data => { const project = await create(data); router.push(`/projects/${project.id}`); }} /></section></div></AppShell>;
}
