import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, (req, res) => {
  res.json({ success: true, data: req.user, message: "Profile loaded" });
});

export default router;