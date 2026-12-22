import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import {
  CollectionRequest,
  REQUEST_STATUSES,
  TIME_SLOTS,
} from "../models/collection-request.model.js";
import { RecyclingCenter } from "../models/recycling-center.model.js";
import { notifyUser } from "../utils/notify.js";
import { calculateFee, roundKg } from "../utils/request-helpers.js";

const router = Router();
router.use(requireAuth, requireRole("operator"));

const objectId = z.string().refine(mongoose.isValidObjectId, "Invalid id");

const sorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  pickup: { preferredDate: 1 },
} as const;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const hundredths = (kg: number) => Math.round(kg * 100);

const formatTaka = (paisa: number) => `৳${(paisa / 100).toFixed(2)}`;

function toObjectId(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(404, "Request not found");
  return new mongoose.Types.ObjectId(id);
}

const myId = (userId: string) => new mongoose.Types.ObjectId(userId);

// today in Dhaka (UTC+6), as YYYY-MM-DD
function todayInDhaka() {
  return new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function assertScheduleDate(date: string) {
  const today = todayInDhaka();
  const last = new Date(`${today}T00:00:00.000Z`);
  last.setUTCDate(last.getUTCDate() + 60);

  if (date < today) throw new AppError(400, "The pickup date cannot be in the past");
  if (date > last.toISOString().slice(0, 10)) {
    throw new AppError(400, "The pickup date must be within the next 60 days");
  }
}

// an operator can only ever open a request that is assigned to them
async function findMine(id: string, operatorId: string) {
  const request = await CollectionRequest.findOne({
    _id: toObjectId(id),
    operatorId: myId(operatorId),
  }).lean();
  if (!request) throw new AppError(404, "Request not found");
  return request;
}

const scheduleSchema = z.object({
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a pickup date"),
  scheduledSlot: z.enum(TIME_SLOTS),
});

const collectSchema = z.object({
  items: z
    .array(
      z.object({
        categoryId: objectId,
        actualKg: z.number().min(0, "Weight cannot be negative").max(10000),
      }),
    )
    .min(1),
  proofImageUrl: z.url().optional(),
  notes: z.string().trim().max(500).optional(),
});

const recyclingSchema = z.object({
  items: z
    .array(
      z.object({
        categoryId: objectId,
        recyclableKg: z.number().min(0, "Weight cannot be negative"),
        nonRecyclableKg: z.number().min(0, "Weight cannot be negative"),
        centerId: objectId.optional(),
        notes: z.string().trim().max(300).optional(),
      }),
    )
    .min(1),
});

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const sort = sorts[String(req.query.sort) as keyof typeof sorts] ?? sorts.newest;

  const filter: Record<string, unknown> = { operatorId: myId(req.user!.id) };
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ requestNumber: regex }, { customerName: regex }];
  }
  if ((REQUEST_STATUSES as readonly string[]).includes(status)) filter.status = status;

  const [items, total] = await Promise.all([
    CollectionRequest.find(filter)
      .select(
        "requestNumber customerName customerPhone status paymentStatus areaName address preferredDate preferredSlot scheduledDate scheduledSlot estimatedFee finalFee createdAt items.categoryName items.estimatedKg",
      )
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    CollectionRequest.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit) },
    message: "Requests loaded",
  });
});

router.get("/:id", async (req, res) => {
  const request = await findMine(req.params.id, req.user!.id);

  res.json({ success: true, data: request, message: "Request loaded" });
});

// step 2: confirm the pickup schedule
router.patch("/:id/schedule", async (req, res) => {
  const body = scheduleSchema.parse(req.body);
  assertScheduleDate(body.scheduledDate);

  const _id = toObjectId(req.params.id);
  const operatorId = myId(req.user!.id);

  const updated = await CollectionRequest.findOneAndUpdate(
    { _id, operatorId, status: { $in: ["APPROVED", "SCHEDULED"] } },
    {
      $set: {
        status: "SCHEDULED",
        scheduledDate: new Date(`${body.scheduledDate}T00:00:00.000Z`),
        scheduledSlot: body.scheduledSlot,
      },
      $push: {
        history: {
          status: "SCHEDULED",
          byUserId: req.user!.id,
          note: `Pickup scheduled for ${body.scheduledDate}, ${body.scheduledSlot}`,
          at: new Date(),
        },
      },
    },
    { new: true },
  );

  if (!updated) {
    await findMine(req.params.id, req.user!.id);
    throw new AppError(409, "The schedule can only be set before the waste is collected");
  }

  await notifyUser(updated.customerId, "customer", {
    title: "Pickup scheduled",
    message: `Your pickup for request ${updated.requestNumber} is scheduled for ${body.scheduledDate}, ${body.scheduledSlot}.`,
    requestId: updated._id,
  });

  res.json({
    success: true,
    data: { _id: updated._id, status: updated.status },
    message: "Pickup schedule confirmed",
  });
});

// step 3 and 4: record the collection, then calculate the final fee on the server
router.patch("/:id/collect", async (req, res) => {
  const body = collectSchema.parse(req.body);
  const request = await findMine(req.params.id, req.user!.id);

  if (request.status !== "SCHEDULED") {
    throw new AppError(409, "Waste can only be collected for a scheduled request");
  }

  const ids = body.items.map((item) => item.categoryId);
  if (new Set(ids).size !== ids.length) {
    throw new AppError(400, "Each category can only be entered once");
  }
  if (ids.length !== request.items.length) {
    throw new AppError(400, "Enter the actual weight for every category in this request");
  }

  const weights = new Map(body.items.map((item) => [item.categoryId, roundKg(item.actualKg)]));

  for (const item of request.items) {
    if (!weights.has(String(item.categoryId))) {
      throw new AppError(400, "Enter the actual weight for every category in this request");
    }
  }

  const priced = request.items.map((item) => ({
    kg: weights.get(String(item.categoryId))!,
    pricePerKg: item.pricePerKg, // the price saved with the request
  }));

  if (priced.every((item) => item.kg === 0)) {
    throw new AppError(400, "The total collected weight must be above 0");
  }

  // Final Fee = sum of (actual weight x saved price per kg), never typed in by anyone
  const finalFee = calculateFee(priced);

  const set: Record<string, unknown> = {
    status: "AWAITING_PAYMENT",
    finalFee,
    collectedAt: new Date(),
    collectionNotes: body.notes || undefined,
    proofImageUrl: body.proofImageUrl || undefined,
  };
  request.items.forEach((item, index) => {
    set[`items.${index}.actualKg`] = weights.get(String(item.categoryId));
  });

  const now = new Date();

  const updated = await CollectionRequest.findOneAndUpdate(
    { _id: request._id, operatorId: myId(req.user!.id), status: "SCHEDULED" },
    {
      $set: set,
      $push: {
        history: {
          $each: [
            { status: "COLLECTED", byUserId: req.user!.id, note: "Waste collected", at: now },
            {
              status: "AWAITING_PAYMENT",
              byUserId: req.user!.id,
              note: "Final fee calculated",
              at: now,
            },
          ],
        },
      },
    },
    { new: true },
  );
  if (!updated) throw new AppError(409, "This request was just changed, please reload");

  const totalKg = roundKg(priced.reduce((sum, item) => sum + item.kg, 0));

  await notifyUser(updated.customerId, "customer", {
    title: "Waste collected",
    message: `Your waste for request ${updated.requestNumber} was collected (${totalKg} kg). The final fee is ${formatTaka(finalFee)}. Please pay to continue.`,
    requestId: updated._id,
  });

  res.json({
    success: true,
    data: { _id: updated._id, status: updated.status, finalFee: updated.finalFee },
    message: "Collection recorded and the final fee is ready",
  });
});

// step 7: record how the waste was processed, after payment
router.patch("/:id/recycling", async (req, res) => {
  const body = recyclingSchema.parse(req.body);
  const request = await findMine(req.params.id, req.user!.id);

  if (request.status !== "PAID") {
    throw new AppError(409, "Recycling can only be recorded after the payment is complete");
  }

  const ids = body.items.map((item) => item.categoryId);
  if (new Set(ids).size !== ids.length) {
    throw new AppError(400, "Each category can only be entered once");
  }

  const centerIds = [
    ...new Set(body.items.map((item) => item.centerId).filter((id): id is string => !!id)),
  ];
  if (centerIds.length > 0) {
    const centers = await RecyclingCenter.countDocuments({
      _id: { $in: centerIds.map((id) => new mongoose.Types.ObjectId(id)) },
      isActive: true,
    });
    if (centers !== centerIds.length) {
      throw new AppError(400, "Choose an active recycling center");
    }
  }

  const set: Record<string, unknown> = {};

  for (const entry of body.items) {
    const index = request.items.findIndex((item) => String(item.categoryId) === entry.categoryId);
    if (index === -1) throw new AppError(400, "A category does not belong to this request");

    const item = request.items[index];
    const collected = hundredths(item.actualKg ?? 0);

    // recyclable + non-recyclable must equal the collected weight
    if (hundredths(entry.recyclableKg) + hundredths(entry.nonRecyclableKg) !== collected) {
      throw new AppError(
        400,
        `${item.categoryName}: recyclable plus non-recyclable must equal ${item.actualKg} kg`,
      );
    }

    set[`items.${index}.recycling`] = {
      status: "PROCESSED",
      recyclableKg: roundKg(entry.recyclableKg),
      nonRecyclableKg: roundKg(entry.nonRecyclableKg),
      centerId: entry.centerId ? new mongoose.Types.ObjectId(entry.centerId) : undefined,
      notes: entry.notes || undefined,
    };
  }

  const updated = await CollectionRequest.findOneAndUpdate(
    { _id: request._id, operatorId: myId(req.user!.id), status: "PAID" },
    { $set: set },
    { new: true },
  );
  if (!updated) throw new AppError(409, "This request was just changed, please reload");

  res.json({
    success: true,
    data: { _id: updated._id, status: updated.status },
    message: "Recycling information saved",
  });
});

// step 8: finish, once every category has been processed
router.patch("/:id/complete", async (req, res) => {
  const request = await findMine(req.params.id, req.user!.id);

  if (request.status !== "PAID") {
    throw new AppError(409, "Only a paid request can be completed");
  }
  if (request.items.some((item) => item.recycling?.status !== "PROCESSED")) {
    throw new AppError(400, "Record the recycling for every category first");
  }

  const updated = await CollectionRequest.findOneAndUpdate(
    { _id: request._id, operatorId: myId(req.user!.id), status: "PAID" },
    {
      $set: { status: "COMPLETED", completedAt: new Date() },
      $push: {
        history: {
          status: "COMPLETED",
          byUserId: req.user!.id,
          note: "Sorting and recycling finished",
          at: new Date(),
        },
      },
    },
    { new: true },
  );
  if (!updated) throw new AppError(409, "This request was just changed, please reload");

  await notifyUser(updated.customerId, "customer", {
    title: "Recycling completed",
    message: `The waste from request ${updated.requestNumber} has been sorted and recycled. You can now see the recycling results.`,
    requestId: updated._id,
  });

  res.json({
    success: true,
    data: { _id: updated._id, status: updated.status },
    message: "Request completed",
  });
});

export default router;