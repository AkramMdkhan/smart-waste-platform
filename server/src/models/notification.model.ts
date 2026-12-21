import { InferSchemaType, model, Schema } from "mongoose";

const notificationSchema = new Schema(
  {
    // the person who receives it; each notification belongs to exactly one user
    userId: { type: Schema.Types.ObjectId, required: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    // the page it opens, already correct for that person's role
    link: { type: String },
    requestId: { type: Schema.Types.ObjectId },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// the latest notifications of one user, and their unread count
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1 });

export type NotificationDoc = InferSchemaType<typeof notificationSchema>;
export const Notification = model("Notification", notificationSchema, "notifications");