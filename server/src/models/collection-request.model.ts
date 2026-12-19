import { InferSchemaType, model, Schema } from "mongoose";

export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"] as const;

export const TIME_SLOTS = [
  "Morning (8 AM - 12 PM)",
  "Afternoon (12 PM - 4 PM)",
  "Evening (4 PM - 8 PM)",
] as const;

// one waste category inside a request; name and price are saved copies
const itemSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    categoryName: { type: String, required: true },
    pricePerKg: { type: Number, required: true }, // paisa, saved at request time
    estimatedKg: { type: Number, required: true, min: 0.1 },
    actualKg: { type: Number, min: 0 },
    description: { type: String, trim: true },
    imageUrl: { type: String },
    recycling: {
      status: { type: String, enum: ["PENDING", "PROCESSED"], default: "PENDING" },
      recyclableKg: { type: Number, min: 0 },
      nonRecyclableKg: { type: Number, min: 0 },
      centerId: { type: Schema.Types.ObjectId, ref: "RecyclingCenter" },
      notes: { type: String, trim: true },
    },
  },
  { _id: false },
);

const historySchema = new Schema(
  {
    status: { type: String, required: true },
    byUserId: { type: String, required: true },
    note: { type: String },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const requestSchema = new Schema(
  {
    requestNumber: { type: String, required: true },

    customerId: { type: Schema.Types.ObjectId, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    operatorId: { type: Schema.Types.ObjectId },

    status: { type: String, enum: REQUEST_STATUSES, default: "REQUESTED" },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "UNPAID" },

    areaId: { type: Schema.Types.ObjectId, ref: "Area", required: true },
    areaName: { type: String, required: true },
    address: { type: String, required: true, trim: true },
    instructions: { type: String, trim: true },

    preferredDate: { type: Date, required: true },
    preferredSlot: { type: String, enum: TIME_SLOTS, required: true },
    scheduledDate: { type: Date },
    scheduledSlot: { type: String, enum: TIME_SLOTS },

    items: { type: [itemSchema], required: true },

    // money in paisa
    estimatedFee: { type: Number, required: true },
    finalFee: { type: Number },

    rejectionReason: { type: String },
    collectionNotes: { type: String },
    proofImageUrl: { type: String },
    collectedAt: { type: Date },
    completedAt: { type: Date },

    history: { type: [historySchema], default: [] },
  },
  { timestamps: true },
);

requestSchema.index({ requestNumber: 1 }, { unique: true });
requestSchema.index({ customerId: 1, createdAt: -1 });
requestSchema.index({ operatorId: 1, status: 1 });
requestSchema.index({ status: 1, createdAt: -1 });

export type CollectionRequestDoc = InferSchemaType<typeof requestSchema>;
export const CollectionRequest = model(
  "CollectionRequest",
  requestSchema,
  "collectionRequests",
);