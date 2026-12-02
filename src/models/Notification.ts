import mongoose, { InferSchemaType } from "mongoose";
const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["match", "message", "interaction", "recommendation", "system"], required: true },
  title: { type: String, required: true }, body: String, link: String,
  read: { type: Boolean, default: false },
}, { timestamps: true });
notificationSchema.index({ userId: 1, createdAt: -1 });
export type NotificationDocument = InferSchemaType<typeof notificationSchema> & mongoose.Document;
export const Notification = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
