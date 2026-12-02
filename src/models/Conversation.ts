import mongoose, { InferSchemaType } from "mongoose";
const conversationSchema = new mongoose.Schema({
  matchId: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true, unique: true },
  participantIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
  lastMessageAt: Date,
}, { timestamps: true });
export type ConversationDocument = InferSchemaType<typeof conversationSchema> & mongoose.Document;
export const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", conversationSchema);
