import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const users = () => mongoose.connection.db!.collection("user");
const requests = () => mongoose.connection.db!.collection("collectionRequests");

const phoneRule = z.string().trim().regex(/^(\+?88)?01[3-9]\d{8}$/, "Enter a valid phone number");

const createSchema = z.object({
  name: z.string().trim().min(3, "Enter the full name").max(80),
  email: z.email("Enter a valid email"),
  phone: phoneRule,
  password: z.string().min(8, "Temporary password must be at least 8 characters").max(100),
});

const updateSchema = z
  .object({
    name: z.string().trim().min(3, "Enter the full name").max(80),
    phone: phoneRule,
    isActive: z.boolean(),
  })
  .partial();

const sorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
} as const;

// operators with these requests must finish them before being deactivated
const OPEN_STATUSES = ["COLLECTED", "AWAITING_PAYMENT", "PAID"];

const safeFields = { name: 1, email: 1, phone: 1, image: 1, isActive: 1, createdAt: 1 };

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function toObjectId(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid operator id");
  return new mongoose.Types.ObjectId(id);
}

async function findOperator(id: string) {
  const operator = await users().findOne(
    { _id: toObjectId(id), role: "operator" },
    { projection: safeFields },
  );
  if (!operator) throw new AppError(404, "Operator not found");
  return operator;
}

async function assertCanDeactivate(operatorId: mongoose.Types.ObjectId) {
  const open = await requests().countDocuments({
    operatorId,
    status: { $in: OPEN_STATUSES },
  });

  if (open > 0) {
    throw new AppError(
      409,
      "This operator has collected requests that are not completed yet",
    );
  }
}

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const sort = sorts[String(req.query.sort) as keyof typeof sorts] ?? sorts.newest;

  const filter: Record<string, unknown> = { role: "operator" };
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  if (status === "active") filter.isActive = { $ne: false };
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    users()
      .find(filter, { projection: safeFields })
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    users().countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit) },
    message: "Operators loaded",
  });
});

router.get("/:id", async (req, res) => {
  const operator = await findOperator(req.params.id);

  const [byStatus, recent] = await Promise.all([
    requests()
      .aggregate([
        { $match: { operatorId: operator._id } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray(),
    requests()
      .find(
        { operatorId: operator._id },
        { projection: { requestNumber: 1, status: 1, customerName: 1, createdAt: 1 } },
      )
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray(),
  ]);

  const stats: Record<string, number> = {};
  for (const row of byStatus) stats[row._id] = row.count;

  res.json({
    success: true,
    data: {
      operator,
      stats: { total: Object.values(stats).reduce((sum, n) => sum + n, 0), byStatus: stats },
      requests: recent,
    },
    message: "Operator loaded",
  });
});

router.post("/", async (req, res) => {
  const body = createSchema.parse(req.body);
  const email = body.email.toLowerCase();
  const clientUrl = process.env.CLIENT_URL!;

  // Better Auth hashes the password and creates the user
  const response = await fetch(`${clientUrl}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: clientUrl },
    body: JSON.stringify({
      name: body.name,
      email,
      password: body.password,
      phone: body.phone,
    }),
  }).catch(() => {
    throw new AppError(502, "Could not reach the login service. Is the client running?");
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new AppError(
      response.status === 422 ? 409 : 400,
      error?.message ?? "Could not create the operator",
    );
  }

  const updated = await users().updateOne(
    { email },
    { $set: { role: "operator", isActive: true } },
  );
  if (updated.matchedCount === 0) throw new AppError(500, "Operator was not saved");

  const operator = await users().findOne({ email }, { projection: safeFields });
  res.status(201).json({ success: true, data: operator, message: "Operator created" });
});

router.patch("/:id", async (req, res) => {
  const body = updateSchema.parse(req.body);
  const operator = await findOperator(req.params.id);

  if (body.isActive === false) await assertCanDeactivate(operator._id);

  await users().updateOne({ _id: operator._id }, { $set: body });
  const updated = await findOperator(req.params.id);

  res.json({ success: true, data: updated, message: "Operator updated" });
});

router.delete("/:id", async (req, res) => {
  const operator = await findOperator(req.params.id);

  const used = await requests().countDocuments({ operatorId: operator._id });

  if (used > 0) {
    await assertCanDeactivate(operator._id);
    await users().updateOne({ _id: operator._id }, { $set: { isActive: false } });
    const updated = await findOperator(req.params.id);

    return res.json({
      success: true,
      data: updated,
      message: "Operator has collection records, so the account was deactivated instead",
    });
  }

  const db = mongoose.connection.db!;
  const ids = [operator._id, String(operator._id)];

  await db.collection("session").deleteMany({ userId: { $in: ids } });
  await db.collection("account").deleteMany({ userId: { $in: ids } });
  await users().deleteOne({ _id: operator._id });

  res.json({ success: true, data: null, message: "Operator deleted" });
});

export default router;