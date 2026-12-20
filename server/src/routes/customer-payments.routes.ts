import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { PAYMENT_RECORD_STATUSES, Payment } from "../models/payment.model.js";

const router = Router();
router.use(requireAuth, requireRole("customer"));

const sorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  amount: { amount: -1 },
} as const;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const sort = sorts[String(req.query.sort) as keyof typeof sorts] ?? sorts.newest;

  // a customer only ever sees their own payments
  const filter: Record<string, unknown> = {
    customerId: new mongoose.Types.ObjectId(req.user!.id),
  };

  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ requestNumber: regex }, { transactionId: regex }];
  }
  if ((PAYMENT_RECORD_STATUSES as readonly string[]).includes(status)) {
    filter.status = status;
  }

  const [items, total] = await Promise.all([
    Payment.find(filter)
      .select(
        "requestId requestNumber transactionId amount currency method status paidAt createdAt",
      )
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Payment.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit) },
    message: "Payments loaded",
  });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError(404, "Payment not found");
  }

  const payment = await Payment.findOne({
    _id: new mongoose.Types.ObjectId(req.params.id),
    customerId: new mongoose.Types.ObjectId(req.user!.id),
  }).select(
    "requestId requestNumber transactionId bankTransactionId amount currency method status failureReason paidAt createdAt",
  );
  if (!payment) throw new AppError(404, "Payment not found");

  res.json({ success: true, data: payment, message: "Payment loaded" });
});

export default router;