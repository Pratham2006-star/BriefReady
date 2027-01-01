import Link from "next/link";
import type { Project } from "@/types";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.id}`} className="project-card-link">
      <Card className="project-card">
        <div className="project-card-top"><span className="project-icon">▦</span><span className="subtle">{formatDate(project.createdAt)}</span></div>
        <h3>{project.name}</h3>
        <p>{project.client || "No client added"}</p>
        <div className="project-card-bottom"><span>{project.requests.length} requests</span><span className="arrow">↗</span></div>
      </Card>
    </Link>
  );
}
