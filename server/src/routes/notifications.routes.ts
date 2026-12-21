import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { Notification } from "../models/notification.model.js";

const router = Router();
router.use(requireAuth);

const mine = (userId: string) => new mongoose.Types.ObjectId(userId);

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);

  // always limited to the logged-in user
  const filter: Record<string, unknown> = { userId: mine(req.user!.id) };
  if (req.query.unread === "true") filter.isRead = false;

  const [items, total, unread] = await Promise.all([
    Notification.find(filter)
      .select("title message link requestId isRead createdAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId: mine(req.user!.id), isRead: false }),
  ]);

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit), unread },
    message: "Notifications loaded",
  });
});

// a small call the bell uses, so it does not load the whole list
router.get("/unread-count", async (req, res) => {
  const unread = await Notification.countDocuments({
    userId: mine(req.user!.id),
    isRead: false,
  });

  res.json({ success: true, data: { unread }, message: "Unread count loaded" });
});

// this one must come before "/:id/read", so "read-all" is not mistaken for an id
router.patch("/read-all", async (req, res) => {
  const result = await Notification.updateMany(
    { userId: mine(req.user!.id), isRead: false },
    { $set: { isRead: true } },
  );

  res.json({
    success: true,
    data: { updated: result.modifiedCount },
    message: "All notifications marked as read",
  });
});

router.patch("/:id/read", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError(404, "Notification not found");
  }

  // the user id is part of the filter, so nobody can mark someone else's as read
  const notification = await Notification.findOneAndUpdate(
    { _id: new mongoose.Types.ObjectId(req.params.id), userId: mine(req.user!.id) },
    { $set: { isRead: true } },
    { new: true },
  ).select("title message link requestId isRead createdAt");

  if (!notification) throw new AppError(404, "Notification not found");

  res.json({ success: true, data: notification, message: "Notification marked as read" });
});

export default router;