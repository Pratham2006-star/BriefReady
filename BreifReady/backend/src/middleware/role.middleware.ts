import type { NextFunction, Response } from "express";
import { AppError } from "../utils/app-error";
import type { AuthenticatedRequest, UserRole } from "./auth.middleware";

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(AppError.unauthorized());
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(AppError.forbidden());
    }

    next();
  };
}