import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { PAYMENT_RECORD_STATUSES, Payment } from "../models/payment.model.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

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

  const filter: Record<string, unknown> = {};
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ requestNumber: regex }, { transactionId: regex }];
  }
  if ((PAYMENT_RECORD_STATUSES as readonly string[]).includes(status)) filter.status = status;

  const [rows, total, revenue] = await Promise.all([
    Payment.find(filter)
      .select(
        "requestId requestNumber customerId transactionId validationId bankTransactionId amount currency method status failureReason paidAt createdAt",
      )
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Payment.countDocuments(filter),
    // total of verified payments that match the current search and filter
    Payment.aggregate<{ _id: null; total: number }>([
      { $match: { ...filter, status: "PAID" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  // one query for all customer names on this page
  const customerIds = [...new Set(rows.map((row) => String(row.customerId)))].map(
    (id) => new mongoose.Types.ObjectId(id),
  );

  const customers = customerIds.length
    ? await mongoose.connection
        .db!.collection("user")
        .find({ _id: { $in: customerIds } }, { projection: { name: 1, email: 1 } })
        .toArray()
    : [];
  const byId = new Map(customers.map((customer) => [String(customer._id), customer]));

  const items = rows.map((row) => {
    const customer = byId.get(String(row.customerId));

    return {
      ...row,
      customerName: customer?.name ?? "Unknown",
      customerEmail: customer?.email,
    };
  });

  res.json({
    success: true,
    data: {
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      paidTotal: revenue[0]?.total ?? 0,
    },
    message: "Payments loaded",
  });
});

export default router;