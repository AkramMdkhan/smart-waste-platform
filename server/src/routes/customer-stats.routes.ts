import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { CollectionRequest } from "../models/collection-request.model.js";
import { Payment } from "../models/payment.model.js";

const router = Router();
router.use(requireAuth, requireRole("customer"));

router.get("/", async (req, res) => {
  // everything below is limited to the logged-in customer
  const customerId = new mongoose.Types.ObjectId(req.user!.id);

  const [byStatus, waste, paid, recent] = await Promise.all([
    CollectionRequest.aggregate<{ _id: string; count: number }>([
      { $match: { customerId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    // total of the actual weights recorded by operators, in kg
    CollectionRequest.aggregate<{ _id: null; totalKg: number }>([
      { $match: { customerId } },
      { $unwind: "$items" },
      { $match: { "items.actualKg": { $exists: true } } },
      { $group: { _id: null, totalKg: { $sum: "$items.actualKg" } } },
    ]),

    // only verified payments count, in paisa
    Payment.aggregate<{ _id: null; totalPaid: number }>([
      { $match: { customerId, status: "PAID" } },
      { $group: { _id: null, totalPaid: { $sum: "$amount" } } },
    ]),

    CollectionRequest.find({ customerId })
      .select("requestNumber status paymentStatus estimatedFee finalFee createdAt")
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const statusCounts: Record<string, number> = {};
  for (const row of byStatus) statusCounts[row._id] = row.count;

  const total = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);

  res.json({
    success: true,
    data: {
      totalRequests: total,
      pendingRequests: statusCounts.REQUESTED ?? 0,
      scheduledPickups: statusCounts.SCHEDULED ?? 0,
      completedCollections: statusCounts.COMPLETED ?? 0,
      totalWasteKg: Math.round((waste[0]?.totalKg ?? 0) * 100) / 100,
      totalPaid: paid[0]?.totalPaid ?? 0,
      statusCounts,
      recentRequests: recent,
    },
    message: "Dashboard loaded",
  });
});

export default router;