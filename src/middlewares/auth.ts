import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : undefined;
  if (!token) return res.status(401).json({ error: "Token de autenticação não informado" });
  try {
    const payload = jwt.verify(token, env.jwtSecret) as { sub: string; role: "startup" | "investidor" };
    req.user = { id: payload.sub, role: payload.role }; next();
  } catch { return res.status(401).json({ error: "Token inválido ou expirado" }); }
}
