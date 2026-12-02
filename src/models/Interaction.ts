import mongoose, { InferSchemaType } from "mongoose";

const interactionSchema = new mongoose.Schema({
  actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, enum: ["interest", "pass", "favorite"], required: true },
}, { timestamps: true });
interactionSchema.index({ actorUserId: 1, targetUserId: 1, action: 1 }, { unique: true });
export type InteractionDocument = InferSchemaType<typeof interactionSchema> & mongoose.Document;
export const Interaction = mongoose.models.Interaction || mongoose.model("Interaction", interactionSchema);
