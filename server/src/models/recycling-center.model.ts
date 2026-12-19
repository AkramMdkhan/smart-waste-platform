import { InferSchemaType, model, Schema } from "mongoose";

const recyclingCenterSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// the same center name can't be used twice, even in a different letter case
recyclingCenterSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

export type RecyclingCenterDoc = InferSchemaType<typeof recyclingCenterSchema>;
export const RecyclingCenter = model(
  "RecyclingCenter",
  recyclingCenterSchema,
  "recyclingCenters",
);