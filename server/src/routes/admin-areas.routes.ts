import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { Area } from "../models/area.model.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const areaSchema = z.object({
  name: z.string().trim().min(2, "Area name is too short").max(60),
  district: z.string().trim().min(2, "City or district is too short").max(60),
  description: z.string().trim().min(5, "Description is too short").max(300),
  isActive: z.boolean().default(true),
});

const sorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
  district: { district: 1, name: 1 },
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
    filter.$or = [{ name: regex }, { district: regex }];
  }
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    Area.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Area.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit) },
    message: "Areas loaded",
  });
});

router.get("/:id", async (req, res) => {
  const area = await Area.findById(req.params.id);
  if (!area) throw new AppError(404, "Area not found");

  res.json({ success: true, data: area, message: "Area loaded" });
});

router.post("/", async (req, res) => {
  const body = areaSchema.parse(req.body);
  const area = await Area.create(body);

  res.status(201).json({ success: true, data: area, message: "Area created" });
});

router.patch("/:id", async (req, res) => {
  const body = areaSchema.partial().parse(req.body);

  const area = await Area.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!area) throw new AppError(404, "Area not found");

  res.json({ success: true, data: area, message: "Area updated" });
});

router.delete("/:id", async (req, res) => {
  const area = await Area.findById(req.params.id);
  if (!area) throw new AppError(404, "Area not found");

  const used = await mongoose.connection.db!
    .collection("collectionRequests")
    .countDocuments({ areaId: area._id });

  if (used > 0) {
    area.isActive = false;
    await area.save();
    return res.json({
      success: true,
      data: area,
      message: "Area is used in requests, so it was deactivated instead",
    });
  }

  await area.deleteOne();
  res.json({ success: true, data: null, message: "Area deleted" });
});

export default router;