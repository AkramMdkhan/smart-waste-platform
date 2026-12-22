import { Router } from "express";
import mongoose from "mongoose";
import { CollectionRequest } from "../models/collection-request.model.js";
import { Payment } from "../models/payment.model.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";
import { amountMatches, isPaidStatus, validatePayment } from "../utils/sslcommerz.js";

const router = Router();

// a failed attempt can still become paid later, if the gateway later confirms it
const OPEN: ("PENDING" | "FAILED")[] = ["PENDING", "FAILED"];

const clientUrl = () => process.env.CLIENT_URL!;

const resultUrl = (paymentId?: string) =>
  paymentId
    ? `${clientUrl()}/payment/result?payment=${paymentId}`
    : `${clientUrl()}/payment/result?error=1`;

const text = (value: unknown) => (typeof value === "string" ? value : "");

const formatTaka = (paisa: number) => `৳${(paisa / 100).toFixed(2)}`;

// moves the request to PAID, once, and only if it is still waiting for payment
async function finishRequest(requestId: mongoose.Types.ObjectId, customerId: unknown) {
  return CollectionRequest.findOneAndUpdate(
    { _id: requestId, status: "AWAITING_PAYMENT" },
    {
      $set: { status: "PAID", paymentStatus: "PAID" },
      $push: {
        history: {
          status: "PAID",
          byUserId: String(customerId),
          note: "Payment verified",
          at: new Date(),
        },
      },
    },
    { new: true },
  );
}

// a failed or cancelled payment never marks anything as paid
async function markFailed(
  paymentId: mongoose.Types.ObjectId,
  requestId: mongoose.Types.ObjectId,
  reason: string,
) {
  const failed = await Payment.updateOne(
    { _id: paymentId, status: "PENDING" },
    { $set: { status: "FAILED", failureReason: reason } },
  );

  if (failed.modifiedCount > 0) {
    await CollectionRequest.updateOne(
      { _id: requestId, status: "AWAITING_PAYMENT", paymentStatus: "PENDING" },
      { $set: { paymentStatus: "FAILED" } },
    );
  }
}

async function failPayment(transactionId: string, reason: string) {
  if (!transactionId) return undefined;

  const payment = await Payment.findOne({ transactionId });
  if (!payment) return undefined;

  await markFailed(payment._id, payment.requestId, reason);
  return String(payment._id);
}

// tells the customer, the operator and the admins, once per verified payment
async function notifyPaid(
  payment: { customerId: unknown; requestId: unknown; requestNumber: string; amount: number },
  operatorId: unknown,
) {
  await notifyUser(payment.customerId, "customer", {
    title: "Payment completed",
    message: `Your payment of ${formatTaka(payment.amount)} for request ${payment.requestNumber} was verified. Thank you!`,
    requestId: payment.requestId,
  });

  if (operatorId) {
    await notifyUser(operatorId, "operator", {
      title: "Payment received",
      message: `Request ${payment.requestNumber} has been paid. You can now record the recycling.`,
      requestId: payment.requestId,
    });
  }

  await notifyAdmins({
    title: "Payment received",
    message: `${formatTaka(payment.amount)} was paid for request ${payment.requestNumber}.`,
    requestId: payment.requestId,
  });
}

// the one place where a payment can become PAID
async function settle(valId: string, transactionId: string) {
  if (!valId || !transactionId) return { outcome: "failed" as const };

  const payment = await Payment.findOne({ transactionId });
  if (!payment) return { outcome: "failed" as const };

  const paymentId = String(payment._id);

  // the success page and the IPN can both arrive, so a second call changes nothing
  if (payment.status === "PAID") {
    await finishRequest(payment.requestId, payment.customerId);
    return { outcome: "paid" as const, paymentId };
  }

  // ask SSLCommerz itself, and never trust what the browser sent
  const validation = await validatePayment(valId);
  if (!validation) return { outcome: "unverified" as const, paymentId };

  const genuine =
    isPaidStatus(validation.status) &&
    validation.tran_id === payment.transactionId &&
    amountMatches(validation.amount, payment.amount) &&
    (validation.currency_type === undefined || validation.currency_type === "BDT");

  if (!genuine) {
    await markFailed(payment._id, payment.requestId, "The payment could not be verified");
    return { outcome: "failed" as const, paymentId };
  }

  let transitioned = null;

  try {
    transitioned = await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $in: OPEN } },
      {
        $set: {
          status: "PAID",
          validationId: validation.val_id ?? valId,
          bankTransactionId: validation.bank_tran_id,
          method: validation.card_type,
          paidAt: new Date(),
        },
        $unset: { failureReason: "" },
      },
    );
  } catch (error) {
    // the database allows only one paid payment per request
    if ((error as { code?: number }).code !== 11000) throw error;

    console.error(
      `Second payment for request ${payment.requestNumber} (${transactionId}); it needs a manual refund`,
    );
    await markFailed(payment._id, payment.requestId, "Another payment was already accepted");
    return { outcome: "failed" as const, paymentId };
  }

  const settled = await Payment.exists({ _id: payment._id, status: "PAID" });
  if (!settled) return { outcome: "failed" as const, paymentId };

  const request = await finishRequest(payment.requestId, payment.customerId);

  // only the call that actually marked it paid sends the notifications,
  // so the success page and the IPN never send them twice
  if (transitioned) await notifyPaid(payment, request?.operatorId);

  return { outcome: "paid" as const, paymentId };
}

router.post("/success", async (req, res) => {
  const body = req.body ?? {};
  const result = await settle(text(body.val_id), text(body.tran_id));

  res.redirect(303, resultUrl(result.paymentId));
});

router.post("/fail", async (req, res) => {
  const paymentId = await failPayment(text(req.body?.tran_id), "The payment failed");

  res.redirect(303, resultUrl(paymentId));
});

router.post("/cancel", async (req, res) => {
  const paymentId = await failPayment(text(req.body?.tran_id), "The payment was cancelled");

  res.redirect(303, resultUrl(paymentId));
});

// the server-to-server message from SSLCommerz, a backup if the customer never comes back
router.post("/ipn", async (req, res) => {
  const body = req.body ?? {};

  if (text(body.val_id)) {
    await settle(text(body.val_id), text(body.tran_id));
  } else {
    await failPayment(text(body.tran_id), "The payment did not complete");
  }

  res.status(200).send("OK");
});

export default router;