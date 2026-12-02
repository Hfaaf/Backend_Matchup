import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";
import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profiles";
import searchRoutes from "./routes/profilesSearch";
import matchRoutes from "./routes/matches";
import chatRoutes from "./routes/chat";
import notificationRoutes from "./routes/notifications";
import aiRoutes from "./routes/ai";
import { notFound, errorHandler } from "./middlewares/errors";

export function createApp() {
  const app = express();
  app.disable("x-powered-by"); app.use(helmet());
  app.use(cors({ origin: env.corsOrigin === "*" ? true : env.corsOrigin.split(",").map(value => value.trim()), credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/profiles", profileRoutes); app.use("/api/search", searchRoutes);
  app.use("/api/matches", matchRoutes); app.use("/api/chat", chatRoutes);
  app.use("/api/notifications", notificationRoutes); app.use("/api/ai", aiRoutes);
  app.use(notFound); app.use(errorHandler); return app;
}
