import mongoose, { InferSchemaType } from "mongoose";
const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, trim: true, maxlength: 5000 },
  kind: { type: String, enum: ["text", "file", "system"], default: "text" },
  attachmentName: String,
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });
messageSchema.index({ conversationId: 1, createdAt: -1 });
export type MessageDocument = InferSchemaType<typeof messageSchema> & mongoose.Document;
export const Message = mongoose.models.Message || mongoose.model("Message", messageSchema);
