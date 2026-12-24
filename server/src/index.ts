import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { connectDB } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/error.js";
import meRoutes from "./routes/me.routes.js";
import adminCategoryRoutes from "./routes/admin-categories.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import adminAreaRoutes from "./routes/admin-areas.routes.js";
import areaRoutes from "./routes/areas.routes.js";
import adminRecyclingCenterRoutes from "./routes/admin-recycling-centers.routes.js";
import operatorRecyclingCenterRoutes from "./routes/operator-recycling-centers.routes.js";
import adminOperatorRoutes from "./routes/admin-operators.routes.js";
import categoryRoutes from "./routes/categories.routes.js";
import customerRequestRoutes from "./routes/customer-requests.routes.js";
import customerPaymentRoutes from "./routes/customer-payments.routes.js";
import customerStatsRoutes from "./routes/customer-stats.routes.js";
import adminRequestRoutes from "./routes/admin-requests.routes.js";
import operatorRequestRoutes from "./routes/operator-requests.routes.js";
import operatorStatsRoutes from "./routes/operator-stats.routes.js";
import customerPayRoutes from "./routes/customer-pay.routes.js";
import paymentRoutes from "./routes/payments.routes.js";
import adminPaymentRoutes from "./routes/admin-payments.routes.js";
import notificationRoutes from "./routes/notifications.routes.js";
import adminStatsRoutes from "./routes/admin-stats.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import type { RequestHandler } from "express";

const app = express();
app.set("trust proxy", 1);
const port = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CLIENT_URL ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
});

app.use((helmet as unknown as () => RequestHandler)());

app.use((req, res, next) => {
  // SSLCommerz callbacks come from the gateway's origin, not from our client
  if (req.path.startsWith("/api/payments")) return next();
  corsMiddleware(req, res, next);
});

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: null, message: "Server is running" });
});

// Connect to DB for routes that need MongoDB (keep /api/health fast for probes)
app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/me", meRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/admin/areas", adminAreaRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/admin/recycling-centers", adminRecyclingCenterRoutes);
app.use("/api/operator/recycling-centers", operatorRecyclingCenterRoutes);
app.use("/api/admin/operators", adminOperatorRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/customer/requests", customerRequestRoutes);
app.use("/api/customer/requests", customerPayRoutes);
app.use("/api/customer/payments", customerPaymentRoutes);
app.use("/api/customer/stats", customerStatsRoutes);
app.use("/api/admin/requests", adminRequestRoutes);
app.use("/api/operator/requests", operatorRequestRoutes);
app.use("/api/operator/stats", operatorStatsRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin/payments", adminPaymentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin/stats", adminStatsRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFound);
app.use(errorHandler);

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      console.log("MongoDB connected");
      app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("MongoDB connection failed:", error.message);
      process.exit(1);
    });
}

export default app;