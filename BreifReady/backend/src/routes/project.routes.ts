import { Router } from "express";
import { z } from "zod";
import { requireAuth, getAuthenticatedUser } from "../middleware/auth.middleware";
import { createProject, deleteProject, getProject, listProjects, updateProject } from "../services/project.service";
import { asyncHandler } from "../utils/async-handler";

const router = Router();
const createSchema = z.object({
  name: z.string().trim().min(1).max(120),
  client: z.string().trim().max(120).default(""),
  description: z.string().trim().max(1000).default(""),
});
const updateSchema = createSchema.partial();
const projectIdSchema = z.string().uuid();
router.use(requireAuth);

router.get("/", asyncHandler(async (req, res) => {
  res.json(await listProjects(getAuthenticatedUser(req).id));
}));

router.post("/", asyncHandler(async (req, res) => {
  const project = await createProject(getAuthenticatedUser(req).id, createSchema.parse(req.body));
  res.status(201).json(project);
}));

router.get("/:projectId", asyncHandler(async (req, res) => {
  const projectId = projectIdSchema.parse(req.params.projectId);
  res.json(await getProject(getAuthenticatedUser(req).id, projectId));
}));

router.patch("/:projectId", asyncHandler(async (req, res) => {
  const projectId = projectIdSchema.parse(req.params.projectId);
  res.json(await updateProject(getAuthenticatedUser(req).id, projectId, updateSchema.parse(req.body)));
}));

router.delete("/:projectId", asyncHandler(async (req, res) => {
  const projectId = projectIdSchema.parse(req.params.projectId);
  await deleteProject(getAuthenticatedUser(req).id, projectId);
  res.status(204).end();
}));

export default router;
