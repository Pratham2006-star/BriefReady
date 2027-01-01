import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { getSessionUser, type PublicUser } from "../services/auth.service";

export type UserRole = "user" | "admin";

export interface AuthUser extends PublicUser {
  sessionId: string;
}

export type AuthenticatedRequest = Request & { user?: AuthUser };

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const signedSession = req.signedCookies?.briefready_session;
  if (typeof signedSession !== "string") return next(AppError.unauthorized());

  void getSessionUser(signedSession).then((user) => {
    if (!user) return next(AppError.unauthorized());
    req.user = { ...user, sessionId: signedSession };
    next();
  }).catch(next);
}

export function getAuthenticatedUser(req: Request): AuthUser {
  const user = (req as AuthenticatedRequest).user;
  if (!user) throw AppError.unauthorized();
  return user;
}