import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { Notification } from "../models/Notification";
const router = Router();
router.get("/", requireAuth, async (req, res, next) => { try { const items = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(100); res.json(items); } catch (e) { next(e); } });
router.put("/:id/read", requireAuth, async (req, res, next) => { try { const item = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user!.id }, { read: true }, { new: true }); if (!item) return res.status(404).json({ error: "Notificação não encontrada" }); res.json(item); } catch (e) { next(e); } });
export default router;
