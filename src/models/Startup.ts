import mongoose, { InferSchemaType } from "mongoose";

const startupSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  name: { type: String, required: true, trim: true }, year: String, pitch: String, vertical: String,
  stage: { type: String, enum: ["Ideação", "Pre-Seed", "Seed", "Série A"] }, location: String, team: String,
  arr: String, mrr: String, growth: String, clients: String, nrr: String, runway: String,
  amount: String, valuation: String, equity: String, instrument: String, allocation: String,
  moat: String, smartMoney: String, companyType: String, governance: String, lead: String, nda: String,
  dataRoom: [{ name: String, url: String }], compliance: { type: mongoose.Schema.Types.Mixed, default: {} },
  preferences: { type: mongoose.Schema.Types.Mixed, default: {} }, verified: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: false },
}, { timestamps: true });
startupSchema.index({ name: "text", pitch: "text", vertical: "text", location: "text" });
export type StartupDocument = InferSchemaType<typeof startupSchema> & mongoose.Document;
export const Startup = mongoose.models.Startup || mongoose.model("Startup", startupSchema);
