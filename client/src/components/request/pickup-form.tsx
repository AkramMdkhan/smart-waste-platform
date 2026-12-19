"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import { CategoryStep } from "./category-step";
import {
  emptyDraft,
  validateCategories,
  validatePickup,
  validateQuantities,
  type Errors,
  type PickupArea,
  type PickupCategory,
  type PickupDraft,
} from "./pickup-types";
import { PickupStep } from "./pickup-step";
import { QuantityStep } from "./quantity-step";
import { ReviewStep } from "./review-step";

const steps = ["Categories", "Quantity", "Pickup", "Review"];

type Options = { categories: PickupCategory[]; areas: PickupArea[] };

type Created = { _id: string; requestNumber: string; estimatedFee: number };

export function PickupForm() {
  const [options, setOptions] = useState<Options | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [draft, setDraft] = useState<PickupDraft>(emptyDraft);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api<PickupCategory[]>("/categories"),
      api<PickupArea[]>("/areas"),
    ])
      .then(([categories, areas]) => {
        if (!cancelled) setOptions({ categories, areas });
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const checks = [validateCategories, validateQuantities, validatePickup];

  function next() {
    const found = checks[step](draft);

    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setErrors({});
    setStep(step + 1);
  }

  function back() {
    setErrors({});
    setStep(step - 1);
  }

  function updateDraft(updated: PickupDraft) {
    setDraft(updated);
    if (Object.keys(errors).length > 0) setErrors({});
  }

  async function submit() {
    // check every step again, and go back to the first one with a problem
    for (let index = 0; index < checks.length; index++) {
      const found = checks[index](draft);

      if (Object.keys(found).length > 0) {
        setErrors(found);
        setStep(index);
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = await api<Created>("/customer/requests", {
        method: "POST",
        body: JSON.stringify({
          items: draft.items.map((item) => ({
            categoryId: item.categoryId,
            estimatedKg: Number(item.estimatedKg),
            description: item.description.trim() || undefined,
            imageUrl: item.imageUrl || undefined,
          })),
          areaId: draft.areaId,
          address: draft.address.trim(),
          instructions: draft.instructions.trim() || undefined,
          preferredDate: draft.preferredDate,
          preferredSlot: draft.preferredSlot,
        }),
      });

      setCreated(result);
      toast.success("Pickup request submitted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit your request");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadFailed) {
    return (
      <Card className="p-6 text-center text-sm text-muted-foreground">
        We could not load the request form. Please refresh the page and try again.
      </Card>
    );
  }

  if (!options) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (created) {
    return (
      <Card className="items-center gap-4 p-8 text-center">
        <CheckCircle2 className="size-14 text-primary" />
        <h2 className="text-2xl font-semibold">Request submitted</h2>
        <p className="text-muted-foreground">
          Your request number is{" "}
          <span className="font-semibold text-foreground">{created.requestNumber}</span>.
          Our team will review it and assign an operator. You will be notified at each step.
        </p>
        <p className="text-sm">
          Estimated fee:{" "}
          <span className="font-semibold text-primary">
            {formatMoney(created.estimatedFee)}
          </span>
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/dashboard/requests/${created._id}`}
            className={buttonVariants()}
          >
            View request
          </Link>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
            Back to dashboard
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-4 gap-2">
        {steps.map((label, index) => (
          <li key={label} className="space-y-2">
            <div
              className={cn(
                "h-1.5 rounded-full bg-muted",
                index <= step && "bg-primary",
              )}
            />
            <p
              className={cn(
                "text-xs sm:text-sm",
                index === step ? "font-semibold" : "text-muted-foreground",
              )}
            >
              <span className="hidden sm:inline">{index + 1}. </span>
              {label}
            </p>
          </li>
        ))}
      </ol>

      <Card className="p-4 sm:p-6">
        {step === 0 && (
          <CategoryStep
            categories={options.categories}
            draft={draft}
            errors={errors}
            onChange={updateDraft}
          />
        )}
        {step === 1 && (
          <QuantityStep
            categories={options.categories}
            draft={draft}
            errors={errors}
            onChange={updateDraft}
          />
        )}
        {step === 2 && (
          <PickupStep
            areas={options.areas}
            draft={draft}
            errors={errors}
            onChange={updateDraft}
          />
        )}
        {step === 3 && (
          <ReviewStep categories={options.categories} areas={options.areas} draft={draft} />
        )}
      </Card>

      <div className="flex justify-between gap-3">
        <Button variant="outline" onClick={back} disabled={step === 0 || submitting}>
          Back
        </Button>

        {step < steps.length - 1 ? (
          <Button onClick={next}>Next</Button>
        ) : (
          <Button onClick={submit} disabled={submitting}>
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {submitting ? "Submitting..." : "Submit request"}
          </Button>
        )}
      </div>
    </div>
  );
}