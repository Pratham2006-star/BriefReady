import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default("http://localhost:3000,http://127.0.0.1:3000"),
  DATABASE_URL: z.string().min(1).optional(),
  REDIS_URL: z.string().min(1).optional(),
  AUTH_COOKIE_SECRET: z.string().min(16).default("dev-only-secret-change-in-prod"),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default("gemini-3.5-flash-lite"),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
}).superRefine((value, context) => {
  if (value.NODE_ENV === "production") {
    if (!value.DATABASE_URL) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["DATABASE_URL"], message: "Required in production" });
    }
    if (!value.REDIS_URL) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["REDIS_URL"], message: "Required for distributed auth rate limiting in production" });
    }
    if (value.AUTH_COOKIE_SECRET === "dev-only-secret-change-in-prod") {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["AUTH_COOKIE_SECRET"], message: "Set a private production secret" });
    }
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid backend environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;