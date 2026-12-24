"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  PaymentDetailsDialog,
  type PaymentRow,
} from "@/components/payments/payment-details-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { formatDate, formatMoney, type PageResult } from "@/lib/request-utils";

type AdminPayment = PaymentRow & { customerName: string; customerEmail?: string };

type PaymentList = PageResult<AdminPayment> & { paidTotal: number };

const LIMIT = 6;

export default function AdminPaymentsPage() {
  const [result, setResult] = useState<{ key: string; data: PaymentList | null } | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminPayment | null>(null);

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
    return params.toString();
  }, [page, sort, status, debouncedSearch]);

  const loading = result?.key !== queryString;
  const data = result?.data ?? null;

  useEffect(() => {
    let cancelled = false;

    api<PaymentList>(`/admin/payments?${queryString}`)
      .then((list) => {
        if (!cancelled) setResult({ key: queryString, data: list });
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(error instanceof Error ? error.message : "Could not load payments");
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
        <h1 className="text-2xl font-semibold">Payments</h1>
        <p className="text-sm text-muted-foreground">
          Every payment attempt made by customers. Only verified payments count as paid.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Payments found</p>
            {loading ? (
              <Skeleton className="mt-1 h-8 w-20" />
            ) : (
              <p className="text-2xl font-bold">{data?.total ?? 0}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Verified payments total</p>
            {loading ? (
              <Skeleton className="mt-1 h-8 w-28" />
            ) : (
              <p className="text-2xl font-bold text-primary">
                {formatMoney(data?.paidTotal ?? 0)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search by request or transaction ID..."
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
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="PAID">Paid</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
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
            <SelectItem value="amount">Highest amount</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden lg:table-cell">Transaction ID</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="hidden md:table-cell">Method</TableHead>
              <TableHead className="hidden sm:table-cell">Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Details</TableHead>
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
                  <TableCell className="hidden lg:table-cell">
                    <Skeleton className="h-4 w-36" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="ml-auto h-8 w-8" />
                  </TableCell>
                </TableRow>
              ))}

            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No payments found.
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              items.map((payment) => {
                const date = formatDate(payment.paidAt ?? payment.createdAt);

                return (
                  <TableRow key={payment._id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/admin/requests/${payment.requestId}`}
                        className="hover:underline"
                      >
                        {payment.requestNumber}
                      </Link>

                      {/* details from the hidden columns, shown here on smaller screens */}
                      <div className="mt-1 space-y-0.5 text-xs font-normal text-muted-foreground lg:hidden">
                        <p className="break-all">{payment.transactionId}</p>
                        <p className="md:hidden">Method: {payment.method ?? "-"}</p>
                        <p className="sm:hidden">{date}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {payment.customerName}
                      {payment.customerEmail && (
                        <p className="hidden break-all text-xs text-muted-foreground sm:block">
                          {payment.customerEmail}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="hidden max-w-[12rem] truncate lg:table-cell">
                      {payment.transactionId}
                    </TableCell>
                    <TableCell>{formatMoney(payment.amount)}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {payment.method ?? "-"}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{date}</TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`View details of ${payment.transactionId}`}
                        onClick={() => setSelected(payment)}
                      >
                        <Eye className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data ? `${data.total} payments` : ""}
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

      <PaymentDetailsDialog
        payment={selected}
        viewRequestHref={selected ? `/admin/requests/${selected.requestId}` : undefined}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}