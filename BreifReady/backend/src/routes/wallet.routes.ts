import { Router } from "express";
import { requireAuth, getAuthenticatedUser } from "../middleware/auth.middleware";
import { getWalletBalance } from "../services/analysis.service";
import { asyncHandler } from "../utils/async-handler";

const router = Router();
router.use(requireAuth);

router.get("/", asyncHandler(async (req, res) => {
  const balance = await getWalletBalance(getAuthenticatedUser(req).id);
  res.json({ balance });
}));

export default router;
