"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RequestActions } from "@/components/admin/request-actions";
import { itemFee } from "@/components/request/pickup-types";
import { StatusTimeline } from "@/components/request/status-timeline";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDate, formatMoney, type CollectionRequest } from "@/lib/request-utils";

type AdminRequest = Omit<CollectionRequest, "operator"> & {
  operator?: { _id: string; name: string; email: string; phone?: string } | null;
};

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

export default function AdminRequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<{ key: string; data: AdminRequest | null } | null>(
    null,
  );

  const key = `${id}|${refresh}`;
  const loading = result?.key !== key;
  const request = result?.data ?? null;

  useEffect(() => {
    let cancelled = false;

    api<AdminRequest>(`/admin/requests/${id}`)
      .then((data) => {
        if (!cancelled) setResult({ key, data });
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(error instanceof Error ? error.message : "Could not load the request");
        setResult({ key, data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [id, key]);

  const back = (
    <Link
      href="/admin/requests"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
    >
      <ArrowLeft className="size-4" />
      Back to requests
    </Link>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {back}
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="space-y-4">
        {back}
        <p className="text-muted-foreground">This request could not be found.</p>
      </div>
    );
  }

  const hasActual = request.items.some((item) => item.actualKg !== undefined);
  const processed = request.items.filter((item) => item.recycling?.status === "PROCESSED");

  return (
    <div className="space-y-6">
      {back}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{request.requestNumber}</h1>
          <StatusBadge status={request.status} />
          <span className="text-sm text-muted-foreground">Payment</span>
          <StatusBadge status={request.paymentStatus} />
        </div>

        <RequestActions
          requestId={request._id}
          requestNumber={request.requestNumber}
          status={request.status}
          currentOperatorId={request.operator?._id}
          onChanged={() => setRefresh((count) => count + 1)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Customer</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-3">
                <Detail label="Name">{request.customerName}</Detail>
                <Detail label="Email">
                  <span className="break-all">{request.customerEmail}</span>
                </Detail>
                <Detail label="Phone">{request.customerPhone}</Detail>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Waste categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Estimated</TableHead>
                      <TableHead className="text-right">Actual</TableHead>
                      <TableHead className="hidden text-right sm:table-cell">Price / kg</TableHead>
                      <TableHead className="text-right">
                        {hasActual ? "Fee" : "Est. fee"}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {request.items.map((item) => (
                      <TableRow key={item.categoryId}>
                        <TableCell className="font-medium">
                          {item.categoryName}
                          {item.description && (
                            <p className="text-xs font-normal text-muted-foreground">
                              {item.description}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-right">{item.estimatedKg} kg</TableCell>
                        <TableCell className="text-right">
                          {item.actualKg !== undefined ? `${item.actualKg} kg` : "-"}
                        </TableCell>
                        <TableCell className="hidden text-right sm:table-cell">
                          {formatMoney(item.pricePerKg)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatMoney(
                            itemFee(item.actualKg ?? item.estimatedKg, item.pricePerKg),
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <Detail label="Estimated collection fee">
                  {formatMoney(request.estimatedFee)}
                </Detail>
                <Detail label="Final collection fee">
                  {request.finalFee !== undefined ? (
                    <span className="text-primary">{formatMoney(request.finalFee)}</span>
                  ) : (
                    <span className="font-normal text-muted-foreground">
                      Not calculated yet
                    </span>
                  )}
                </Detail>
              </dl>

              {request.items.some((item) => item.imageUrl) && (
                <div className="mt-4">
                  <p className="mb-2 text-sm text-muted-foreground">Waste photos</p>
                  <div className="flex flex-wrap gap-3">
                    {request.items
                      .filter((item) => item.imageUrl)
                      .map((item) => (
                        <div key={item.categoryId} className="space-y-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.categoryName}
                            className="size-24 rounded-md object-cover"
                          />
                          <p className="text-xs text-muted-foreground">{item.categoryName}</p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pickup details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                <Detail label="Pickup address">{request.address}</Detail>
                <Detail label="Area">{request.areaName}</Detail>
                <Detail label="Preferred pickup">
                  {formatDate(request.preferredDate)}, {request.preferredSlot}
                </Detail>
                <Detail label="Scheduled pickup">
                  {request.scheduledDate
                    ? `${formatDate(request.scheduledDate)}, ${request.scheduledSlot}`
                    : "Not scheduled yet"}
                </Detail>
                <Detail label="Assigned operator">
                  {request.operator ? (
                    <>
                      {request.operator.name}
                      <span className="block text-sm font-normal text-muted-foreground">
                        {request.operator.email}
                        {request.operator.phone ? ` · ${request.operator.phone}` : ""}
                      </span>
                    </>
                  ) : (
                    "Not assigned yet"
                  )}
                </Detail>
                {request.instructions && (
                  <Detail label="Customer instructions">{request.instructions}</Detail>
                )}
                {request.rejectionReason && (
                  <Detail label="Rejection reason">{request.rejectionReason}</Detail>
                )}
              </dl>
            </CardContent>
          </Card>

          {(request.collectionNotes || request.proofImageUrl) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Collection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {request.collectedAt && (
                  <p className="text-sm text-muted-foreground">
                    Collected on {formatDate(request.collectedAt)}
                  </p>
                )}
                {request.collectionNotes && (
                  <Detail label="Collection notes">{request.collectionNotes}</Detail>
                )}
                {request.proofImageUrl && (
                  <div>
                    <p className="mb-2 text-sm text-muted-foreground">Collection proof</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={request.proofImageUrl}
                      alt="Collection proof"
                      className="h-48 w-full max-w-sm rounded-md object-cover"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {processed.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recycling summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Collected</TableHead>
                        <TableHead className="text-right">Recyclable</TableHead>
                        <TableHead className="text-right">Not recyclable</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {processed.map((item) => (
                        <TableRow key={item.categoryId}>
                          <TableCell className="font-medium">{item.categoryName}</TableCell>
                          <TableCell className="text-right">{item.actualKg} kg</TableCell>
                          <TableCell className="text-right">
                            {item.recycling?.recyclableKg ?? 0} kg
                          </TableCell>
                          <TableCell className="text-right">
                            {item.recycling?.nonRecyclableKg ?? 0} kg
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusTimeline
              status={request.status}
              history={request.history}
              rejectionReason={request.rejectionReason}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}