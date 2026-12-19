import { InferSchemaType, model, Schema } from "mongoose";

const areaSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// the same area name can exist in different districts, but not twice in one
areaSchema.index(
  { name: 1, district: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

export type AreaDoc = InferSchemaType<typeof areaSchema>;
export const Area = model("Area", areaSchema, "areas");