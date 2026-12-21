import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { Area } from "../models/area.model.js";
import { Category } from "../models/category.model.js";
import {
  CollectionRequest,
  REQUEST_STATUSES,
  TIME_SLOTS,
} from "../models/collection-request.model.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";
import {
  calculateFee,
  generateRequestNumber,
  roundKg,
} from "../utils/request-helpers.js";

const router = Router();
router.use(requireAuth, requireRole("customer"));

const dateRule = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid pickup date");

const createSchema = z.object({
  items: z
    .array(
      z.object({
        categoryId: z.string().refine(mongoose.isValidObjectId, "Invalid category"),
        estimatedKg: z
          .number()
          .min(0.1, "Weight must be at least 0.1 kg")
          .max(1000, "Weight is too large"),
        description: z.string().trim().max(300).optional(),
        imageUrl: z.url().optional(),
      }),
    )
    .min(1, "Select at least one waste category")
    .max(10),
  areaId: z.string().refine(mongoose.isValidObjectId, "Invalid area"),
  address: z.string().trim().min(5, "Enter your pickup address").max(250),
  instructions: z.string().trim().max(500).optional(),
  preferredDate: dateRule,
  preferredSlot: z.enum(TIME_SLOTS),
});

const CANCELLABLE: ("REQUESTED" | "APPROVED" | "SCHEDULED")[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

const sorts = { newest: { createdAt: -1 }, oldest: { createdAt: 1 } } as const;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// today in Dhaka (UTC+6), as YYYY-MM-DD
function todayInDhaka() {
  return new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function validatePickupDate(date: string) {
  const today = todayInDhaka();
  const last = new Date(`${today}T00:00:00.000Z`);
  last.setUTCDate(last.getUTCDate() + 60);

  if (date < today) throw new AppError(400, "Pickup date cannot be in the past");
  if (date > last.toISOString().slice(0, 10)) {
    throw new AppError(400, "Pickup date must be within the next 60 days");
  }
}

function toObjectId(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(404, "Request not found");
  return new mongoose.Types.ObjectId(id);
}

router.post("/", async (req, res) => {
  const body = createSchema.parse(req.body);
  const user = req.user!;

  validatePickupDate(body.preferredDate);

  const ids = body.items.map((item) => item.categoryId);
  if (new Set(ids).size !== ids.length) {
    throw new AppError(400, "Each waste category can be added only once");
  }

  // the customer's phone is needed by the operator
  const account = await mongoose.connection.db!
    .collection("user")
    .findOne({ _id: new mongoose.Types.ObjectId(user.id) });
  if (!account?.phone) {
    throw new AppError(400, "Please add your phone number in your profile first");
  }

  const [categories, area] = await Promise.all([
    Category.find({
      _id: { $in: ids.map((id) => new mongoose.Types.ObjectId(id)) },
      isActive: true,
    }),
    Area.findOne({ _id: new mongoose.Types.ObjectId(body.areaId), isActive: true }),
  ]);

  if (categories.length !== ids.length) {
    throw new AppError(400, "One or more selected categories are not available");
  }
  if (!area) throw new AppError(400, "Please choose an active service area");

  // names and prices come from the database, never from the browser
  const items = body.items.map((item) => {
    const category = categories.find((entry) => String(entry._id) === item.categoryId)!;

    return {
      categoryId: category._id,
      categoryName: category.name,
      pricePerKg: category.pricePerKg,
      estimatedKg: roundKg(item.estimatedKg),
      description: item.description || undefined,
      imageUrl: item.imageUrl,
    };
  });

  const estimatedFee = calculateFee(
    items.map((item) => ({ kg: item.estimatedKg, pricePerKg: item.pricePerKg })),
  );

  const data = {
    customerId: new mongoose.Types.ObjectId(user.id),
    customerName: user.name,
    customerEmail: user.email,
    customerPhone: account.phone as string,
    status: "REQUESTED" as const,
    paymentStatus: "UNPAID" as const,
    areaId: area._id,
    areaName: `${area.name}, ${area.district}`,
    address: body.address,
    instructions: body.instructions || undefined,
    preferredDate: new Date(`${body.preferredDate}T00:00:00.000Z`),
    preferredSlot: body.preferredSlot,
    items,
    estimatedFee,
    history: [{ status: "REQUESTED", byUserId: user.id, at: new Date() }],
  };

  // a clash on the request number is very rare, so try a new number
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const request = await CollectionRequest.create({
        ...data,
        requestNumber: generateRequestNumber(),
      });

      await notifyAdmins({
        title: "New collection request",
        message: `${user.name} submitted request ${request.requestNumber}.`,
        requestId: request._id,
      });

      return res.status(201).json({
        success: true,
        data: {
          _id: request._id,
          requestNumber: request.requestNumber,
          status: request.status,
          estimatedFee: request.estimatedFee,
        },
        message: "Pickup request submitted",
      });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
    }
  }

  throw new AppError(500, "Could not create the request, please try again");
});

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const sort = sorts[String(req.query.sort) as keyof typeof sorts] ?? sorts.newest;

  const filter: Record<string, unknown> = {
    customerId: new mongoose.Types.ObjectId(req.user!.id),
  };
  if (search) filter.requestNumber = { $regex: escapeRegex(search), $options: "i" };
  if ((REQUEST_STATUSES as readonly string[]).includes(status)) filter.status = status;

  const [items, total] = await Promise.all([
    CollectionRequest.find(filter)
      .select(
        "requestNumber status paymentStatus areaName preferredDate scheduledDate estimatedFee finalFee createdAt items.categoryName items.estimatedKg",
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
  // a customer can only open their own request
  const request = await CollectionRequest.findOne({
    _id: toObjectId(req.params.id),
    customerId: new mongoose.Types.ObjectId(req.user!.id),
  }).lean();
  if (!request) throw new AppError(404, "Request not found");

  let operator: { name: string; phone?: string } | null = null;
  if (request.operatorId) {
    const account = await mongoose.connection.db!
      .collection("user")
      .findOne(
        { _id: new mongoose.Types.ObjectId(String(request.operatorId)) },
        { projection: { name: 1, phone: 1 } },
      );
    if (account) operator = { name: account.name, phone: account.phone };
  }

  res.json({ success: true, data: { ...request, operator }, message: "Request loaded" });
});

router.patch("/:id/cancel", async (req, res) => {
  const _id = toObjectId(req.params.id);
  const customerId = new mongoose.Types.ObjectId(req.user!.id);

  // one atomic update, so it only works if the status is still cancellable
  const request = await CollectionRequest.findOneAndUpdate(
    { _id, customerId, status: { $in: CANCELLABLE } },
    {
      $set: { status: "CANCELLED" },
      $push: {
        history: { status: "CANCELLED", byUserId: req.user!.id, at: new Date() },
      },
    },
    { new: true },
  );

  if (!request) {
    const exists = await CollectionRequest.exists({ _id, customerId });
    if (!exists) throw new AppError(404, "Request not found");
    throw new AppError(409, "This request can no longer be cancelled");
  }

  await notifyAdmins({
    title: "Request cancelled",
    message: `${req.user!.name} cancelled request ${request.requestNumber}.`,
    requestId: request._id,
  });

  // the operator no longer needs to collect it
  if (request.operatorId) {
    await notifyUser(request.operatorId, "operator", {
      title: "Request cancelled",
      message: `The customer cancelled request ${request.requestNumber}.`,
      requestId: request._id,
    });
  }

  res.json({
    success: true,
    data: { _id: request._id, status: request.status },
    message: "Request cancelled",
  });
});

export default router;