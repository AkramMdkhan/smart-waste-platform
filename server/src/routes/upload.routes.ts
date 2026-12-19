import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";

const router = Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "image/webp"];

        if (!allowed.includes(file.mimetype)) {
            cb(new AppError(400, "Only JPG, PNG or WebP images are allowed"));
            return;
        }

        cb(null, true);
    },
});

const limiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 30,
    message: { success: false, data: null, message: "Too many uploads, try again later" },
});

router.post("/", requireAuth, limiter, upload.single("image"), async (req, res) => {
    if (!req.file) throw new AppError(400, "Please choose an image");

    const key = process.env.IMGBB_API_KEY;
    if (!key) throw new AppError(500, "Image upload is not configured");

    const form = new FormData();
    form.append("image", new Blob([new Uint8Array(req.file.buffer)]), req.file.originalname);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
        method: "POST",
        body: form,
    });
    const result = (await response.json()) as { success?: boolean; data?: { url: string } };

    if (!response.ok || !result.success || !result.data) {
        throw new AppError(502, "Image upload failed, please try again");
    }

    res.status(201).json({
        success: true,
        data: { url: result.data.url },
        message: "Image uploaded",
    });
});

export default router;





