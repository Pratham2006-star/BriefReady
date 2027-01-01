import type { NextFunction, Request, Response } from "express";
import { getRedisClient } from "../config/redis";
import { env } from "../config/environment";
import { AppError } from "../utils/app-error";

interface RateLimitOptions {
  keyPrefix: string;
  windowSeconds: number;
  maxRequests: number;
}

const memoryStore = new Map<string, { count: number; resetAt: number }>();
let warnedRedisUnavailable = false;

export function createRateLimit(options: RateLimitOptions) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const actor = req.ip || "unknown";
    const key = `rl:${options.keyPrefix}:${actor}`;

    if (!env.REDIS_URL && env.NODE_ENV === "production") {
      next(new AppError("Redis is required for authentication rate limiting.", 503, "RATE_LIMIT_UNAVAILABLE"));
      return;
    }

    try {
      if (env.REDIS_URL) {
        const redis = getRedisClient();
        if (redis.status === "wait") {
          await redis.connect();
        }
        const count = await redis.incr(key);
        if (count === 1) {
          await redis.expire(key, options.windowSeconds);
        }
        res.setHeader("X-RateLimit-Limit", String(options.maxRequests));
        res.setHeader("X-RateLimit-Remaining", String(Math.max(0, options.maxRequests - count)));

        if (count > options.maxRequests) {
          res.status(429).json({ error: "Too many requests. Please try again shortly." });
          return;
        }
        next();
        return;
      }
    } catch (error) {
      if (env.NODE_ENV === "production") {
        next(error);
        return;
      }
      if (!warnedRedisUnavailable) {
        console.warn("Redis rate limiting is unavailable; using the development in-memory limiter.", error);
        warnedRedisUnavailable = true;
      }
    }

    const now = Date.now();
    const entry = memoryStore.get(key);
    if (!entry || entry.resetAt <= now) {
      memoryStore.set(key, { count: 1, resetAt: now + options.windowSeconds * 1000 });
      next();
      return;
    }

    entry.count += 1;
    if (entry.count > options.maxRequests) {
      res.status(429).json({ error: "Too many requests. Please try again shortly." });
      return;
    }
    next();
  };
}