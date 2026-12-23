"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  formatDate,
  formatMoney,
  REQUEST_STATUSES,
  statusLabel,
  type CollectionRequest,
  type PageResult,
} from "@/lib/request-utils";

type RequestRow = Pick<
  CollectionRequest,
  | "_id"
  | "requestNumber"
  | "customerName"
  | "status"
  | "paymentStatus"
  | "areaName"
  | "preferredDate"
  | "scheduledDate"
  | "estimatedFee"
  | "finalFee"
  | "createdAt"
> & { operatorName: string | null };

const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"];
const LIMIT = 10;

export default function AdminRequestsPage() {
  const [result, setResult] = useState<{
    key: string;
    data: PageResult<RequestRow> | null;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // wait for the admin to stop typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT), sort });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (status !== "all") params.set("status", status);
    if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
    return params.toString();
  }, [page, sort, status, paymentStatus, debouncedSearch]);

  const loading = result?.key !== queryString;
  const data = result?.data ?? null;

  useEffect(() => {
    let cancelled = false;

    api<PageResult<RequestRow>>(`/admin/requests?${queryString}`)
      .then((list) => {
        if (!cancelled) setResult({ key: queryString, data: list });
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(error instanceof Error ? error.message : "Could not load requests");
        setResult({ key: queryString, data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [queryString]);

  const items = data?.items ?? [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Collection Requests</h1>
        <p className="text-sm text-muted-foreground">
          Review requests, assign operators and follow every collection.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search by request number or customer..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full sm:w-72"
        />

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All request statuses</SelectItem>
            {REQUEST_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {statusLabel(value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={paymentStatus}
          onValueChange={(value) => {
            setPaymentStatus(value ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All payment statuses</SelectItem>
            {PAYMENT_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {statusLabel(value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sort}
          onValueChange={(value) => {
            setSort(value ?? "newest");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden xl:table-cell">Area</TableHead>
              <TableHead className="hidden md:table-cell">Pickup date</TableHead>
              <TableHead className="hidden lg:table-cell">Operator</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Payment</TableHead>
              <TableHead className="text-right">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading &&
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-20" />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <Skeleton className="h-5 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="ml-auto h-8 w-8" />
                  </TableCell>
                </TableRow>
              ))}

            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                  No requests found.
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              items.map((request) => {
                const pickupDate = formatDate(request.scheduledDate ?? request.preferredDate);

                return (
                  <TableRow key={request._id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/admin/requests/${request._id}`}
                        className="hover:underline"
                      >
                        {request.requestNumber}
                      </Link>
                      <p className="text-xs font-normal text-muted-foreground">
                        {formatDate(request.createdAt)}
                      </p>

                      {/* payment status and operator, shown here when their columns are hidden */}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-normal text-muted-foreground lg:hidden">
                        <StatusBadge status={request.paymentStatus} />
                        <span>{request.operatorName ?? "No operator yet"}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      {request.customerName}

                      {/* area and pickup date, shown here when their columns are hidden */}
                      <div className="mt-1 space-y-0.5 text-xs text-muted-foreground xl:hidden">
                        <p>{request.areaName}</p>
                        <p className="md:hidden">Pickup: {pickupDate}</p>
                      </div>
                    </TableCell>

                    <TableCell className="hidden max-w-[10rem] truncate xl:table-cell">
                      {request.areaName}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{pickupDate}</TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {request.operatorName ?? (
                        <span className="text-muted-foreground">Not assigned</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {request.finalFee !== undefined ? (
                        formatMoney(request.finalFee)
                      ) : (
                        <span className="text-muted-foreground">
                          {formatMoney(request.estimatedFee)} est.
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={request.status} />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <StatusBadge status={request.paymentStatus} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/admin/requests/${request._id}`}
                        aria-label={`View ${request.requestNumber}`}
                        className="inline-flex size-9 items-center justify-center rounded-md hover:bg-accent"
                      >
                        <Eye className="size-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data ? `${data.total} requests` : ""}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {data?.page ?? page} of {Math.max(data?.pages ?? 1, 1)}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!data || page >= data.pages || loading}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}