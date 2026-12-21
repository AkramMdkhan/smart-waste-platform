"use client";

import { CreditCard, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/request-utils";

type Props = {
  requestId: string;
  status: string;
  paymentStatus: string;
  finalFee?: number;
};

export function PayNowCard({ requestId, status, paymentStatus, finalFee }: Props) {
  const [paying, setPaying] = useState(false);

  // only a collected request with a final fee can be paid
  if (status !== "AWAITING_PAYMENT" || finalFee === undefined) return null;

  async function pay() {
    setPaying(true);
    try {
      const result = await api<{ gatewayUrl: string }>(
        `/customer/requests/${requestId}/pay`,
        { method: "POST" },
      );

      // the server created the payment, so send the customer to the gateway
      window.location.assign(result.gatewayUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start the payment");
      setPaying(false);
    }
  }

  return (
    <Card className="border-primary/40 bg-primary/5">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Your waste has been collected</p>
          <p className="text-2xl font-bold text-primary">{formatMoney(finalFee)}</p>

          {paymentStatus === "FAILED" && (
            <p className="text-sm text-red-600">
              Your last payment did not go through. You can try again.
            </p>
          )}
          {paymentStatus === "PENDING" && (
            <p className="text-sm text-muted-foreground">
              A payment was started but not finished. You can start it again.
            </p>
          )}
          {paymentStatus === "UNPAID" && (
            <p className="text-sm text-muted-foreground">
              This is the final fee, based on the actual weight collected.
            </p>
          )}
        </div>

        <Button size="lg" onClick={pay} disabled={paying}>
          {paying ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
          {paying ? "Redirecting to payment..." : "Pay Now"}
        </Button>
      </CardContent>
    </Card>
  );
}