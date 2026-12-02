import { Router } from "express";
import { registerSchema, loginSchema, roleSchema, resetRequestSchema, resetSchema } from "../validations/schemas";
import { User } from "../models/User";
import { hashPassword } from "../models/User";
import { signToken, login, createResetToken, resetPassword } from "../services/authService";
import { requireAuth } from "../middlewares/auth";
const router = Router();

router.post("/register", async (req, res, next) => { try { const data = registerSchema.parse(req.body); const existing = await User.findOne({ email: data.email.toLowerCase() }); if (existing) return res.status(409).json({ error: "E-mail já cadastrado" }); const user = await User.create({ email: data.email.toLowerCase(), passwordHash: await hashPassword(data.password) }); res.status(201).json({ token: signToken(user), user: { id: user.id, email: user.email, role: user.role } }); } catch (e) { next(e); } });
router.post("/login", async (req, res, next) => { try { const data = loginSchema.parse(req.body); const user = await login(data.email, data.password); res.json({ token: signToken(user), user: { id: user.id, email: user.email, role: user.role } }); } catch (e) { next(e); } });
router.post("/logout", requireAuth, (_req, res) => res.json({ message: "Logout realizado. Descartar o token no cliente." }));
router.get("/me", requireAuth, async (req, res, next) => { try { const user = await User.findById(req.user!.id); if (!user) return res.status(404).json({ error: "Usuário não encontrado" }); res.json({ id: user.id, email: user.email, role: user.role }); } catch (e) { next(e); } });
router.put("/role", requireAuth, async (req, res, next) => { try { const data = roleSchema.parse(req.body); const user = await User.findByIdAndUpdate(req.user!.id, { role: data.role }, { new: true }); res.json({ id: user!.id, email: user!.email, role: user!.role }); } catch (e) { next(e); } });
router.post("/password-reset/request", async (req, res, next) => { try { const data = resetRequestSchema.parse(req.body); await createResetToken(data.email); res.json({ message: "Se o e-mail existir, enviaremos instruções de redefinição." }); } catch (e) { next(e); } });
router.post("/password-reset", async (req, res, next) => { try { const data = resetSchema.parse(req.body); await resetPassword(data.token, data.password); res.json({ message: "Senha redefinida com sucesso" }); } catch (e) { next(e); } });
export default router;
