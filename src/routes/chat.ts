import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { messageSchema } from "../validations/schemas";
import { Match } from "../models/Match";
import { Conversation } from "../models/Conversation";
import { Message } from "../models/Message";
import { Notification } from "../models/Notification";
const router = Router();

async function authorizedConversation(conversationId: string, userId: string) { const conversation = await Conversation.findById(conversationId); if (!conversation || !conversation.participantIds.some((id: unknown) => String(id) === userId)) return null; return conversation; }
router.get("/conversations", requireAuth, async (req, res, next) => { try { const matches = await Match.find(req.user!.role === "startup" ? { startupUserId: req.user!.id } : { investorUserId: req.user!.id }); const ids = matches.map((match: { id: string }) => match.id); const conversations = await Conversation.find({ matchId: { $in: ids } }).sort({ lastMessageAt: -1 }); res.json(conversations); } catch (e) { next(e); } });
router.get("/conversations/:id/messages", requireAuth, async (req, res, next) => { try { const conversation = await authorizedConversation(req.params.id, req.user!.id); if (!conversation) return res.status(403).json({ error: "Conversa exclusiva para participantes do match" }); const messages = await Message.find({ conversationId: conversation.id }).sort({ createdAt: 1 }).limit(500); res.json(messages); } catch (e) { next(e); } });
router.post("/conversations/:id/messages", requireAuth, async (req, res, next) => { try { const data = messageSchema.parse(req.body); const conversation = await authorizedConversation(req.params.id, req.user!.id); if (!conversation) return res.status(403).json({ error: "Conversa exclusiva para participantes do match" }); const message = await Message.create({ conversationId: conversation.id, senderId: req.user!.id, text: data.text, kind: data.kind ?? "text", attachmentName: data.attachmentName, readBy: [req.user!.id] }); await Conversation.findByIdAndUpdate(conversation.id, { lastMessageAt: new Date() }); const recipientId = conversation.participantIds.find((id: unknown) => String(id) !== req.user!.id); if (recipientId) await Notification.create({ userId: recipientId, type: "message", title: "Nova mensagem", body: data.text.slice(0, 120), link: `/home/mensagens?user=${req.user!.id}` }); res.status(201).json(message); } catch (e) { next(e); } });
export default router;
