import { Router } from "express";
import { AppError } from "../middleware/error.js";
import { Category } from "../models/category.model.js";

const router = Router();

const publicFields = "name description imageUrl examples pricePerKg";

router.get("/", async (_req, res) => {
  const categories = await Category.find({ isActive: true })
    .select(publicFields)
    .sort({ name: 1 });

  res.json({ success: true, data: categories, message: "Categories loaded" });
});

router.get("/:id", async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, isActive: true }).select(
    publicFields,
  );
  if (!category) throw new AppError(404, "Category not found");

  res.json({ success: true, data: category, message: "Category loaded" });
});

export default router;