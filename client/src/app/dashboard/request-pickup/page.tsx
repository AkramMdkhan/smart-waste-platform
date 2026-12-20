import type { Metadata } from "next";
import { PickupForm } from "@/components/request/pickup-form";

export const metadata: Metadata = {
  title: "Request Pickup | Smart Waste",
};

export default function RequestPickupPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Request Waste Pickup</h1>
        <p className="text-sm text-muted-foreground">
          Tell us what you want collected and when. It only takes a few minutes.
        </p>
      </div>

      <PickupForm />
    </div>
  );
}