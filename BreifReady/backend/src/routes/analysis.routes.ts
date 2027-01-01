import { Router } from "express";
import { z } from "zod";
import { requireAuth, getAuthenticatedUser } from "../middleware/auth.middleware";
import { analyzeProjectRequest, getAnalysis } from "../services/analysis.service";
import { asyncHandler } from "../utils/async-handler";

const router = Router();
router.use(requireAuth);

router.post("/projects/:projectId", asyncHandler(async (req, res) => {
  const body = z.object({ text: z.string().trim().min(1).max(12000) }).parse(req.body);
  const projectId = z.string().uuid().parse(req.params.projectId);
  const result = await analyzeProjectRequest(getAuthenticatedUser(req).id, projectId, body.text);
  res.status(201).json(result);
}));

router.get("/:requestId", asyncHandler(async (req, res) => {
  const requestId = z.string().uuid().parse(req.params.requestId);
  res.json(await getAnalysis(getAuthenticatedUser(req).id, requestId));
}));

export default router;
