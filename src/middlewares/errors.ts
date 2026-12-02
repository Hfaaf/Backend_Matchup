import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function notFound(req: Request, res: Response) { res.status(404).json({ error: "Rota não encontrada" }); }
export function errorHandler(error: unknown, req: Request, res: Response, next: NextFunction) {
  if (error instanceof ZodError) return res.status(400).json({ error: "Dados inválidos", issues: error.flatten().fieldErrors });
  if (error instanceof Error) {
    if (error.message === "CREDENTIALS") return res.status(401).json({ error: "E-mail ou senha inválidos" });
    if (error.message === "FORBIDDEN") return res.status(403).json({ error: "Acesso não autorizado" });
    if (error.message.includes("duplicate") || error.message.includes("E11000")) return res.status(409).json({ error: "Registro já existente" });
  }
  console.error(error); res.status(500).json({ error: "Erro interno do servidor" });
}
