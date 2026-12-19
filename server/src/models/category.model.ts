import { InferSchemaType, model, Schema } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    examples: { type: [String], default: [] },
    // stored in paisa, so 25 BDT is 2500
    pricePerKg: { type: Number, required: true, min: 100, validate: Number.isInteger },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// the same name can't be used twice, even in a different letter case
categorySchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

export type CategoryDoc = InferSchemaType<typeof categorySchema>;
export const Category = model("Category", categorySchema, "categories");