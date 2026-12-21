import { randomBytes } from "node:crypto";
import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { CollectionRequest } from "../models/collection-request.model.js";
import { Payment } from "../models/payment.model.js";
import { createPaymentSession } from "../utils/sslcommerz.js";

const router = Router();
router.use(requireAuth, requireRole("customer"));

router.post("/:id/pay", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(404, "Request not found");

  const _id = new mongoose.Types.ObjectId(req.params.id);
  const customerId = new mongoose.Types.ObjectId(req.user!.id);

  // a customer can only pay for their own request
  const request = await CollectionRequest.findOne({ _id, customerId });
  if (!request) throw new AppError(404, "Request not found");

  if (request.paymentStatus === "PAID") {
    throw new AppError(409, "This request has already been paid");
  }
  if (request.status !== "AWAITING_PAYMENT" || !request.finalFee) {
    throw new AppError(409, "There is no fee to pay for this request yet");
  }

  const previous = request.paymentStatus;

  // mark the payment as pending, but only if nothing changed in the meantime
  const claimed = await CollectionRequest.findOneAndUpdate(
    { _id, customerId, status: "AWAITING_PAYMENT", paymentStatus: previous },
    { $set: { paymentStatus: "PENDING" } },
  );
  if (!claimed) throw new AppError(409, "This request was just changed, please reload");

  // every attempt gets its own transaction id, so a retry never reuses an old one
  const transactionId = `TXN-${Date.now()}-${randomBytes(4).toString("hex")}`;

  const payment = await Payment.create({
    requestId: request._id,
    requestNumber: request.requestNumber,
    customerId,
    transactionId,
    amount: request.finalFee,
    currency: "BDT",
    status: "PENDING",
  });

  try {
    const { gatewayUrl } = await createPaymentSession({
      transactionId,
      amountPaisa: request.finalFee,
      customerName: request.customerName,
      customerEmail: request.customerEmail,
      customerPhone: request.customerPhone,
      address: request.address,
      city: request.areaName,
      productName: `Waste collection ${request.requestNumber}`,
    });

    res.json({
      success: true,
      data: { gatewayUrl, transactionId },
      message: "Redirecting to the payment page",
    });
  } catch (error) {
    // the session never started, so this attempt failed and the customer can try again
    await Payment.updateOne(
      { _id: payment._id },
      { $set: { status: "FAILED", failureReason: "Could not start the payment" } },
    );
    await CollectionRequest.updateOne(
      { _id, customerId, status: "AWAITING_PAYMENT", paymentStatus: "PENDING" },
      { $set: { paymentStatus: previous } },
    );

    throw error;
  }
});

export default router;