import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { RecyclingCenter } from "../models/recycling-center.model.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const centerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  address: z.string().trim().min(5, "Address is too short").max(200),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{6,20}$/, "Enter a valid phone number"),
  isActive: z.boolean().default(true),
});

const sorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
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
    filter.$or = [{ name: regex }, { address: regex }];
  }
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    RecyclingCenter.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    RecyclingCenter.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit) },
    message: "Recycling centers loaded",
  });
});

router.get("/:id", async (req, res) => {
  const center = await RecyclingCenter.findById(req.params.id);
  if (!center) throw new AppError(404, "Recycling center not found");

  res.json({ success: true, data: center, message: "Recycling center loaded" });
});

router.post("/", async (req, res) => {
  const body = centerSchema.parse(req.body);
  const center = await RecyclingCenter.create(body);

  res.status(201).json({ success: true, data: center, message: "Recycling center created" });
});

router.patch("/:id", async (req, res) => {
  const body = centerSchema.partial().parse(req.body);

  const center = await RecyclingCenter.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!center) throw new AppError(404, "Recycling center not found");

  res.json({ success: true, data: center, message: "Recycling center updated" });
});

router.delete("/:id", async (req, res) => {
  const center = await RecyclingCenter.findById(req.params.id);
  if (!center) throw new AppError(404, "Recycling center not found");

  const used = await mongoose.connection.db!
    .collection("collectionRequests")
    .countDocuments({ "items.recycling.centerId": center._id });

  if (used > 0) {
    center.isActive = false;
    await center.save();
    return res.json({
      success: true,
      data: center,
      message: "Center is used in recycling records, so it was deactivated instead",
    });
  }

  await center.deleteOne();
  res.json({ success: true, data: null, message: "Recycling center deleted" });
});

export default router;