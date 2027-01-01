import type { Brief, Requirement, User } from "@/types";
import { ApiError, apiRequest, jsonBody } from "./api-client";

export async function listBriefs(_userId: string): Promise<Brief[]> {
  return apiRequest<Brief[]>("/briefs");
}

export async function getBrief(_userId: string, id: string): Promise<Brief | null> {
  try {
    return await apiRequest<Brief>(`/briefs/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function saveBrief(_userId: string, brief: Brief): Promise<Brief> {
  return updateBriefRequirements(_userId, brief.id, brief.requirements);
}

export async function updateBriefRequirements(
  _userId: string,
  id: string,
  requirements: Requirement[],
): Promise<Brief> {
  return apiRequest<Brief>(`/briefs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: jsonBody({ requirements }),
  });
}

export async function completeBrief(
  _userId: string,
  id: string,
): Promise<{ brief: Brief; user: Pick<User, "id" | "tokens"> }> {
  return apiRequest<{ brief: Brief; user: Pick<User, "id" | "tokens"> }>(
    `/briefs/${encodeURIComponent(id)}/complete`,
    { method: "POST" },
  );
}

export async function deleteBrief(_userId: string, id: string): Promise<void> {
  await apiRequest<void>(`/briefs/${encodeURIComponent(id)}`, { method: "DELETE" });
}
