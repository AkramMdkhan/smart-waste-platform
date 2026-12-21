"use client";

import { ChevronDown, ChevronUp, Recycle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RecyclingForm } from "@/components/operator/recycling-form";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDate, type CollectionRequest, type PageResult } from "@/lib/request-utils";

type RequestRow = Pick<
  CollectionRequest,
  "_id" | "requestNumber" | "customerName" | "status" | "areaName" | "createdAt" | "items"
>;

export default function OperatorRecyclingPage() {
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<{
    key: number;
    paid: RequestRow[];
    completed: RequestRow[];
  } | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const loading = !failed && result?.key !== refresh;

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api<PageResult<RequestRow>>("/operator/requests?status=PAID&limit=50&sort=oldest"),
      api<PageResult<RequestRow>>("/operator/requests?status=COMPLETED&limit=10"),
    ])
      .then(([paid, completed]) => {
        if (!cancelled) {
          setResult({ key: refresh, paid: paid.items, completed: completed.items });
        }
      })
      .catch((error) => {
        if (cancelled) return;
        setFailed(true);
        toast.error(error instanceof Error ? error.message : "Could not load your requests");
      });

    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const reload = () => setRefresh((count) => count + 1);

  const waiting = result?.paid ?? [];
  const completed = result?.completed ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Waste Sorting and Recycling</h1>
        <p className="text-sm text-muted-foreground">
          After the customer pays, record how each category of waste was processed.
        </p>
      </div>

      {failed && (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          Your requests could not be loaded. Please refresh the page and try again.
        </Card>
      )}

      {!failed && (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">
              Waiting for recycling{!loading && ` (${waiting.length})`}
            </h2>

            {loading && (
              <>
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </>
            )}

            {!loading && waiting.length === 0 && (
              <Card className="p-6 text-center text-sm text-muted-foreground">
                Nothing is waiting. Paid requests appear here once the customer has paid.
              </Card>
            )}

            {!loading &&
              waiting.map((request) => {
                const open = openId === request._id;

                return (
                  <Card key={request._id}>
                    <CardHeader className="flex flex-row items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <CardTitle className="text-base">
                          <Link
                            href={`/operator/requests/${request._id}`}
                            className="hover:underline"
                          >
                            {request.requestNumber}
                          </Link>
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {request.customerName} · {request.areaName}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {request.items.map((item) => item.categoryName).join(", ")}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <StatusBadge status={request.status} />
                        <Button
                          size="sm"
                          variant={open ? "outline" : "default"}
                          onClick={() => setOpenId(open ? null : request._id)}
                        >
                          <Recycle className="size-4" />
                          {open ? "Close" : "Record recycling"}
                          {open ? (
                            <ChevronUp className="size-4" />
                          ) : (
                            <ChevronDown className="size-4" />
                          )}
                        </Button>
                      </div>
                    </CardHeader>

                    {open && (
                      <CardContent>
                        <RecyclingForm requestId={request._id} onChanged={reload} />
                      </CardContent>
                    )}
                  </Card>
                );
              })}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Recently completed</h2>

            {!loading && completed.length === 0 && (
              <p className="text-sm text-muted-foreground">No completed requests yet.</p>
            )}

            {!loading && completed.length > 0 && (
              <Card>
                <CardContent className="divide-y p-0">
                  {completed.map((request) => (
                    <Link
                      key={request._id}
                      href={`/operator/requests/${request._id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-accent/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{request.requestNumber}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {request.customerName} · {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={request.status} />
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}
          </section>
        </>
      )}
    </div>
  );
}