import crypto from "crypto";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { User, hashPassword, comparePassword } from "../models/User";

export function signToken(user: { _id: unknown; role?: string }) {
  const options: SignOptions = { expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"] };
  return jwt.sign({ role: user.role }, env.jwtSecret, { ...options, subject: String(user._id) });
}
export async function register(email: string, password: string) {
  const existing = await User.findOne({ email: email.toLowerCase() }); if (existing) throw new Error("CREDENTIALS");
  return User.create({ email: email.toLowerCase(), passwordHash: await hashPassword(password) });
}
export async function login(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user || !(await comparePassword(password, user.passwordHash))) throw new Error("CREDENTIALS");
  return user;
}
export async function createResetToken(email: string) {
  const user = await User.findOne({ email: email.toLowerCase() }); if (!user) return null;
  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordTokenHash = crypto.createHash("sha256").update(token).digest("hex");
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save(); return token;
}
export async function resetPassword(token: string, password: string) {
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ resetPasswordTokenHash: hash, resetPasswordExpires: { $gt: new Date() } }).select("+resetPasswordTokenHash +resetPasswordExpires");
  if (!user) throw new Error("CREDENTIALS");
  user.passwordHash = await hashPassword(password); user.resetPasswordTokenHash = undefined; user.resetPasswordExpires = undefined; await user.save();
}
