import type { Project } from "@/types";
import { ApiError, apiRequest, jsonBody } from "./api-client";

export async function listProjects(_userId: string): Promise<Project[]> {
  return apiRequest<Project[]>("/projects");
}

export async function getProject(_userId: string, id: string): Promise<Project | null> {
  try {
    return await apiRequest<Project>(`/projects/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function createProject(
  _userId: string,
  input: Pick<Project, "name" | "client" | "description">,
): Promise<Project> {
  return apiRequest<Project>("/projects", { method: "POST", body: jsonBody(input) });
}

export async function updateProject(_userId: string, next: Project): Promise<Project> {
  return apiRequest<Project>(`/projects/${encodeURIComponent(next.id)}`, {
    method: "PATCH",
    body: jsonBody({ name: next.name, client: next.client, description: next.description }),
  });
}

export async function deleteProject(_userId: string, id: string): Promise<void> {
  await apiRequest<void>(`/projects/${encodeURIComponent(id)}`, { method: "DELETE" });
}
