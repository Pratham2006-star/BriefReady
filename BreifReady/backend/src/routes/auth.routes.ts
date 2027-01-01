import { Router } from "express";
import { z } from "zod";
import { env } from "../config/environment";
import { requireAuth, getAuthenticatedUser } from "../middleware/auth.middleware";
import { createRateLimit } from "../middleware/rate-limit.middleware";
import { deleteSession, loginAccount, registerAccount } from "../services/auth.service";
import { asyncHandler } from "../utils/async-handler";

const router = Router();
const authRateLimit = createRateLimit({ keyPrefix: "auth", windowSeconds: 60, maxRequests: 10 });
const credentialsSchema = z.object({
  email: z.string().email().max(320).transform(value => value.trim().toLowerCase()),
  password: z.string().min(8).max(128),
});
const registerSchema = credentialsSchema.extend({
  name: z.string().trim().min(2).max(80),
});
const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

router.post("/register", authRateLimit, asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const { user, sessionId } = await registerAccount(input);
  res.cookie("briefready_session", sessionId, { ...cookieOptions, signed: true });
  res.status(201).json({ user });
}));

router.post("/login", authRateLimit, asyncHandler(async (req, res) => {
  const input = credentialsSchema.parse(req.body);
  const { user, sessionId } = await loginAccount(input.email, input.password);
  res.cookie("briefready_session", sessionId, { ...cookieOptions, signed: true });
  res.json({ user });
}));

router.post("/logout", asyncHandler(async (req, res) => {
  const sessionId = req.signedCookies?.briefready_session;
  if (typeof sessionId === "string") await deleteSession(sessionId);
  res.clearCookie("briefready_session", cookieOptions);
  res.status(204).end();
}));

router.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const { sessionId: _sessionId, ...user } = getAuthenticatedUser(req);
  res.json({ user });
}));

export default router;
