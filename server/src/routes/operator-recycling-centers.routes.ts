import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { RecyclingCenter } from "../models/recycling-center.model.js";

const router = Router();

router.get("/", requireAuth, requireRole("operator"), async (_req, res) => {
  const centers = await RecyclingCenter.find({ isActive: true })
    .select("name address")
    .sort({ name: 1 });

  res.json({ success: true, data: centers, message: "Recycling centers loaded" });
});

export default router;