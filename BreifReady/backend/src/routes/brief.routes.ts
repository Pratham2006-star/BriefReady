import { Router } from "express";
import { z } from "zod";
import { requireAuth, getAuthenticatedUser } from "../middleware/auth.middleware";
import { deleteBrief, getBrief, listBriefs, updateBriefRequirements } from "../services/analysis.service";
import { asyncHandler } from "../utils/async-handler";
import { storageService } from "../services/storage.service";
import { completeBrief } from "../services/brief-completion.service";

const router = Router();
const requirementSchema = z.object({
  id: z.string().uuid(),
  area: z.string().min(1).max(120),
  status: z.enum(["confirmed", "unclear", "missing"]),
  question: z.string().max(1000),
  answer: z.string().max(5000),
  quote: z.string().max(12000).optional(),
});
router.use(requireAuth);

router.get("/", asyncHandler(async (req, res) => {
  res.json(await listBriefs(getAuthenticatedUser(req).id));
}));

router.post("/:briefId/complete", asyncHandler(async (req, res) => {
  const briefId = z.string().uuid().parse(req.params.briefId);
  res.json(await completeBrief(getAuthenticatedUser(req).id, briefId));
}));

router.get("/:briefId", asyncHandler(async (req, res) => {
  const briefId = z.string().uuid().parse(req.params.briefId);
  res.json(await getBrief(getAuthenticatedUser(req).id, briefId));
}));

router.get("/:briefId/download", asyncHandler(async (req, res) => {
  const briefId = z.string().uuid().parse(req.params.briefId);
  const userId = getAuthenticatedUser(req).id;
  const brief = await getBrief(userId, briefId);
  await storageService.saveGeneratedFile(userId, briefId, Buffer.from(JSON.stringify(brief, null, 2)));
  const file = await storageService.getGeneratedFile(userId, briefId);
  res.type(file.contentType).attachment(file.filename).send(file.contents);
}));

router.patch("/:briefId", asyncHandler(async (req, res) => {
  const briefId = z.string().uuid().parse(req.params.briefId);
  const body = z.object({ requirements: z.array(requirementSchema).max(100) }).parse(req.body);
  res.json(await updateBriefRequirements(getAuthenticatedUser(req).id, briefId, body.requirements));
}));

router.delete("/:briefId", asyncHandler(async (req, res) => {
  const briefId = z.string().uuid().parse(req.params.briefId);
  await deleteBrief(getAuthenticatedUser(req).id, briefId);
  res.status(204).end();
}));

export default router;
