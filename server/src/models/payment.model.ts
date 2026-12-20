import { InferSchemaType, model, Schema } from "mongoose";

export const PAYMENT_RECORD_STATUSES = ["PENDING", "PAID", "FAILED"] as const;

const paymentSchema = new Schema(
  {
    requestId: { type: Schema.Types.ObjectId, ref: "CollectionRequest", required: true },
    // saved copy, so the history never needs to look up the request
    requestNumber: { type: String, required: true },
    customerId: { type: Schema.Types.ObjectId, required: true },

    // our own transaction id, sent to the gateway
    transactionId: { type: String, required: true },
    // ids the gateway returns after verification
    validationId: { type: String },
    bankTransactionId: { type: String },

    amount: { type: Number, required: true }, // paisa
    currency: { type: String, default: "BDT" },
    method: { type: String }, // for example "bKash" or "VISA"

    status: { type: String, enum: PAYMENT_RECORD_STATUSES, default: "PENDING" },
    failureReason: { type: String },
    paidAt: { type: Date },
  },
  { timestamps: true },
);

// the same transaction can never be saved twice
paymentSchema.index({ transactionId: 1 }, { unique: true });

// a request can have many failed attempts, but only one successful payment
paymentSchema.index(
  { requestId: 1 },
  { unique: true, partialFilterExpression: { status: "PAID" } },
);

// the same gateway validation can never be used for two payments
paymentSchema.index(
  { validationId: 1 },
  { unique: true, partialFilterExpression: { validationId: { $type: "string" } } },
);

paymentSchema.index({ customerId: 1, createdAt: -1 });

export type PaymentDoc = InferSchemaType<typeof paymentSchema>;
export const Payment = model("Payment", paymentSchema, "payments");