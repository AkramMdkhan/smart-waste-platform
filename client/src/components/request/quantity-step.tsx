"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/image-upload";
import { formatMoney } from "@/lib/request-utils";
import {
  itemFee,
  type DraftItem,
  type Errors,
  type PickupCategory,
  type PickupDraft,
} from "./pickup-types";

type Props = {
  categories: PickupCategory[];
  draft: PickupDraft;
  errors: Errors;
  onChange: (draft: PickupDraft) => void;
};

export function QuantityStep({ categories, draft, errors, onChange }: Props) {
  function update(index: number, changes: Partial<DraftItem>) {
    onChange({
      ...draft,
      items: draft.items.map((item, position) =>
        position === index ? { ...item, ...changes } : item,
      ),
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Estimated quantity</h2>
        <p className="text-sm text-muted-foreground">
          Enter your best estimate for each category. The actual weight is recorded by our
          operator after collection, and the final fee is based on it.
        </p>
      </div>

      {draft.items.map((item, index) => {
        const category = categories.find((entry) => entry._id === item.categoryId);
        if (!category) return null;

        const kg = Number(item.estimatedKg);
        const fee = Number.isFinite(kg) && kg > 0 ? itemFee(kg, category.pricePerKg) : 0;

        return (
          <div key={item.categoryId} className="space-y-4 rounded-xl border p-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={category.imageUrl}
                alt={category.name}
                className="size-14 rounded-md object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{category.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatMoney(category.pricePerKg)} / kg
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Estimated</p>
                <p className="font-semibold text-primary">{formatMoney(fee)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`kg-${index}`}>Estimated weight (kg)</Label>
              <Input
                id={`kg-${index}`}
                type="number"
                inputMode="decimal"
                min="0.1"
                step="0.1"
                placeholder="e.g. 2.5"
                value={item.estimatedKg}
                onChange={(event) => update(index, { estimatedKg: event.target.value })}
              />
              {errors[`kg-${index}`] && (
                <p className="text-sm text-red-600">{errors[`kg-${index}`]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`description-${index}`}>Description (optional)</Label>
              <Textarea
                id={`description-${index}`}
                rows={2}
                placeholder="Anything we should know about this waste"
                value={item.description}
                onChange={(event) => update(index, { description: event.target.value })}
              />
              {errors[`description-${index}`] && (
                <p className="text-sm text-red-600">{errors[`description-${index}`]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Waste photo (optional)</Label>
              <ImageUpload
                value={item.imageUrl}
                onChange={(url) => update(index, { imageUrl: url })}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}