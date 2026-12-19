"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Operator } from "@/components/admin/operator-form";
import { Badge } from "@/components/ui/badge";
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

type RequestRow = {
  _id: string;
  requestNumber: string;
  status: string;
  customerName: string;
  createdAt: string;
};

type OperatorDetails = {
  operator: Operator;
  stats: { total: number; byStatus: Record<string, number> };
  requests: RequestRow[];
};

const statusLabels = [
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export default function OperatorDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<{
    id: string;
    data: OperatorDetails | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    api<OperatorDetails>(`/admin/operators/${id}`)
      .then((data) => {
        if (!cancelled) setResult({ id, data });
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(error instanceof Error ? error.message : "Could not load operator");
        setResult({ id, data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const loading = result?.id !== id;
  const data = result?.data ?? null;

  const back = (
    <Link
      href="/admin/operators"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
    >
      <ArrowLeft className="size-4" />
      Back to operators
    </Link>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {back}
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        {back}
        <p className="text-muted-foreground">This operator could not be loaded.</p>
      </div>
    );
  }

  const { operator, stats, requests } = data;
  const active = operator.isActive !== false;

  return (
    <div className="space-y-6">
      {back}

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{operator.name}</h1>
        <Badge variant={active ? "default" : "secondary"}>
          {active ? "Active" : "Inactive"}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <p className="text-muted-foreground">Email</p>
            <p className="break-all font-medium">{operator.email}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Phone</p>
            <p className="font-medium">{operator.phone ?? "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Joined</p>
            <p className="font-medium">
              {new Date(operator.createdAt).toLocaleDateString()}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total assigned</p>
            <p className="text-3xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        {statusLabels.map((status) => (
          <Card key={status}>
            <CardContent className="pt-6">
              <p className="text-sm capitalize text-muted-foreground">
                {status.replace("_", " ").toLowerCase()}
              </p>
              <p className="text-3xl font-semibold">{stats.byStatus[status] ?? 0}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assigned requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-20 text-center text-muted-foreground"
                    >
                      No requests assigned yet.
                    </TableCell>
                  </TableRow>
                )}

                {requests.map((request) => (
                  <TableRow key={request._id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/admin/requests/${request._id}`}
                        className="hover:underline"
                      >
                        {request.requestNumber}
                      </Link>
                    </TableCell>
                    <TableCell>{request.customerName}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{request.status}</Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}