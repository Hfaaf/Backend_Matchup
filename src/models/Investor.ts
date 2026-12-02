import mongoose, { InferSchemaType } from "mongoose";

const investorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  name: { type: String, required: true, trim: true }, investorType: String, location: String,
  regulatory: String, thesis: String, amount: String, capacity: String,
  stages: [String], verticals: [String], exclusions: [String], smartMoney: [String],
  instruments: String, lead: String, board: String, kyc: String,
  compliance: { type: mongoose.Schema.Types.Mixed, default: {} }, verified: { type: Boolean, default: false },
}, { timestamps: true });
investorSchema.index({ name: "text", thesis: "text", location: "text" });
export type InvestorDocument = InferSchemaType<typeof investorSchema> & mongoose.Document;
export const Investor = mongoose.models.Investor || mongoose.model("Investor", investorSchema);
