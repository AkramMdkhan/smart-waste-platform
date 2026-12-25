"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/image-upload";
import { itemFee } from "@/components/request/pickup-types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { formatMoney, type RequestItem } from "@/lib/request-utils";

type Props = {
  requestId: string;
  status: string;
  items: RequestItem[];
  onChanged: () => void;
};

export function CollectCard({ requestId, status, items, onChanged }: Props) {
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [proofImageUrl, setProofImageUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // waste can only be collected once the pickup is scheduled
  if (status !== "SCHEDULED") return null;

  const parsed = items.map((item) => {
    const raw = weights[item.categoryId] ?? "";
    return { item, raw, kg: Number(raw) };
  });

  const preview = parsed.reduce((total, { item, raw, kg }) => {
    if (raw.trim() === "" || !Number.isFinite(kg) || kg < 0) return total;
    return total + itemFee(kg, item.pricePerKg);
  }, 0);

  function check() {
    const found: Record<string, string> = {};

    for (const { item, raw, kg } of parsed) {
      if (raw.trim() === "" || !Number.isFinite(kg)) {
        found[item.categoryId] = "Enter the actual weight (0 if none)";
      } else if (kg < 0) {
        found[item.categoryId] = "Weight cannot be negative";
      } else if (kg > 10000) {
        found[item.categoryId] = "Weight is too large";
      }
    }

    if (Object.keys(found).length === 0 && parsed.every(({ kg }) => kg === 0)) {
      found.total = "The total collected weight must be above 0";
    }
    if (notes.length > 500) found.notes = "Notes must be 500 characters or less";

    setErrors(found);
    if (Object.keys(found).length === 0) setConfirmOpen(true);
  }

  async function submit() {
    setSaving(true);
    try {
      await api(`/operator/requests/${requestId}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          items: parsed.map(({ item, kg }) => ({
            categoryId: item.categoryId,
            actualKg: kg,
          })),
          proofImageUrl: proofImageUrl || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      toast.success("Collection recorded and the final fee is ready");
      setConfirmOpen(false);
      onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not record the collection");
      setConfirmOpen(false);
      onChanged();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Record waste collection</CardTitle>
        <CardDescription>
          After collecting the waste, enter the actual weight of each category. The final
          fee is calculated by the system from these weights and the saved prices.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {parsed.map(({ item }) => (
          <div key={item.categoryId} className="space-y-2 rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">{item.categoryName}</p>
                <p className="text-xs text-muted-foreground">
                  Customer estimate: {item.estimatedKg} kg · {formatMoney(item.pricePerKg)} / kg
                </p>
              </div>
            </div>

            <Label htmlFor={`actual-${item.categoryId}`}>Actual weight (kg)</Label>
            <Input
              id={`actual-${item.categoryId}`}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="e.g. 2.4"
              value={weights[item.categoryId] ?? ""}
              onChange={(event) => {
                setWeights({ ...weights, [item.categoryId]: event.target.value });
                setErrors({});
              }}
            />
            {errors[item.categoryId] && (
              <p className="text-sm text-red-600">{errors[item.categoryId]}</p>
            )}
          </div>
        ))}

        {errors.total && <p className="text-sm text-red-600">{errors.total}</p>}

        <div className="space-y-2">
          <Label htmlFor="notes">Collection notes (optional)</Label>
          <Textarea
            id="notes"
            rows={2}
            placeholder="Anything worth recording about this collection"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
          {errors.notes && <p className="text-sm text-red-600">{errors.notes}</p>}
        </div>

        <div className="space-y-2">
          <Label>Collection proof photo (optional)</Label>
          <ImageUpload value={proofImageUrl} onChange={setProofImageUrl} shape ="avatar" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/60 p-4">
          <div>
            <p className="text-sm text-muted-foreground">Final fee preview</p>
            <p className="text-xl font-bold text-primary">{formatMoney(preview)}</p>
          </div>
          <Button onClick={check}>Record collection</Button>
        </div>
      </CardContent>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => !saving && setConfirmOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Record this collection?</AlertDialogTitle>
            <AlertDialogDescription>
              The final fee will be {formatMoney(preview)} and the customer will be asked to
              pay it. You cannot change the weights afterwards.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Go back</AlertDialogCancel>
            <AlertDialogAction
              disabled={saving}
              onClick={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              Yes, record it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}