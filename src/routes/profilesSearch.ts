import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { Startup } from "../models/Startup";
import { Investor } from "../models/Investor";
const router = Router();
router.get("/", requireAuth, async (req, res, next) => { try {
  const page = Math.max(1, Number(req.query.page ?? 1)); const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20))); const skip = (page - 1) * limit;
  const search = typeof req.query.q === "string" ? req.query.q.trim() : ""; const stage = typeof req.query.stage === "string" ? req.query.stage : undefined;
  const model = req.user!.role === "startup" ? Investor : Startup;
  const filter: Record<string, unknown> = {};
  if (search) filter.$text = { $search: search }; if (stage) filter.stage = stage;
  if (req.user!.role === "investidor") Object.assign(filter, { isPublished: true });
  const [items, total] = await Promise.all([model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit), model.countDocuments(filter)]);
  res.json({ items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
} catch (e) { next(e); } });
export default router;
