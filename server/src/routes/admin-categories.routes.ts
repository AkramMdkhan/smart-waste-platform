import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { Category } from "../models/category.model.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const categorySchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60),
  description: z.string().trim().min(10, "Description is too short").max(500),
  imageUrl: z.url("Category image is required"),
  examples: z.array(z.string().trim().min(1)).max(20).default([]),
  // paisa: 2500 means 25 BDT
  pricePerKg: z.number().int().min(100, "Price must be at least 1 BDT"),
  isActive: z.boolean().default(true),
});

const sorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
  price: { pricePerKg: -1 },
} as const;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const search = String(req.query.search ?? "").trim();
  const status = String(req.query.status ?? "");
  const sort = sorts[String(req.query.sort) as keyof typeof sorts] ?? sorts.newest;

  const filter: Record<string, unknown> = {};
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    Category.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Category.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { items, total, page, limit, pages: Math.ceil(total / limit) },
    message: "Categories loaded",
  });
});

router.get("/:id", async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError(404, "Category not found");

  res.json({ success: true, data: category, message: "Category loaded" });
});

router.post("/", async (req, res) => {
  const body = categorySchema.parse(req.body);
  const category = await Category.create(body);

  res.status(201).json({ success: true, data: category, message: "Category created" });
});

router.patch("/:id", async (req, res) => {
  const body = categorySchema.partial().parse(req.body);

  const category = await Category.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new AppError(404, "Category not found");

  res.json({ success: true, data: category, message: "Category updated" });
});

router.delete("/:id", async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError(404, "Category not found");

  // old requests keep their saved category, so a used category is only deactivated
  const used = await mongoose.connection.db!
    .collection("collectionRequests")
    .countDocuments({ "items.categoryId": category._id });

  if (used > 0) {
    category.isActive = false;
    await category.save();
    return res.json({
      success: true,
      data: category,
      message: "Category is used in requests, so it was deactivated instead",
    });
  }

  await category.deleteOne();
  res.json({ success: true, data: null, message: "Category deleted" });
});

export default router;