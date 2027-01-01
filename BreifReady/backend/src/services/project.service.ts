import { randomUUID } from "node:crypto";
import { query } from "../config/database";
import { AppError } from "../utils/app-error";

export interface ProjectRequest {
  id: string;
  projectId: string;
  text: string;
  status: "ready" | "analysed";
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  description: string;
  createdAt: string;
  requests: ProjectRequest[];
}

interface ProjectRow {
  id: string;
  name: string;
  client: string;
  description: string;
  created_at: Date;
}

interface RequestRow {
  id: string;
  project_id: string;
  text: string;
  status: "ready" | "analysed";
  created_at: Date;
}

function mapProject(row: ProjectRow, requests: ProjectRequest[] = []): Project {
  return {
    id: row.id,
    name: row.name,
    client: row.client,
    description: row.description,
    createdAt: row.created_at.toISOString(),
    requests,
  };
}

export async function listProjects(userId: string): Promise<Project[]> {
  const projects = await query<ProjectRow>(
    `SELECT id, name, client, description, created_at
     FROM projects WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
  if (projects.rows.length === 0) return [];

  const ids = projects.rows.map(project => project.id);
  const requests = await query<RequestRow>(
    `SELECT id, project_id, text, status, created_at
     FROM requests WHERE user_id = $1 AND project_id = ANY($2::uuid[])
     ORDER BY created_at DESC`,
    [userId, ids]
  );
  const byProject = new Map<string, ProjectRequest[]>();
  for (const row of requests.rows) {
    const records = byProject.get(row.project_id) ?? [];
    records.push({
      id: row.id,
      projectId: row.project_id,
      text: row.text,
      status: row.status,
      createdAt: row.created_at.toISOString(),
    });
    byProject.set(row.project_id, records);
  }
  return projects.rows.map(project => mapProject(project, byProject.get(project.id) ?? []));
}

export async function getProject(userId: string, projectId: string): Promise<Project> {
  const result = await query<ProjectRow>(
    `SELECT id, name, client, description, created_at
     FROM projects WHERE id = $1 AND user_id = $2`,
    [projectId, userId]
  );
  const row = result.rows[0];
  if (!row) throw AppError.notFound("Project not found.");
  const requests = await query<RequestRow>(
    `SELECT id, project_id, text, status, created_at
     FROM requests WHERE project_id = $1 AND user_id = $2
     ORDER BY created_at DESC`,
    [projectId, userId]
  );
  return mapProject(row, requests.rows.map(request => ({
    id: request.id,
    projectId: request.project_id,
    text: request.text,
    status: request.status,
    createdAt: request.created_at.toISOString(),
  })));
}

export async function createProject(
  userId: string,
  input: { name: string; client: string; description: string }
): Promise<Project> {
  const result = await query<ProjectRow>(
    `INSERT INTO projects (id, user_id, name, client, description)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, client, description, created_at`,
    [randomUUID(), userId, input.name, input.client, input.description]
  );
  return mapProject(result.rows[0]);
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: Partial<{ name: string; client: string; description: string }>
): Promise<Project> {
  const current = await getProject(userId, projectId);
  const result = await query<ProjectRow>(
    `UPDATE projects SET name = $3, client = $4, description = $5
     WHERE id = $1 AND user_id = $2
     RETURNING id, name, client, description, created_at`,
    [
      projectId,
      userId,
      input.name ?? current.name,
      input.client ?? current.client,
      input.description ?? current.description,
    ]
  );
  if (!result.rows[0]) throw AppError.notFound("Project not found.");
  return getProject(userId, result.rows[0].id);
}

export async function deleteProject(userId: string, projectId: string): Promise<void> {
  const result = await query("DELETE FROM projects WHERE id = $1 AND user_id = $2", [projectId, userId]);
  if (result.rowCount === 0) throw AppError.notFound("Project not found.");
}
