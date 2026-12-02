import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { env } from "../config/env";
const router = Router();
const aiSchema = z.object({ task: z.enum(["summarize_pitch", "extract_pitch", "recommend"]), text: z.string().trim().min(20).max(30000) });
router.post("/analyze", requireAuth, async (req, res, next) => { try {
  const data = aiSchema.parse(req.body);
  if (!env.aiApiKey) return res.status(503).json({ error: "Integração de IA não configurada", missing: "GEMINI_API_KEY" });
  const endpoint = `${env.aiBaseUrl}/models/${encodeURIComponent(env.aiModel)}:generateContent?key=${encodeURIComponent(env.aiApiKey)}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: "Analise dados de startup. Responda em JSON válido. Não invente informações ausentes." }],
      },
      contents: [{
        role: "user",
        parts: [{ text: `Tarefa: ${data.task}\nConteúdo:\n${data.text}` }],
      }],
      generationConfig: { responseMimeType: "application/json" },
    }),
  });
  if (!response.ok) return res.status(502).json({ error: "Falha no provedor de IA", status: response.status });
  const payload = await response.json() as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const content = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  try { res.json({ result: JSON.parse(content) }); } catch { res.json({ result: content }); }
} catch (e) { next(e); } });
export default router;
