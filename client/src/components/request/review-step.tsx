"use client";

import { formatDate, formatMoney } from "@/lib/request-utils";
import {
  estimateFee,
  itemFee,
  type PickupArea,
  type PickupCategory,
  type PickupDraft,
} from "./pickup-types";

type Props = {
  categories: PickupCategory[];
  areas: PickupArea[];
  draft: PickupDraft;
};

export function ReviewStep({ categories, areas, draft }: Props) {
  const area = areas.find((entry) => entry._id === draft.areaId);
  const total = estimateFee(draft, categories);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Review your request</h2>
        <p className="text-sm text-muted-foreground">
          Check the details below. You can go back to change anything before submitting.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <div className="hidden grid-cols-[1fr_auto_auto_auto] gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-medium text-muted-foreground sm:grid">
          <span>Category</span>
          <span className="w-20 text-right">Weight</span>
          <span className="w-24 text-right">Unit price</span>
          <span className="w-24 text-right">Estimate</span>
        </div>

        {draft.items.map((item) => {
          const category = categories.find((entry) => entry._id === item.categoryId);
          if (!category) return null;

          const kg = Number(item.estimatedKg);

          return (
            <div
              key={item.categoryId}
              className="grid gap-1 border-b px-4 py-3 last:border-b-0 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-4"
            >
              <div className="min-w-0">
                <p className="font-medium">{category.name}</p>
                {item.description && (
                  <p className="truncate text-xs text-muted-foreground">{item.description}</p>
                )}
              </div>
              <span className="text-sm sm:w-20 sm:text-right">{kg} kg</span>
              <span className="text-sm text-muted-foreground sm:w-24 sm:text-right">
                {formatMoney(category.pricePerKg)} / kg
              </span>
              <span className="text-sm font-medium sm:w-24 sm:text-right">
                {formatMoney(itemFee(kg, category.pricePerKg))}
              </span>
            </div>
          );
        })}

        <div className="flex items-center justify-between bg-muted/50 px-4 py-3">
          <span className="font-semibold">Estimated collection fee</span>
          <span className="text-lg font-bold text-primary">{formatMoney(total)}</span>
        </div>
      </div>

      <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
        This is an estimate based on your weights. The final fee is calculated from the
        actual weight our operator records at collection, using the prices shown here.
      </p>

      <dl className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Area</dt>
          <dd className="font-medium">{area ? `${area.name}, ${area.district}` : "-"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Pickup address</dt>
          <dd className="font-medium">{draft.address}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Preferred date</dt>
          <dd className="font-medium">{formatDate(draft.preferredDate)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Preferred time</dt>
          <dd className="font-medium">{draft.preferredSlot}</dd>
        </div>
        {draft.instructions && (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Additional instructions</dt>
            <dd className="font-medium">{draft.instructions}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}