import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { interestSchema } from "../validations/schemas";
import { Interaction } from "../models/Interaction";
import { Match } from "../models/Match";
import { Conversation } from "../models/Conversation";
import { Notification } from "../models/Notification";
import { User } from "../models/User";
const router = Router();

router.post("/interactions", requireAuth, async (req, res, next) => { try {
  const data = interestSchema.parse(req.body); const target = await User.findById(data.targetUserId); if (!target) return res.status(404).json({ error: "Perfil não encontrado" });
  await Interaction.findOneAndUpdate({ actorUserId: req.user!.id, targetUserId: data.targetUserId, action: data.action }, { actorUserId: req.user!.id, targetUserId: data.targetUserId, action: data.action }, { upsert: true, new: true });
  if (data.action === "interest") {
    const actor = await User.findById(req.user!.id); const startupUserId = actor?.role === "startup" ? req.user!.id : data.targetUserId; const investorUserId = actor?.role === "investidor" ? req.user!.id : data.targetUserId;
    const mutual = await Interaction.exists({ actorUserId: investorUserId, targetUserId: startupUserId, action: "interest" });
    if (mutual) { const match = await Match.findOneAndUpdate({ startupUserId, investorUserId }, { $set: { startupUserId, investorUserId } }, { upsert: true, new: true, setDefaultsOnInsert: true }); await Conversation.findOneAndUpdate({ matchId: match.id }, { $setOnInsert: { matchId: match.id, participantIds: [startupUserId, investorUserId] } }, { upsert: true, new: true }); await Notification.insertMany([{ userId: startupUserId, type: "match", title: "Novo match", body: "Você recebeu um novo match" }, { userId: investorUserId, type: "match", title: "Novo match", body: "Você recebeu um novo match" }]); return res.status(201).json({ matched: true, match }); }
  }
  res.status(201).json({ matched: false, action: data.action });
} catch (e) { next(e); } });

router.get("/", requireAuth, async (req, res, next) => { try { const filter = req.user!.role === "startup" ? { startupUserId: req.user!.id } : { investorUserId: req.user!.id }; const matches = await Match.find(filter).sort({ createdAt: -1 }); res.json(matches); } catch (e) { next(e); } });
router.get("/interactions", requireAuth, async (req, res, next) => { try { const interactions = await Interaction.find({ $or: [{ actorUserId: req.user!.id }, { targetUserId: req.user!.id }] }).sort({ createdAt: -1 }); res.json(interactions); } catch (e) { next(e); } });
export default router;
