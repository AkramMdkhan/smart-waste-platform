import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";

const router = Router();
router.use(requireAuth);

const users = () => mongoose.connection.db!.collection("user");

const profileFields = { name: 1, email: 1, phone: 1, image: 1, role: 1, createdAt: 1 };

const updateSchema = z
  .object({
    name: z.string().trim().min(3, "Enter your full name").max(80),
    phone: z
      .string()
      .trim()
      .regex(/^(\+?88)?01[3-9]\d{8}$/, "Enter a valid phone number"),
    // an empty string removes the photo
    image: z.union([z.url("Invalid image"), z.literal("")]),
  })
  .partial();

async function loadProfile(id: string) {
  const profile = await users().findOne(
    { _id: new mongoose.Types.ObjectId(id) },
    { projection: profileFields },
  );
  if (!profile) throw new AppError(404, "Profile not found");
  return profile;
}

router.get("/", async (req, res) => {
  res.json({
    success: true,
    data: await loadProfile(req.user!.id),
    message: "Profile loaded",
  });
});

router.patch("/", async (req, res) => {
  // only these three fields can be changed; role and email never can
  const body = updateSchema.parse(req.body);

  if (Object.keys(body).length === 0) {
    throw new AppError(400, "Nothing to update");
  }

  await users().updateOne(
    { _id: new mongoose.Types.ObjectId(req.user!.id) },
    { $set: { ...body, updatedAt: new Date() } },
  );

  res.json({
    success: true,
    data: await loadProfile(req.user!.id),
    message: "Profile updated",
  });
});

export default router;