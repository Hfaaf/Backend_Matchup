import mongoose, { InferSchemaType } from "mongoose";

const matchSchema = new mongoose.Schema({
  startupUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  investorUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  matchScore: { type: Number, min: 0, max: 100 },
}, { timestamps: true });
matchSchema.index({ startupUserId: 1, investorUserId: 1 }, { unique: true });
export type MatchDocument = InferSchemaType<typeof matchSchema> & mongoose.Document;
export const Match = mongoose.models.Match || mongoose.model("Match", matchSchema);
