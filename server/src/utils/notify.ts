import mongoose from "mongoose";
import { Notification } from "../models/notification.model.js";

type Role = "admin" | "operator" | "customer";

// where each role opens a request
const requestPaths: Record<Role, string> = {
  admin: "/admin/requests",
  operator: "/operator/requests",
  customer: "/dashboard/requests",
};

type Content = {
  title: string;
  message: string;
  requestId?: unknown;
};

const toId = (id: unknown) => new mongoose.Types.ObjectId(String(id));

function build(userId: unknown, role: Role, content: Content) {
  return {
    userId: toId(userId),
    title: content.title,
    message: content.message,
    requestId: content.requestId ? toId(content.requestId) : undefined,
    link: content.requestId
      ? `${requestPaths[role]}/${String(content.requestId)}`
      : undefined,
  };
}

// a failed notification must never break the action that caused it,
// so these functions catch their own errors and only log them

export async function notifyUser(userId: unknown, role: Role, content: Content) {
  try {
    await Notification.create(build(userId, role, content));
  } catch (error) {
    console.error("Could not save the notification:", error);
  }
}

export async function notifyAdmins(content: Content) {
  try {
    const admins = await mongoose.connection
      .db!.collection("user")
      .find({ role: "admin", isActive: { $ne: false } }, { projection: { _id: 1 } })
      .toArray();

    if (admins.length === 0) return;

    await Notification.insertMany(admins.map((admin) => build(admin._id, "admin", content)));
  } catch (error) {
    console.error("Could not save the notifications for the admins:", error);
  }
}