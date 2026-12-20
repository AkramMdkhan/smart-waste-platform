"use client";

import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Hourglass,
  Scale,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import {
  formatDate,
  formatMoney,
  REQUEST_STATUSES,
  statusLabel,
  type CollectionRequest,
} from "@/lib/request-utils";

type Stats = {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteKg: number;
  totalPaid: number;
  statusCounts: Record<string, number>;
  recentRequests: Pick<
    CollectionRequest,
    "_id" | "requestNumber" | "status" | "estimatedFee" | "finalFee" | "createdAt"
  >[];
};

// the colour of each bar in the status overview
const barColors: Record<string, string> = {
  REQUESTED: "bg-amber-500",
  APPROVED: "bg-blue-500",
  REJECTED: "bg-red-500",
  SCHEDULED: "bg-indigo-500",
  COLLECTED: "bg-cyan-500",
  AWAITING_PAYMENT: "bg-orange-500",
  PAID: "bg-emerald-500",
  COMPLETED: "bg-green-600",
  CANCELLED: "bg-gray-400",
};

export default function CustomerDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api<Stats>("/customer/stats")
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((error) => {
        if (cancelled) return;
        setFailed(true);
        toast.error(error instanceof Error ? error.message : "Could not load your dashboard");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loading = !stats && !failed;
  const total = stats?.totalRequests ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            A summary of your waste collection requests.
          </p>
        </div>
        <Link href="/dashboard/request-pickup" className={buttonVariants()}>
          Request pickup
        </Link>
      </div>

      {failed && (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          Your dashboard could not be loaded. Please refresh the page and try again.
        </Card>
      )}

      {!failed && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total requests"
              value={stats?.totalRequests ?? 0}
              icon={ClipboardList}
              loading={loading}
            />
            <StatCard
              title="Pending requests"
              value={stats?.pendingRequests ?? 0}
              icon={Hourglass}
              hint="Waiting for approval"
              loading={loading}
            />
            <StatCard
              title="Scheduled pickups"
              value={stats?.scheduledPickups ?? 0}
              icon={CalendarClock}
              loading={loading}
            />
            <StatCard
              title="Completed collections"
              value={stats?.completedCollections ?? 0}
              icon={CheckCircle2}
              loading={loading}
            />
            <StatCard
              title="Total waste collected"
              value={`${stats?.totalWasteKg ?? 0} kg`}
              icon={Scale}
              hint="Actual weight recorded by operators"
              loading={loading}
            />
            <StatCard
              title="Total amount paid"
              value={formatMoney(stats?.totalPaid ?? 0)}
              icon={Banknote}
              hint="Verified payments only"
              loading={loading}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Request status overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading &&
                  Array.from({ length: 5 }).map((_, index) => (
                    <Skeleton key={index} className="h-5 w-full" />
                  ))}

                {!loading && total === 0 && (
                  <p className="text-sm text-muted-foreground">
                    You have no requests yet. Request your first pickup to get started.
                  </p>
                )}

                {!loading &&
                  total > 0 &&
                  REQUEST_STATUSES.filter((status) => stats?.statusCounts[status]).map(
                    (status) => {
                      const count = stats?.statusCounts[status] ?? 0;

                      return (
                        <div key={status} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{statusLabel(status)}</span>
                            <span className="font-medium">{count}</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full ${barColors[status]}`}
                              style={{ width: `${(count / total) * 100}%` }}
                            />
                          </div>
                        </div>
                      );
                    },
                  )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-base">Recent requests</CardTitle>
                <Link
                  href="/dashboard/requests"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              </CardHeader>
              <CardContent>
                {loading && <Skeleton className="h-40 w-full" />}

                {!loading && (stats?.recentRequests.length ?? 0) === 0 && (
                  <p className="text-sm text-muted-foreground">No requests yet.</p>
                )}

                <ul className="divide-y">
                  {stats?.recentRequests.map((request) => (
                    <li key={request._id}>
                      <Link
                        href={`/dashboard/requests/${request._id}`}
                        className="flex items-center justify-between gap-3 py-3 hover:bg-accent/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{request.requestNumber}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(request.createdAt)} ·{" "}
                            {request.finalFee !== undefined
                              ? formatMoney(request.finalFee)
                              : `${formatMoney(request.estimatedFee)} est.`}
                          </p>
                        </div>
                        <StatusBadge status={request.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}