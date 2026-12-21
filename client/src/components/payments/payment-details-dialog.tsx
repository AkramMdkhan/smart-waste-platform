"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, formatMoney } from "@/lib/request-utils";

export type PaymentRow = {
  _id: string;
  requestId: string;
  requestNumber: string;
  transactionId: string;
  bankTransactionId?: string;
  amount: number; // paisa
  currency: string;
  method?: string;
  status: string;
  failureReason?: string;
  paidAt?: string;
  createdAt: string;
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b py-2 text-sm last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-all text-right font-medium">{children}</dd>
    </div>
  );
}

type Props = {
  payment: PaymentRow | null;
  // where the View request button leads, the customer page by default
  viewRequestHref?: string;
  onClose: () => void;
};

export function PaymentDetailsDialog({ payment, viewRequestHref, onClose }: Props) {
  return (
    <Dialog open={!!payment} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        {payment && (
          <>
            <DialogHeader>
              <DialogTitle>Payment details</DialogTitle>
              <DialogDescription>Request {payment.requestNumber}</DialogDescription>
            </DialogHeader>

            <dl>
              <Row label="Status">
                <StatusBadge status={payment.status} />
              </Row>
              <Row label="Amount">{formatMoney(payment.amount)}</Row>
              <Row label="Transaction ID">{payment.transactionId}</Row>
              {payment.bankTransactionId && (
                <Row label="Bank transaction ID">{payment.bankTransactionId}</Row>
              )}
              <Row label="Payment method">{payment.method ?? "-"}</Row>
              <Row label="Started">{formatDate(payment.createdAt)}</Row>
              <Row label="Paid on">{payment.paidAt ? formatDate(payment.paidAt) : "-"}</Row>
              {payment.failureReason && <Row label="Reason">{payment.failureReason}</Row>}
            </dl>

            <Link
              href={viewRequestHref ?? `/dashboard/requests/${payment.requestId}`}
              className={buttonVariants({ variant: "outline", className: "w-full" })}
            >
              View request
            </Link>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}