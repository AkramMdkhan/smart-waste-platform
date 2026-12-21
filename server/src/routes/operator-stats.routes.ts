import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { CollectionRequest } from "../models/collection-request.model.js";

const router = Router();
router.use(requireAuth, requireRole("operator"));

const MONTHS_SHOWN = 6;
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

// the last six months in Dhaka time, oldest first, as YYYY-MM
function lastMonths(count: number) {
  const now = new Date(Date.now() + DHAKA_OFFSET_MS);
  const months: string[] = [];

  for (let back = count - 1; back >= 0; back--) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1));
    months.push(date.toISOString().slice(0, 7));
  }

  return months;
}

router.get("/", async (req, res) => {
  // everything below is limited to the logged-in operator
  const operatorId = new mongoose.Types.ObjectId(req.user!.id);

  const months = lastMonths(MONTHS_SHOWN);
  const [year, month] = months[0].split("-").map(Number);
  // the first moment of the oldest month, in Dhaka time
  const since = new Date(Date.UTC(year, month - 1, 1) - DHAKA_OFFSET_MS);

  const [byStatus, monthly, categories] = await Promise.all([
    CollectionRequest.aggregate<{ _id: string; count: number }>([
      { $match: { operatorId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    // requests collected and kilograms collected, per month
    CollectionRequest.aggregate<{ _id: string; requests: number; kg: number }>([
      { $match: { operatorId, collectedAt: { $gte: since } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m", date: "$collectedAt", timezone: "+06:00" },
          },
          requests: { $sum: 1 },
          kg: { $sum: { $sum: "$items.actualKg" } },
        },
      },
    ]),

    // actual kilograms collected, per waste category
    CollectionRequest.aggregate<{ _id: string; kg: number }>([
      { $match: { operatorId } },
      { $unwind: "$items" },
      { $match: { "items.actualKg": { $gt: 0 } } },
      { $group: { _id: "$items.categoryName", kg: { $sum: "$items.actualKg" } } },
      { $sort: { kg: -1 } },
    ]),
  ]);

  const counts: Record<string, number> = {};
  for (const row of byStatus) counts[row._id] = row.count;

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const round = (kg: number) => Math.round(kg * 100) / 100;

  // months with nothing collected still appear, so the chart has no gaps
  const found = new Map(monthly.map((row) => [row._id, row]));
  const monthlyStats = months.map((key) => ({
    month: key,
    requests: found.get(key)?.requests ?? 0,
    kg: round(found.get(key)?.kg ?? 0),
  }));

  res.json({
    success: true,
    data: {
      totalAssigned: total,
      newAssigned: counts.APPROVED ?? 0,
      scheduledPickups: counts.SCHEDULED ?? 0,
      // waste collected, but the request is not finished yet
      collectedRequests:
        (counts.COLLECTED ?? 0) + (counts.AWAITING_PAYMENT ?? 0) + (counts.PAID ?? 0),
      completedRequests: counts.COMPLETED ?? 0,
      totalCollectedKg: round(categories.reduce((sum, row) => sum + row.kg, 0)),
      statusCounts: counts,
      monthly: monthlyStats,
      categories: categories.map((row) => ({ name: row._id, kg: round(row.kg) })),
    },
    message: "Dashboard loaded",
  });
});

export default router;