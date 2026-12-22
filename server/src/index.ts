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
const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// every request waits for the database connection
app.use(async (_req, _res, next) => {
  await connectDB();
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: null, message: "Server is running" });
});

app.use("/api/me", meRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/uploads", uploadRoutes);

// these two must stay after all routes
app.use("/api/admin/areas", adminAreaRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/admin/recycling-centers", adminRecyclingCenterRoutes);
app.use("/api/operator/recycling-centers", operatorRecyclingCenterRoutes);
app.use("/api/admin/operators", adminOperatorRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/customer/requests", customerRequestRoutes);
app.use("/api/customer/payments", customerPaymentRoutes);
app.use("/api/customer/stats", customerStatsRoutes);
app.use("/api/admin/requests", adminRequestRoutes);
app.use("/api/operator/requests", operatorRequestRoutes);
app.use("/api/operator/stats", operatorStatsRoutes);
app.use("/api/customer/requests", customerPayRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin/payments", adminPaymentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin/stats", adminStatsRoutes);
app.use("/api/ai", aiRoutes);
app.use(notFound);
app.use(errorHandler);

// Vercel runs the app itself, so only listen on our own computer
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