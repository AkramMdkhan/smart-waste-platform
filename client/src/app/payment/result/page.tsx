"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { PaymentRow } from "@/components/payments/payment-details-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/request-utils";

const MAX_CHECKS = 5;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b py-2 text-sm last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-all text-right font-medium">{children}</dd>
    </div>
  );
}

function PaymentResult() {
  const paymentId = useSearchParams().get("payment");

  const [payment, setPayment] = useState<PaymentRow | null>(null);
  const [failedToLoad, setFailedToLoad] = useState(false);
  const [checks, setChecks] = useState(0);

  // the page only shows what the server saved, never what the address says
  useEffect(() => {
    if (!paymentId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    api<PaymentRow>(`/customer/payments/${paymentId}`)
      .then((data) => {
        if (cancelled) return;
        setPayment(data);

        // the gateway may still be confirming, so look again a few times
        if (data.status === "PENDING" && checks < MAX_CHECKS) {
          timer = setTimeout(() => setChecks((count) => count + 1), 3000);
        }
      })
      .catch(() => {
        if (!cancelled) setFailedToLoad(true);
      });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [paymentId, checks]);

  const loading = !!paymentId && !payment && !failedToLoad;

  if (loading) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4 pt-6">
          <Skeleton className="mx-auto size-16 rounded-full" />
          <Skeleton className="mx-auto h-6 w-48" />
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!paymentId || failedToLoad || !payment) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
          <XCircle className="size-16 text-red-600" />
          <h1 className="text-2xl font-semibold">We could not find this payment</h1>
          <p className="text-sm text-muted-foreground">
            Please log in as the customer who made the payment, and check your payment
            history to see the result.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/dashboard/payments" className={buttonVariants()}>
              Payment history
            </Link>
            <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
              Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const paid = payment.status === "PAID";
  const pending = payment.status === "PENDING";

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
        {paid && <CheckCircle2 className="size-16 text-primary" />}
        {pending && <Loader2 className="size-16 animate-spin text-muted-foreground" />}
        {!paid && !pending && <XCircle className="size-16 text-red-600" />}

        <h1 className="text-2xl font-semibold">
          {paid && "Payment successful"}
          {pending && "Confirming your payment"}
          {!paid && !pending && "Payment not completed"}
        </h1>

        <p className="text-sm text-muted-foreground">
          {paid &&
            "Thank you! Your payment was verified. Our operator will now process your waste for recycling."}
          {pending &&
            "We are waiting for the payment gateway to confirm your payment. This page checks again automatically."}
          {!paid &&
            !pending &&
            (payment.failureReason
              ? `${payment.failureReason}. No money was taken for this attempt, and you can try again.`
              : "The payment did not go through. You can try again.")}
        </p>

        <dl className="w-full rounded-lg border px-4 text-left">
          <Row label="Request">{payment.requestNumber}</Row>
          <Row label="Amount">{formatMoney(payment.amount)}</Row>
          <Row label="Transaction ID">{payment.transactionId}</Row>
          {payment.method && <Row label="Method">{payment.method}</Row>}
          {payment.paidAt && <Row label="Paid on">{formatDate(payment.paidAt)}</Row>}
        </dl>

        <div className="flex flex-wrap justify-center gap-2">
          <Link href={`/dashboard/requests/${payment.requestId}`} className={buttonVariants()}>
            {paid || pending ? "View request" : "Try again"}
          </Link>
          <Link href="/dashboard/payments" className={buttonVariants({ variant: "outline" })}>
            Payment history
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PaymentResultPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Suspense fallback={<Skeleton className="h-96 w-full max-w-md" />}>
        <PaymentResult />
      </Suspense>
    </main>
  );
}