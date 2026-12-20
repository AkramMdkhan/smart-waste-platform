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
  | "customerPhone"
  | "status"
  | "address"
  | "areaName"
  | "preferredDate"
  | "preferredSlot"
  | "scheduledDate"
  | "scheduledSlot"
  | "items"
>;

// a request is only assigned after approval, so "Requested" is never shown here
const STATUS_OPTIONS = REQUEST_STATUSES.filter((status) => status !== "REQUESTED");
const LIMIT = 10;

export default function OperatorRequestsPage() {
  const [result, setResult] = useState<{
    key: string;
    data: PageResult<RequestRow> | null;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // wait for the operator to stop typing before searching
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

    api<PageResult<RequestRow>>(`/operator/requests?${queryString}`)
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
      <div>
        <h1 className="text-2xl font-semibold">My Assigned Requests</h1>
        <p className="text-sm text-muted-foreground">
          Requests the admin has assigned to you.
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
            <SelectItem value="all">All statuses</SelectItem>
            {STATUS_OPTIONS.map((value) => (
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
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="pickup">Pickup date</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden xl:table-cell">Pickup address</TableHead>
              <TableHead className="hidden md:table-cell">Pickup date</TableHead>
              <TableHead className="hidden lg:table-cell">Categories</TableHead>
              <TableHead className="hidden sm:table-cell">Est. weight</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Open</TableHead>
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
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Skeleton className="h-4 w-14" />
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
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No requests found.
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              items.map((request) => {
                const totalKg =
                  Math.round(
                    request.items.reduce((sum, item) => sum + item.estimatedKg, 0) * 100,
                  ) / 100;
                const categories = request.items.map((item) => item.categoryName).join(", ");
                const pickupDate = formatDate(request.scheduledDate ?? request.preferredDate);
                const pickupSlot = request.scheduledSlot ?? request.preferredSlot;

                return (
                  <TableRow key={request._id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/operator/requests/${request._id}`}
                        className="hover:underline"
                      >
                        {request.requestNumber}
                      </Link>

                      {/* details from the hidden columns, shown here on smaller screens */}
                      <div className="mt-1 space-y-0.5 text-xs font-normal text-muted-foreground lg:hidden">
                        <p>{categories}</p>
                        <p className="sm:hidden">Est. weight: {totalKg} kg</p>
                      </div>
                    </TableCell>

                    <TableCell>
                      {request.customerName}
                      <p className="text-xs text-muted-foreground">{request.customerPhone}</p>

                      <div className="mt-1 space-y-0.5 text-xs text-muted-foreground xl:hidden">
                        <p>
                          {request.address}, {request.areaName}
                        </p>
                        <p className="md:hidden">
                          Pickup: {pickupDate}, {pickupSlot}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="hidden max-w-[14rem] xl:table-cell">
                      <p className="truncate">{request.address}</p>
                      <p className="text-xs text-muted-foreground">{request.areaName}</p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {pickupDate}
                      <p className="text-xs text-muted-foreground">{pickupSlot}</p>
                    </TableCell>
                    <TableCell className="hidden max-w-[12rem] truncate lg:table-cell">
                      {categories}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{totalKg} kg</TableCell>
                    <TableCell>
                      <StatusBadge status={request.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/operator/requests/${request._id}`}
                        aria-label={`Open ${request.requestNumber}`}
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