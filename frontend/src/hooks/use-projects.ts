"use client";

import { useCallback, useEffect, useState } from "react";
import type { Project } from "@/types";
import * as projectsApi from "@/services/project.service";
import { useAuth } from "@/hooks/use-auth";

export function useProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) { setProjects([]); setError(null); setReady(true); return; }
    setReady(false);
    setError(null);
    try {
      setProjects(await projectsApi.listProjects(user.id));
    } catch (caught) {
      setProjects([]);
      setError(caught instanceof Error ? caught.message : "Could not load projects.");
    } finally {
      setReady(true);
    }
  }, [user]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function create(input: Pick<Project, "name" | "client" | "description">) {
    if (!user) throw new Error("Log in to create a project.");
    const project = await projectsApi.createProject(user.id, input);
    setProjects(current => [project, ...current]);
    return project;
  }

  return { projects, ready, error, refresh, create };
}
