import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { startupSchema, investorSchema } from "../validations/schemas";
import { Startup } from "../models/Startup";
import { Investor } from "../models/Investor";
import { User } from "../models/User";
const router = Router();

router.get("/me", requireAuth, async (req, res, next) => { try { const model = req.user!.role === "startup" ? Startup : Investor; const profile = await model.findOne({ userId: req.user!.id }); res.json(profile); } catch (e) { next(e); } });
router.put("/startup", requireAuth, async (req, res, next) => { try { if (req.user!.role !== "startup") throw new Error("FORBIDDEN"); const data = startupSchema.parse(req.body); await User.findByIdAndUpdate(req.user!.id, { role: "startup" }); const profile = await Startup.findOneAndUpdate({ userId: req.user!.id }, { $set: { ...data, userId: req.user!.id } }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }); res.json(profile); } catch (e) { next(e); } });
router.put("/investor", requireAuth, async (req, res, next) => { try { if (req.user!.role !== "investidor") throw new Error("FORBIDDEN"); const data = investorSchema.parse(req.body) as Record<string, unknown>; await User.findByIdAndUpdate(req.user!.id, { role: "investidor" }); const profile = await Investor.findOneAndUpdate({ userId: req.user!.id }, { $set: { ...data, userId: req.user!.id } }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }); res.json(profile); } catch (e) { next(e); } });
router.get("/startups/:id", requireAuth, async (req, res, next) => { try { const profile = await Startup.findById(req.params.id); if (!profile) return res.status(404).json({ error: "Startup não encontrada" }); res.json(profile); } catch (e) { next(e); } });
router.get("/investors/:id", requireAuth, async (req, res, next) => { try { const profile = await Investor.findById(req.params.id); if (!profile) return res.status(404).json({ error: "Investidor não encontrado" }); res.json(profile); } catch (e) { next(e); } });
export default router;
