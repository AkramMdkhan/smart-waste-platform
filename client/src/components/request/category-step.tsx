"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/request-utils";
import type { Errors, PickupCategory, PickupDraft } from "./pickup-types";

type Props = {
  categories: PickupCategory[];
  draft: PickupDraft;
  errors: Errors;
  onChange: (draft: PickupDraft) => void;
};

export function CategoryStep({ categories, draft, errors, onChange }: Props) {
  const selectedIds = draft.items.map((item) => item.categoryId);

  function toggle(category: PickupCategory) {
    if (selectedIds.includes(category._id)) {
      onChange({
        ...draft,
        items: draft.items.filter((item) => item.categoryId !== category._id),
      });
      return;
    }

    onChange({
      ...draft,
      items: [
        ...draft.items,
        { categoryId: category._id, estimatedKg: "", description: "", imageUrl: "" },
      ],
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Select waste categories</h2>
        <p className="text-sm text-muted-foreground">
          Choose every kind of waste you want collected. You can select more than one.
        </p>
      </div>

      {categories.length === 0 && (
        <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
          No waste categories are available right now. Please try again later.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const selected = selectedIds.includes(category._id);

          return (
            <button
              key={category._id}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => toggle(category)}
              className={cn(
                "relative flex h-full flex-col overflow-hidden rounded-xl border text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected && "border-primary ring-2 ring-primary",
              )}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              {selected && (
                <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                  <Check className="size-4" />
                </span>
              )}

              <div className="flex flex-1 flex-col gap-1 p-4">
                <p className="font-semibold">{category.name}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {category.description}
                </p>
                <p className="mt-auto pt-2 text-sm font-medium text-primary">
                  {formatMoney(category.pricePerKg)} / kg
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {errors.categories && <p className="text-sm text-red-600">{errors.categories}</p>}
    </div>
  );
}