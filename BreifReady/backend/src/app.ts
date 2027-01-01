import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Request, type Response } from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "./config/environment";
import authRoutes from "./routes/auth.routes";
import projectRoutes from "./routes/project.routes";
import briefRoutes from "./routes/brief.routes";
import analysisRoutes from "./routes/analysis.routes";
import walletRoutes from "./routes/wallet.routes";
import paymentRoutes from "./routes/payment.routes";
import documentRoutes from "./routes/document.routes";
import { errorMiddleware } from "./middleware/error.middleware";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(pinoHttp({ quietReqLogger: env.NODE_ENV === "test" }));

  // Keep raw body available later for Razorpay webhook signature verification
  app.use(
    express.json({
      limit: "2mb",
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );
  app.use(cookieParser(env.AUTH_COOKIE_SECRET));

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "ok",
      service: "briefready-backend",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/projects", projectRoutes);
  app.use("/api/v1/briefs", briefRoutes);
  app.use("/api/v1/analysis", analysisRoutes);
  app.use("/api/v1/wallet", walletRoutes);
  app.use("/api/v1/payments", paymentRoutes);
  app.use("/api/v1/documents", documentRoutes);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Not found" });
  });
  app.use(errorMiddleware);

  return app;
}