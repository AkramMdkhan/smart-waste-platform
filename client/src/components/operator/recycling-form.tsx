"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { CollectionRequest, RequestItem } from "@/lib/request-utils";

type Center = { _id: string; name: string; address: string };

type Values = {
  recyclable: string;
  nonRecyclable: string;
  centerId: string;
  notes: string;
};

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

// whole hundredths of a kg, so decimals never cause a false mismatch
const hundredths = (kg: number) => Math.round(kg * 100);

function buildValues(items: RequestItem[]) {
  const values: Record<string, Values> = {};

  for (const item of items) {
    const saved = item.recycling;
    const collected = item.actualKg ?? 0;

    values[item.categoryId] =
      saved?.status === "PROCESSED"
        ? {
            recyclable: String(saved.recyclableKg ?? 0),
            nonRecyclable: String(saved.nonRecyclableKg ?? 0),
            centerId: saved.centerId ?? "",
            notes: saved.notes ?? "",
          }
        : {
            // nothing was collected, so there is nothing to split
            recyclable: collected === 0 ? "0" : "",
            nonRecyclable: collected === 0 ? "0" : "",
            centerId: "",
            notes: "",
          };
  }

  return values;
}

type Props = {
  requestId: string;
  onChanged?: () => void;
};

export function RecyclingForm({ requestId, onChanged }: Props) {
  const [refresh, setRefresh] = useState(0);
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [centers, setCenters] = useState<Center[]>([]);
  const [values, setValues] = useState<Record<string, Values>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api<Center[]>("/operator/recycling-centers")
      .then((list) => {
        if (!cancelled) setCenters(list);
      })
      .catch(() => {
        // the center is optional, so the form still works without the list
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    api<CollectionRequest>(`/operator/requests/${requestId}`)
      .then((data) => {
        if (cancelled) return;
        setRequest(data);
        setValues(buildValues(data.items));
        setErrors({});
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [requestId, refresh]);

  function change(categoryId: string, changes: Partial<Values>) {
    setValues((current) => ({
      ...current,
      [categoryId]: { ...current[categoryId], ...changes },
    }));
    setErrors({});
  }

  async function save() {
    if (!request) return;

    const found: Record<string, string> = {};

    for (const item of request.items) {
      const entry = values[item.categoryId];
      const recyclable = Number(entry.recyclable);
      const nonRecyclable = Number(entry.nonRecyclable);
      const collected = item.actualKg ?? 0;

      if (entry.recyclable.trim() === "" || entry.nonRecyclable.trim() === "") {
        found[item.categoryId] = "Enter both the recyclable and non-recyclable weights";
      } else if (
        !Number.isFinite(recyclable) ||
        !Number.isFinite(nonRecyclable) ||
        recyclable < 0 ||
        nonRecyclable < 0
      ) {
        found[item.categoryId] = "Weights cannot be negative";
      } else if (hundredths(recyclable) + hundredths(nonRecyclable) !== hundredths(collected)) {
        found[item.categoryId] =
          `Recyclable plus non-recyclable must equal the collected ${collected} kg`;
      } else if (entry.notes.length > 300) {
        found[item.categoryId] = "Notes must be 300 characters or less";
      }
    }

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await api(`/operator/requests/${requestId}/recycling`, {
        method: "PATCH",
        body: JSON.stringify({
          items: request.items.map((item) => {
            const entry = values[item.categoryId];

            return {
              categoryId: item.categoryId,
              recyclableKg: Number(entry.recyclable),
              nonRecyclableKg: Number(entry.nonRecyclable),
              centerId: entry.centerId || undefined,
              notes: entry.notes.trim() || undefined,
            };
          }),
        }),
      });
      toast.success("Recycling information saved");
      setRefresh((count) => count + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save recycling information");
    } finally {
      setSaving(false);
    }
  }

  async function complete() {
    setCompleting(true);
    try {
      await api(`/operator/requests/${requestId}/complete`, { method: "PATCH" });
      toast.success("Request completed");
      setConfirmOpen(false);
      onChanged?.();
      setRefresh((count) => count + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not complete the request");
      setConfirmOpen(false);
      setRefresh((count) => count + 1);
    } finally {
      setCompleting(false);
    }
  }

  if (loadFailed) {
    return <p className="text-sm text-red-600">This request could not be loaded.</p>;
  }

  if (!request) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (request.status === "COMPLETED") {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <CheckCircle2 className="size-4 text-primary" />
        This request is completed.
      </p>
    );
  }

  if (request.status !== "PAID") {
    return (
      <p className="text-sm text-muted-foreground">
        Recycling can only be recorded after the customer has paid.
      </p>
    );
  }

  const allProcessed = request.items.every((item) => item.recycling?.status === "PROCESSED");

  return (
    <div className="space-y-5">
      {request.items.map((item) => {
        const entry = values[item.categoryId];
        if (!entry) return null;

        const collected = item.actualKg ?? 0;
        const recyclable = Number(entry.recyclable);
        const nonRecyclable = Number(entry.nonRecyclable);
        const filled = entry.recyclable.trim() !== "" && entry.nonRecyclable.trim() !== "";
        const total = filled ? recyclable + nonRecyclable : null;
        const matches = total !== null && hundredths(total) === hundredths(collected);
        const processed = item.recycling?.status === "PROCESSED";

        return (
          <div key={item.categoryId} className="space-y-4 rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{item.categoryName}</p>
                <p className="text-sm text-muted-foreground">Collected: {collected} kg</p>
              </div>
              <Badge variant={processed ? "default" : "secondary"}>
                {processed ? "Processed" : "Pending"}
              </Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`rec-${item.categoryId}`}>Recyclable weight (kg)</Label>
                <Input
                  id={`rec-${item.categoryId}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={entry.recyclable}
                  onChange={(event) => change(item.categoryId, { recyclable: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`non-${item.categoryId}`}>Non-recyclable weight (kg)</Label>
                <Input
                  id={`non-${item.categoryId}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={entry.nonRecyclable}
                  onChange={(event) =>
                    change(item.categoryId, { nonRecyclable: event.target.value })
                  }
                />
              </div>
            </div>

            <p className={matches ? "text-sm text-primary" : "text-sm text-muted-foreground"}>
              Entered {total !== null ? Math.round(total * 100) / 100 : 0} of {collected} kg
              {matches ? " ✓" : ""}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`center-${item.categoryId}`}>Recycling center (optional)</Label>
                <select
                  id={`center-${item.categoryId}`}
                  className={selectClass}
                  value={entry.centerId}
                  onChange={(event) => change(item.categoryId, { centerId: event.target.value })}
                >
                  <option value="">No center selected</option>
                  {centers.map((center) => (
                    <option key={center._id} value={center._id}>
                      {center.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`notes-${item.categoryId}`}>Processing notes (optional)</Label>
                <Input
                  id={`notes-${item.categoryId}`}
                  value={entry.notes}
                  onChange={(event) => change(item.categoryId, { notes: event.target.value })}
                />
              </div>
            </div>

            {errors[item.categoryId] && (
              <p className="text-sm text-red-600">{errors[item.categoryId]}</p>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={save} disabled={saving || completing}>
          {saving && <Loader2 className="size-4 animate-spin" />}
          {saving ? "Saving..." : "Save recycling"}
        </Button>
        <Button
          variant="outline"
          disabled={!allProcessed || saving || completing}
          onClick={() => setConfirmOpen(true)}
        >
          Mark as completed
        </Button>
        {!allProcessed && (
          <p className="text-xs text-muted-foreground">
            Save the recycling for every category before completing.
          </p>
        )}
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => !completing && setConfirmOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Complete request {request.requestNumber}?</AlertDialogTitle>
            <AlertDialogDescription>
              The customer will be told the waste has been processed, and the recycling
              results will be visible to them and to the admin.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={completing}>Go back</AlertDialogCancel>
            <AlertDialogAction
              disabled={completing}
              onClick={(event) => {
                event.preventDefault();
                complete();
              }}
            >
              {completing && <Loader2 className="size-4 animate-spin" />}
              Yes, complete it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}