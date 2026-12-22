import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import {
  CollectionRequest,
  PAYMENT_STATUSES,
  REQUEST_STATUSES,
} from "../models/collection-request.model.js";
import { notifyUser } from "../utils/notify.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const users = () => mongoose.connection.db!.collection("user");

// statuses before collection starts
const BEFORE_COLLECTION: ("REQUESTED" | "APPROVED" | "SCHEDULED")[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

const sorts = { newest: { createdAt: -1 }, oldest: { createdAt: 1 } } as const;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function toObjectId(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(404, "Request not found");
  return new mongoose.Types.ObjectId(id);
}

const approveSchema = z.object({
  operatorId: z.string().refine(mongoose.isValidObjectId, "Choose an operator"),
});

const rejectSchema = z.object({
  reason: z.string().trim().min(5, "Enter a reason (at least 5 characters)").max(300),
});

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const paymentStatus = String(req.query.paymentStatus ?? "");
  const sort = sorts[String(req.query.sort) as keyof typeof sorts] ?? sorts.newest;

  const filter: Record<string, unknown> = {};
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ requestNumber: regex }, { customerName: regex }];
  }
  if ((REQUEST_STATUSES as readonly string[]).includes(status)) filter.status = status;
  if ((PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)) {
    filter.paymentStatus = paymentStatus;
  }

  const [rows, total] = await Promise.all([
    CollectionRequest.find(filter)
      .select(
        "requestNumber customerName status paymentStatus areaName preferredDate scheduledDate operatorId estimatedFee finalFee createdAt items.categoryName",
      )
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    CollectionRequest.countDocuments(filter),
  ]);

  // one query for all operator names on this page
  const operatorIds = [
    ...new Set(rows.filter((row) => row.operatorId).map((row) => String(row.operatorId))),
  ].map((id) => new mongoose.Types.ObjectId(id));

  const operators = operatorIds.length
    ? await users()
        .find({ _id: { $in: operatorIds } }, { projection: { name: 1 } })
        .toArray()
    : [];
  const names = new Map(operators.map((operator) => [String(operator._id), operator.name]));

  const items = rows.map((row) => ({
    ...row,
    operatorName: row.operatorId ? (names.get(String(row.operatorId)) ?? null) : null,
  }));

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit) },
    message: "Requests loaded",
  });
});

router.get("/:id", async (req, res) => {
  const request = await CollectionRequest.findById(toObjectId(req.params.id)).lean();
  if (!request) throw new AppError(404, "Request not found");

  let operator: { _id: unknown; name: string; email: string; phone?: string } | null = null;
  if (request.operatorId) {
    const account = await users().findOne(
      { _id: new mongoose.Types.ObjectId(String(request.operatorId)) },
      { projection: { name: 1, email: 1, phone: 1 } },
    );
    if (account) {
      operator = {
        _id: account._id,
        name: account.name,
        email: account.email,
        phone: account.phone,
      };
    }
  }

  res.json({ success: true, data: { ...request, operator }, message: "Request loaded" });
});

// approve a new request, or reassign the operator before collection starts
router.patch("/:id/approve", async (req, res) => {
  const _id = toObjectId(req.params.id);
  const { operatorId } = approveSchema.parse(req.body);

  const operator = await users().findOne(
    { _id: new mongoose.Types.ObjectId(operatorId), role: "operator" },
    { projection: { name: 1, isActive: 1 } },
  );
  if (!operator) throw new AppError(404, "Operator not found");
  if (operator.isActive === false) throw new AppError(400, "This operator is not active");

  const current = await CollectionRequest.findById(_id).select("status operatorId");
  if (!current) throw new AppError(404, "Request not found");
  if (!BEFORE_COLLECTION.includes(current.status as (typeof BEFORE_COLLECTION)[number])) {
    throw new AppError(409, "This request can no longer be approved or reassigned");
  }

  const reassigning = current.status !== "REQUESTED";
  const previousOperatorId = current.operatorId;

  // the status in the filter makes this safe if two admins click at once
  const updated = await CollectionRequest.findOneAndUpdate(
    { _id, status: current.status },
    {
      // a reassigned request goes back to APPROVED, so the new operator schedules it
      $set: { status: "APPROVED", operatorId: operator._id },
      $unset: { scheduledDate: "", scheduledSlot: "" },
      $push: {
        history: {
          status: "APPROVED",
          byUserId: req.user!.id,
          note: reassigning
            ? `Operator reassigned to ${operator.name}`
            : `Approved and assigned to ${operator.name}`,
          at: new Date(),
        },
      },
    },
    { new: true },
  );
  if (!updated) throw new AppError(409, "This request was just changed, please reload");

  // tell the customer
  await notifyUser(updated.customerId, "customer", {
    title: reassigning ? "Operator changed" : "Request approved",
    message: reassigning
      ? `${operator.name} is now assigned to request ${updated.requestNumber}. The pickup schedule will be confirmed again.`
      : `Your request ${updated.requestNumber} was approved. ${operator.name} will collect your waste.`,
    requestId: updated._id,
  });

  // tell the new operator
  await notifyUser(operator._id, "operator", {
    title: "New request assigned",
    message: `Request ${updated.requestNumber} from ${updated.customerName} was assigned to you. Please confirm the pickup schedule.`,
    requestId: updated._id,
  });

  // tell the previous operator, if the request moved to someone else
  if (reassigning && previousOperatorId && String(previousOperatorId) !== String(operator._id)) {
    await notifyUser(previousOperatorId, "operator", {
      title: "Request reassigned",
      message: `Request ${updated.requestNumber} was assigned to another operator.`,
      requestId: updated._id,
    });
  }

  res.json({
    success: true,
    data: { _id: updated._id, status: updated.status, operatorId: updated.operatorId },
    message: reassigning ? "Operator reassigned" : "Request approved",
  });
});

router.patch("/:id/reject", async (req, res) => {
  const _id = toObjectId(req.params.id);
  const { reason } = rejectSchema.parse(req.body);

  const updated = await CollectionRequest.findOneAndUpdate(
    { _id, status: { $in: BEFORE_COLLECTION } },
    {
      $set: { status: "REJECTED", rejectionReason: reason },
      $push: {
        history: { status: "REJECTED", byUserId: req.user!.id, note: reason, at: new Date() },
      },
    },
    { new: true },
  );

  if (!updated) {
    const exists = await CollectionRequest.exists({ _id });
    if (!exists) throw new AppError(404, "Request not found");
    throw new AppError(409, "A request can only be rejected before collection starts");
  }

  await notifyUser(updated.customerId, "customer", {
    title: "Request rejected",
    message: `Your request ${updated.requestNumber} was rejected. Reason: ${reason}`,
    requestId: updated._id,
  });

  if (updated.operatorId) {
    await notifyUser(updated.operatorId, "operator", {
      title: "Request rejected",
      message: `Request ${updated.requestNumber} was rejected by the admin, so you no longer need to collect it.`,
      requestId: updated._id,
    });
  }

  res.json({
    success: true,
    data: { _id: updated._id, status: updated.status },
    message: "Request rejected",
  });
});

router.patch("/:id/cancel", async (req, res) => {
  const _id = toObjectId(req.params.id);

  const updated = await CollectionRequest.findOneAndUpdate(
    { _id, status: { $in: BEFORE_COLLECTION } },
    {
      $set: { status: "CANCELLED" },
      $push: {
        history: {
          status: "CANCELLED",
          byUserId: req.user!.id,
          note: "Cancelled by admin",
          at: new Date(),
        },
      },
    },
    { new: true },
  );

  if (!updated) {
    const exists = await CollectionRequest.exists({ _id });
    if (!exists) throw new AppError(404, "Request not found");
    throw new AppError(409, "A request can only be cancelled before collection starts");
  }

  await notifyUser(updated.customerId, "customer", {
    title: "Request cancelled",
    message: `Your request ${updated.requestNumber} was cancelled by the admin.`,
    requestId: updated._id,
  });

  if (updated.operatorId) {
    await notifyUser(updated.operatorId, "operator", {
      title: "Request cancelled",
      message: `Request ${updated.requestNumber} was cancelled, so you no longer need to collect it.`,
      requestId: updated._id,
    });
  }

  res.json({
    success: true,
    data: { _id: updated._id, status: updated.status },
    message: "Request cancelled",
  });
});

export default router;