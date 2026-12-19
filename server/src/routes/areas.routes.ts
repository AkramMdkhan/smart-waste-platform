import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Area } from "../models/area.model.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  const areas = await Area.find({ isActive: true })
    .select("name district")
    .sort({ district: 1, name: 1 });

  res.json({ success: true, data: areas, message: "Areas loaded" });
});

export default router;