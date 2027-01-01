import type { Brief, Project, User } from "@/types";
import { ApiError, apiRequest, jsonBody } from "./api-client";

export async function analyzeRequest(user: User, project: Project, text: string) {
  const response = await apiRequest<{
    brief: Brief;
    user: Pick<User, "id" | "tokens">;
    analysisMode: "rules" | "gemini";
  }>(`/analysis/projects/${encodeURIComponent(project.id)}`, {
    method: "POST",
    body: jsonBody({ text }),
  });
  return {
    ...response,
    user: { ...user, ...response.user },
  };
}

export async function getAnalysis(_userId: string, requestId: string): Promise<Brief | null> {
  try {
    return await apiRequest<Brief>(`/analysis/${encodeURIComponent(requestId)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
