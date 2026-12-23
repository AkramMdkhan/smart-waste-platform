import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { CollectionRequest } from "../models/collection-request.model.js";
import { Payment } from "../models/payment.model.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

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

const round = (value: number) => Math.round(value * 100) / 100;

const monthOf = (field: string) => ({
  $dateToString: { format: "%Y-%m", date: field, timezone: "+06:00" },
});

router.get("/", async (_req, res) => {
  const months = lastMonths(MONTHS_SHOWN);
  const [year, month] = months[0].split("-").map(Number);
  // the first moment of the oldest month, in Dhaka time
  const since = new Date(Date.UTC(year, month - 1, 1) - DHAKA_OFFSET_MS);

  const users = mongoose.connection.db!.collection("user");

  const [
    customers,
    operators,
    byStatus,
    totals,
    revenue,
    monthlyRequests,
    monthlyRevenue,
    monthlyWeight,
    categories,
    areas,
    centers,
  ] = await Promise.all([
    users.countDocuments({ role: "customer" }),
    users.countDocuments({ role: "operator" }),

    // request status distribution
    CollectionRequest.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    // total collected, recyclable and non-recyclable waste, from the actual weights
    CollectionRequest.aggregate<{
      _id: null;
      collectedKg: number;
      recyclableKg: number;
      nonRecyclableKg: number;
    }>([
      { $unwind: "$items" },
      {
        $group: {
          _id: null,
          collectedKg: { $sum: { $ifNull: ["$items.actualKg", 0] } },
          recyclableKg: {
            $sum: {
              $cond: [
                { $eq: ["$items.recycling.status", "PROCESSED"] },
                { $ifNull: ["$items.recycling.recyclableKg", 0] },
                0,
              ],
            },
          },
          nonRecyclableKg: {
            $sum: {
              $cond: [
                { $eq: ["$items.recycling.status", "PROCESSED"] },
                { $ifNull: ["$items.recycling.nonRecyclableKg", 0] },
                0,
              ],
            },
          },
        },
      },
    ]),

    // total revenue: verified payments only
    Payment.aggregate<{ _id: null; total: number }>([
      { $match: { status: "PAID" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),

    // monthly collection requests
    CollectionRequest.aggregate<{ _id: string; requests: number }>([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: monthOf("$createdAt"), requests: { $sum: 1 } } },
    ]),

    // monthly revenue
    Payment.aggregate<{ _id: string; revenue: number; payments: number }>([
      { $match: { status: "PAID", paidAt: { $gte: since } } },
      {
        $group: {
          _id: monthOf("$paidAt"),
          revenue: { $sum: "$amount" },
          payments: { $sum: 1 },
        },
      },
    ]),

    // monthly waste collection: kilograms actually collected, by the month of collection
    CollectionRequest.aggregate<{ _id: string; kg: number; collections: number }>([
      { $match: { collectedAt: { $gte: since } } },
      {
        $group: {
          _id: monthOf("$collectedAt"),
          kg: { $sum: { $sum: "$items.actualKg" } },
          collections: { $sum: 1 },
        },
      },
    ]),

    // collected waste by category
    CollectionRequest.aggregate<{ _id: string; kg: number }>([
      { $unwind: "$items" },
      { $match: { "items.actualKg": { $gt: 0 } } },
      { $group: { _id: "$items.categoryName", kg: { $sum: "$items.actualKg" } } },
      { $sort: { kg: -1 } },
    ]),

    // area-wise collection statistics
    CollectionRequest.aggregate<{ _id: string; requests: number; kg: number }>([
      {
        $group: {
          _id: "$areaName",
          requests: { $sum: 1 },
          kg: { $sum: { $sum: "$items.actualKg" } },
        },
      },
      { $sort: { requests: -1, kg: -1 } },
      { $limit: 8 },
    ]),

    // recycling center performance
    CollectionRequest.aggregate<{
      _id: string;
      name: string;
      recyclableKg: number;
      nonRecyclableKg: number;
      categories: number;
    }>([
      { $unwind: "$items" },
      {
        $match: {
          "items.recycling.status": "PROCESSED",
          "items.recycling.centerId": { $exists: true },
        },
      },
      {
        $group: {
          _id: "$items.recycling.centerId",
          recyclableKg: { $sum: "$items.recycling.recyclableKg" },
          nonRecyclableKg: { $sum: "$items.recycling.nonRecyclableKg" },
          categories: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "recyclingCenters",
          localField: "_id",
          foreignField: "_id",
          as: "center",
        },
      },
      {
        $project: {
          name: { $ifNull: [{ $arrayElemAt: ["$center.name", 0] }, "Unknown center"] },
          recyclableKg: 1,
          nonRecyclableKg: 1,
          categories: 1,
        },
      },
      { $sort: { recyclableKg: -1 } },
      { $limit: 8 },
    ]),
  ]);

  const counts: Record<string, number> = {};
  for (const row of byStatus) counts[row._id] = row.count;
  const totalRequests = Object.values(counts).reduce((sum, count) => sum + count, 0);

  const weight = totals[0];
  const requestsByMonth = new Map(monthlyRequests.map((row) => [row._id, row.requests]));
  const revenueByMonth = new Map(monthlyRevenue.map((row) => [row._id, row]));
  const weightByMonth = new Map(monthlyWeight.map((row) => [row._id, row]));

  res.json({
    success: true,
    data: {
      totalCustomers: customers,
      totalOperators: operators,
      totalRequests,
      pendingRequests: counts.REQUESTED ?? 0,
      scheduledPickups: counts.SCHEDULED ?? 0,
      completedRequests: counts.COMPLETED ?? 0,
      totalCollectedKg: round(weight?.collectedKg ?? 0),
      totalRecycledKg: round(weight?.recyclableKg ?? 0),
      totalNonRecycledKg: round(weight?.nonRecyclableKg ?? 0),
      totalRevenue: revenue[0]?.total ?? 0,
      statusCounts: counts,

      // months with nothing in them still appear, so charts have no gaps
      monthlyRequests: months.map((key) => ({
        month: key,
        requests: requestsByMonth.get(key) ?? 0,
      })),
      monthlyRevenue: months.map((key) => ({
        month: key,
        revenue: revenueByMonth.get(key)?.revenue ?? 0,
        payments: revenueByMonth.get(key)?.payments ?? 0,
      })),
      monthlyWeight: months.map((key) => ({
        month: key,
        kg: round(weightByMonth.get(key)?.kg ?? 0),
        collections: weightByMonth.get(key)?.collections ?? 0,
      })),

      categories: categories.map((row) => ({ name: row._id, kg: round(row.kg) })),
      areas: areas.map((row) => ({ name: row._id, requests: row.requests, kg: round(row.kg) })),
      centers: centers.map((row) => ({
        name: row.name,
        recyclableKg: round(row.recyclableKg),
        nonRecyclableKg: round(row.nonRecyclableKg),
        categories: row.categories,
        recycleRate: Math.round(
          (row.recyclableKg / Math.max(row.recyclableKg + row.nonRecyclableKg, 0.01)) * 100,
        ),
      })),
    },
    message: "Dashboard loaded",
  });
});

export default router;