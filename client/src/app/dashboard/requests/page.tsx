"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
  | "status"
  | "paymentStatus"
  | "areaName"
  | "preferredDate"
  | "scheduledDate"
  | "estimatedFee"
  | "finalFee"
  | "createdAt"
  | "items"
>;

const LIMIT = 10;

export default function MyRequestsPage() {
  const [result, setResult] = useState<{
    key: string;
    data: PageResult<RequestRow> | null;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // wait for the customer to stop typing before searching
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
    return params.toString();
  }, [page, sort, status, debouncedSearch]);

  const loading = result?.key !== queryString;
  const data = result?.data ?? null;

  useEffect(() => {
    let cancelled = false;

    api<PageResult<RequestRow>>(`/customer/requests?${queryString}`)
      .then((list) => {
        if (!cancelled) setResult({ key: queryString, data: list });
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(error instanceof Error ? error.message : "Could not load your requests");
        setResult({ key: queryString, data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [queryString]);

  const items = data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">My Requests</h1>
          <p className="text-sm text-muted-foreground">
            Track your waste collection requests.
          </p>
        </div>
        <Link href="/dashboard/request-pickup" className={buttonVariants()}>
          New request
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search by request number..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full sm:w-64"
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
            <SelectItem value="all">All statuses</SelectItem>
            {REQUEST_STATUSES.map((value) => (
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
              <TableHead className="hidden lg:table-cell">Categories</TableHead>
              <TableHead className="hidden sm:table-cell">Pickup date</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Status</TableHead>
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
                  <TableCell className="hidden lg:table-cell">
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="ml-auto h-8 w-8" />
                  </TableCell>
                </TableRow>
              ))}

            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No requests found.
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              items.map((request) => {
                const categories = request.items.map((item) => item.categoryName).join(", ");
                const pickupDate = formatDate(request.scheduledDate ?? request.preferredDate);

                return (
                  <TableRow key={request._id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/dashboard/requests/${request._id}`}
                        className="hover:underline"
                      >
                        {request.requestNumber}
                      </Link>
                      <p className="text-xs font-normal text-muted-foreground">
                        {formatDate(request.createdAt)}
                      </p>

                      {/* details from the hidden columns, shown here on smaller screens */}
                      <div className="mt-1 space-y-0.5 text-xs font-normal text-muted-foreground lg:hidden">
                        <p>{categories}</p>
                        <p className="sm:hidden">Pickup: {pickupDate}</p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-xs truncate lg:table-cell">
                      {categories}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{pickupDate}</TableCell>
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
                    <TableCell className="text-right">
                      <Link
                        href={`/dashboard/requests/${request._id}`}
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